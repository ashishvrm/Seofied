import { z } from 'zod';
import { SOCIAL_NETWORKS } from '@/domain/social/socialNetworks';
import { SOCIAL_POST_STATUSES, type SocialAccount, type SocialPost } from '@/domain/social/socialPost';
import { SupabaseRepository } from './SupabaseRepository';

const IMAGE_BUCKET = 'social-media';
const ACCOUNT_COLUMNS = 'id, network, external_id, name, picture_url, status, last_error, token_expires_at';
const POST_COLUMNS =
  'id, title, status, scheduled_at, published_at, review_note, reviewed_by_name, reviewed_at, created_at, social_post_targets (id, account_id, body, link_url, image_url, status, external_url, error, published_at)';
const POSTS_LIMIT = 500;
const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const accountSchema = z.object({
  id: z.string(),
  network: z.enum(SOCIAL_NETWORKS),
  external_id: z.string(),
  name: z.string(),
  picture_url: z.string(),
  status: z.enum(['active', 'needs_reconnect']),
  last_error: z.string(),
  token_expires_at: z.string().nullable(),
});

const postSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(SOCIAL_POST_STATUSES),
  scheduled_at: z.string().nullable(),
  published_at: z.string().nullable(),
  review_note: z.string(),
  reviewed_by_name: z.string(),
  reviewed_at: z.string().nullable(),
  created_at: z.string(),
  social_post_targets: z.array(
    z.object({
      id: z.string(),
      account_id: z.string(),
      body: z.string(),
      link_url: z.string(),
      image_url: z.string(),
      status: z.enum(['pending', 'published', 'failed']),
      external_url: z.string(),
      error: z.string(),
      published_at: z.string().nullable(),
    }),
  ),
});

/** One account's version of a post, as the composer saves it. */
export type TargetInput = { accountId: string; body: string; linkUrl: string; imageUrl: string };
export type PostInput = { title: string; targets: TargetInput[] };

/** A client's connected social accounts and posts (row level security limits writes to editors). */
export class SocialRepository extends SupabaseRepository {
  async accounts(clientId: string): Promise<SocialAccount[]> {
    const rows = await this.required(
      'List social accounts',
      this.supabase.from('social_accounts').select(ACCOUNT_COLUMNS).eq('client_id', clientId).order('network').order('name'),
    );
    return rows.map((row) => {
      const account = accountSchema.parse(row);
      return {
        id: account.id,
        network: account.network,
        externalId: account.external_id,
        name: account.name,
        pictureUrl: account.picture_url,
        status: account.status,
        lastError: account.last_error,
        tokenExpiresAt: account.token_expires_at,
      };
    });
  }

  async disconnect(accountId: string): Promise<void> {
    await this.execute('Disconnect social account', this.supabase.from('social_accounts').delete().eq('id', accountId));
  }

  async posts(clientId: string): Promise<SocialPost[]> {
    const rows = await this.required(
      'List social posts',
      this.supabase.from('social_posts').select(POST_COLUMNS).eq('client_id', clientId).order('created_at', { ascending: false }).limit(POSTS_LIMIT),
    );
    return rows.map((row) => SocialRepository.toPost(postSchema.parse(row)));
  }

  /** Creates or updates a post and its per-account versions; returns the post id. */
  async savePost(clientId: string, postId: string | null, input: PostInput): Promise<string> {
    const id = postId ?? (await this.createPost(clientId, input.title));
    if (postId) await this.execute('Rename social post', this.supabase.from('social_posts').update({ title: input.title }).eq('id', postId));
    const existing = await this.required('Read post targets', this.supabase.from('social_post_targets').select('id, account_id').eq('post_id', id));
    const wanted = new Map(input.targets.map((target) => [target.accountId, target]));
    const removed = existing.filter((target) => !wanted.has(target.account_id)).map((target) => target.id);
    if (removed.length) await this.execute('Remove post targets', this.supabase.from('social_post_targets').delete().in('id', removed));
    const added: TargetInput[] = [];
    for (const target of input.targets) {
      const saved = existing.find((entry) => entry.account_id === target.accountId);
      if (saved) await this.execute('Update post target', this.supabase.from('social_post_targets').update(targetValues(target)).eq('id', saved.id));
      else added.push(target);
    }
    if (added.length)
      await this.execute(
        'Add post targets',
        this.supabase
          .from('social_post_targets')
          .insert(added.map((target) => ({ post_id: id, client_id: clientId, account_id: target.accountId, ...targetValues(target) }))),
      );
    return id;
  }

  /** Draft, or scheduled for a time (now publishes within a minute). */
  async setSchedule(postId: string, scheduledAt: string | null): Promise<void> {
    await this.execute(
      'Schedule social post',
      this.supabase
        .from('social_posts')
        .update(scheduledAt ? { status: 'scheduled', scheduled_at: scheduledAt } : { status: 'draft', scheduled_at: null })
        .eq('id', postId),
    );
  }

  /** A two-week link the client opens without signing in to approve or ask for changes. */
  async createReviewLink(postId: string): Promise<string> {
    return this.required('Create review link', this.supabase.rpc('create_social_review_link', { p_post_id: postId }));
  }

  async deletePost(postId: string): Promise<void> {
    await this.execute('Delete social post', this.supabase.from('social_posts').delete().eq('id', postId));
  }

  /** Stores an image in the client's public post-image folder and returns its address. */
  async uploadImage(clientId: string, file: File): Promise<string> {
    const extension = IMAGE_TYPES[file.type];
    if (!extension) throw new Error('Use a JPEG, PNG or WebP image.');
    const storage = this.supabase.storage.from(IMAGE_BUCKET);
    const path = `${clientId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await storage.upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw this.storageFailure('Upload post image', error);
    return storage.getPublicUrl(path).data.publicUrl;
  }

  private async createPost(clientId: string, title: string): Promise<string> {
    const row = await this.required('Create social post', this.supabase.from('social_posts').insert({ client_id: clientId, title }).select('id').single());
    return row.id;
  }

  private static toPost(row: z.infer<typeof postSchema>): SocialPost {
    return {
      id: row.id,
      title: row.title,
      status: row.status,
      scheduledAt: row.scheduled_at,
      publishedAt: row.published_at,
      reviewNote: row.review_note,
      reviewedByName: row.reviewed_by_name,
      reviewedAt: row.reviewed_at,
      createdAt: row.created_at,
      targets: row.social_post_targets.map((target) => ({
        id: target.id,
        accountId: target.account_id,
        body: target.body,
        linkUrl: target.link_url,
        imageUrl: target.image_url,
        status: target.status,
        externalUrl: target.external_url,
        error: target.error,
        publishedAt: target.published_at,
      })),
    };
  }
}

function targetValues(target: TargetInput) {
  return { body: target.body, link_url: target.linkUrl, image_url: target.imageUrl };
}
