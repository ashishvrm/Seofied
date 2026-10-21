import 'server-only';
import { z } from 'zod';
import type { PublishedPost } from './LinkedInClient';
import { apiFetch, SocialApiError } from './SocialApiError';

/** Facebook Login for Business: list Pages and their Instagram accounts, publish to both. */
export const META_SCOPES = [
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
  'business_management',
  'instagram_basic',
  'instagram_content_publish',
];

export type MetaSettings = { appId: string; appSecret: string; graphVersion: string };
export type MetaPage = {
  pageId: string;
  name: string;
  pictureUrl: string;
  pageToken: string;
  instagram: { id: string; username: string; pictureUrl: string } | null;
};

/** Instagram processes media before it can be published; wait up to this long. */
const MEDIA_READY_ATTEMPTS = 10;
const MEDIA_READY_WAIT_MS = 2_000;

const pagesSchema = z.object({
  data: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        access_token: z.string(),
        picture: z.object({ data: z.object({ url: z.string() }) }).optional(),
        instagram_business_account: z.object({ id: z.string(), username: z.string().optional(), profile_picture_url: z.string().optional() }).optional(),
      }),
    )
    .default([]),
});

/** Meta's Graph API for Facebook Pages and Instagram business accounts. */
export class MetaClient {
  constructor(
    private readonly settings: MetaSettings,
    private readonly fetcher: typeof fetch = fetch,
    private readonly wait: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  ) {}

  private get graph(): string {
    return `https://graph.facebook.com/${this.settings.graphVersion}`;
  }

  authorizeUrl(state: string, redirectUri: string): string {
    const params = new URLSearchParams({
      client_id: this.settings.appId,
      redirect_uri: redirectUri,
      state,
      response_type: 'code',
      scope: META_SCOPES.join(','),
    });
    return `https://www.facebook.com/${this.settings.graphVersion}/dialog/oauth?${params}`;
  }

  /** The code, then a long-lived (about 60-day) user token; Page tokens made from it don't expire. */
  async exchangeCode(code: string, redirectUri: string): Promise<{ userToken: string; expiresAt: Date | null }> {
    const tokenSchema = z.object({ access_token: z.string(), expires_in: z.number().optional() });
    const short = tokenSchema.parse(
      await this.get(
        `/oauth/access_token?${new URLSearchParams({ client_id: this.settings.appId, client_secret: this.settings.appSecret, redirect_uri: redirectUri, code })}`,
      ),
    );
    const long = tokenSchema.parse(
      await this.get(
        `/oauth/access_token?${new URLSearchParams({ grant_type: 'fb_exchange_token', client_id: this.settings.appId, client_secret: this.settings.appSecret, fb_exchange_token: short.access_token })}`,
      ),
    );
    return { userToken: long.access_token, expiresAt: long.expires_in ? new Date(Date.now() + long.expires_in * 1000) : null };
  }

  async pages(userToken: string): Promise<MetaPage[]> {
    const fields = 'id,name,access_token,picture{url},instagram_business_account{id,username,profile_picture_url}';
    const parsed = pagesSchema.parse(await this.get(`/me/accounts?${new URLSearchParams({ fields, limit: '100', access_token: userToken })}`));
    return parsed.data.map((page) => ({
      pageId: page.id,
      name: page.name,
      pictureUrl: page.picture?.data.url ?? '',
      pageToken: page.access_token,
      instagram: page.instagram_business_account
        ? {
            id: page.instagram_business_account.id,
            username: page.instagram_business_account.username ?? page.name,
            pictureUrl: page.instagram_business_account.profile_picture_url ?? '',
          }
        : null,
    }));
  }

  /** A Page post: a photo with a caption when there's an image, otherwise text with an optional link card. */
  async publishToPage(pageToken: string, pageId: string, post: { body: string; linkUrl: string; imageUrl: string }): Promise<PublishedPost> {
    const resultSchema = z.object({ id: z.string(), post_id: z.string().optional() });
    const result = post.imageUrl
      ? resultSchema.parse(
          await this.post(`/${pageId}/photos`, {
            url: post.imageUrl,
            caption: [post.body, post.linkUrl].filter(Boolean).join('\n\n'),
            access_token: pageToken,
          }),
        )
      : resultSchema.parse(
          await this.post(`/${pageId}/feed`, { message: post.body, ...(post.linkUrl ? { link: post.linkUrl } : {}), access_token: pageToken }),
        );
    // Photos answer with the photo id and the post id; the post is what people open.
    const id = result.post_id ?? result.id;
    return { externalId: id, url: `https://www.facebook.com/${id}` };
  }

  /** An Instagram image post: create the media container, wait until it's processed, publish it. */
  async publishToInstagram(pageToken: string, instagramId: string, post: { caption: string; imageUrl: string }): Promise<PublishedPost> {
    const container = z
      .object({ id: z.string() })
      .parse(await this.post(`/${instagramId}/media`, { image_url: post.imageUrl, caption: post.caption, access_token: pageToken }));
    for (let attempt = 0; attempt < MEDIA_READY_ATTEMPTS; attempt += 1) {
      const status = z
        .object({ status_code: z.string().optional() })
        .parse(await this.get(`/${container.id}?${new URLSearchParams({ fields: 'status_code', access_token: pageToken })}`));
      if (status.status_code === 'FINISHED' || !status.status_code) break;
      if (status.status_code === 'ERROR' || status.status_code === 'EXPIRED')
        throw new SocialApiError('Instagram couldn’t process the image (check its size and aspect ratio).', 400);
      await this.wait(MEDIA_READY_WAIT_MS);
    }
    const published = z
      .object({ id: z.string() })
      .parse(await this.post(`/${instagramId}/media_publish`, { creation_id: container.id, access_token: pageToken }));
    const permalink = z
      .object({ permalink: z.string().optional() })
      .parse(await this.get(`/${published.id}?${new URLSearchParams({ fields: 'permalink', access_token: pageToken })}`).catch(() => ({})));
    return { externalId: published.id, url: permalink.permalink ?? '' };
  }

  private async get(path: string): Promise<unknown> {
    return this.json(await apiFetch(this.fetcher, `${this.graph}${path}`));
  }

  private async post(path: string, params: Record<string, string>): Promise<unknown> {
    return this.json(
      await apiFetch(this.fetcher, `${this.graph}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(params),
      }),
    );
  }

  private async json(response: Response): Promise<unknown> {
    const payload = (await response.json().catch(() => ({}))) as { error?: { message?: string; code?: number } };
    if (!response.ok || payload.error) {
      const code = payload.error?.code;
      // 190: the token expired or was revoked; 102: the session was invalidated.
      throw new SocialApiError(`Meta: ${payload.error?.message ?? `answered ${response.status}`}`, response.status, code === 190 || code === 102);
    }
    return payload;
  }
}
