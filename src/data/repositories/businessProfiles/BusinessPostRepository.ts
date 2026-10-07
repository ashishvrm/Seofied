import type { BusinessPost, NewBusinessPost } from '@/domain/businessProfiles/businessPosts';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from '../SupabaseRepository';

const POST_COLUMNS = 'id, title, body, post_type, call_to_action, location_id, status, scheduled_for, published_at, views, clicks';

type PostRow = Pick<
  Database['public']['Tables']['business_posts']['Row'],
  'id' | 'title' | 'body' | 'post_type' | 'call_to_action' | 'location_id' | 'status' | 'scheduled_for' | 'published_at' | 'views' | 'clicks'
>;

/** Updates, offers and events posted to the client's profiles. */
export class BusinessPostRepository extends SupabaseRepository {
  async list(clientId: string): Promise<BusinessPost[]> {
    const rows = await this.required(
      'List business posts',
      this.supabase.from('business_posts').select(POST_COLUMNS).eq('client_id', clientId).order('created_at', { ascending: false }),
    );
    return rows.map(toPost);
  }

  async create(clientId: string, post: NewBusinessPost): Promise<BusinessPost> {
    const row = await this.required(
      'Create business post',
      this.supabase
        .from('business_posts')
        .insert({
          client_id: clientId,
          title: post.title,
          body: post.body.trim(),
          post_type: post.type,
          call_to_action: post.callToAction,
          location_id: post.locationId,
          status: post.status,
          scheduled_for: post.scheduledFor,
        })
        .select(POST_COLUMNS)
        .single(),
    );
    return toPost(row);
  }

  async remove(postId: string): Promise<void> {
    await this.execute('Delete business post', this.supabase.from('business_posts').delete().eq('id', postId));
  }
}

function toPost(row: PostRow): BusinessPost {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    type: row.post_type,
    callToAction: row.call_to_action,
    locationId: row.location_id,
    status: row.status,
    scheduledFor: row.scheduled_for,
    publishedAt: row.published_at,
    views: row.views,
    clicks: row.clicks,
  };
}
