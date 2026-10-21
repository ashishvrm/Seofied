import 'server-only';
import { z } from 'zod';
import {
  fetchJson,
  isClientUrl,
  mentionsClientLink,
  SourceUnavailableError,
  type FoundMention,
  type MentionSearch,
  type MentionSourceAdapter,
} from './MentionSourceAdapter';

const SERVICE = 'https://bsky.social/xrpc';
const PER_TERM = 50;
/** Access tokens last about two hours; a fresh session is made well before that. */
const SESSION_MAX_AGE_MS = 60 * 60_000;

export type BlueskyCredentials = { identifier: string; appPassword: string };

const sessionSchema = z.object({ accessJwt: z.string().min(1) });
const postSchema = z.object({
  uri: z.string(),
  author: z.object({ handle: z.string(), displayName: z.string().nullish() }),
  record: z.object({
    text: z.string().default(''),
    createdAt: z.string().nullish(),
    langs: z.array(z.string()).nullish(),
    facets: z.array(z.object({ features: z.array(z.object({ uri: z.string().optional() }).passthrough()) })).nullish(),
    embed: z
      .object({ external: z.object({ uri: z.string() }).optional() })
      .passthrough()
      .nullish(),
  }),
  likeCount: z.number().nullish(),
  repostCount: z.number().nullish(),
});
const searchSchema = z.object({ posts: z.array(z.unknown()) });

/**
 * Public Bluesky posts. Bluesky's search needs a signed-in account, so the worker uses an app
 * password (BLUESKY_IDENTIFIER, BLUESKY_APP_PASSWORD) — a read-only, revocable credential, never
 * the account password. Without it the source is skipped with a note.
 */
export class BlueskySource implements MentionSourceAdapter {
  readonly source = 'bluesky' as const;
  readonly matchesExactly = false;
  private session: { token: string; createdAt: number } | null = null;

  constructor(
    private readonly credentials: BlueskyCredentials | null,
    private readonly fetcher: typeof fetchJson = fetchJson,
  ) {}

  async search(search: MentionSearch): Promise<FoundMention[]> {
    if (!this.credentials) throw new SourceUnavailableError('Bluesky isn’t set up on the worker (it needs a Bluesky app password).');
    const token = await this.token(this.credentials, search.signal);
    const found = new Map<string, FoundMention>();
    for (const term of search.terms) {
      const params = new URLSearchParams({ q: term, sort: 'latest', limit: String(PER_TERM), since: search.since.toISOString() });
      const response = searchSchema.parse(
        await this.fetcher(`${SERVICE}/app.bsky.feed.searchPosts?${params}`, search.signal, { headers: { authorization: `Bearer ${token}` } }),
      );
      for (const raw of response.posts) {
        const post = postSchema.safeParse(raw);
        if (!post.success || found.has(post.data.uri)) continue;
        const mention = this.toMention(post.data, search.clientDomains);
        if (mention) found.set(post.data.uri, mention);
      }
    }
    return [...found.values()];
  }

  private async token(credentials: BlueskyCredentials, signal: AbortSignal): Promise<string> {
    if (this.session && Date.now() - this.session.createdAt < SESSION_MAX_AGE_MS) return this.session.token;
    const response = sessionSchema.safeParse(
      await this.fetcher(`${SERVICE}/com.atproto.server.createSession`, signal, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ identifier: credentials.identifier, password: credentials.appPassword }),
      }).catch((error: unknown) => {
        throw new SourceUnavailableError(`Signing in to Bluesky failed (${error instanceof Error ? error.message : 'unknown error'}). Check the app password.`);
      }),
    );
    if (!response.success) throw new SourceUnavailableError('Signing in to Bluesky failed. Check the app password.');
    this.session = { token: response.data.accessJwt, createdAt: Date.now() };
    return this.session.token;
  }

  private toMention(post: z.infer<typeof postSchema>, clientDomains: readonly string[]): FoundMention | null {
    const postKey = /^at:\/\/[^/]+\/app\.bsky\.feed\.post\/([\w~.-]+)$/.exec(post.uri)?.[1];
    if (!postKey) return null;
    const links = [
      ...(post.record.facets ?? []).flatMap((facet) => facet.features.map((feature) => feature.uri ?? '')),
      post.record.embed?.external?.uri ?? '',
    ].filter(Boolean);
    return {
      source: this.source,
      url: `https://bsky.app/profile/${encodeURIComponent(post.author.handle)}/post/${encodeURIComponent(postKey)}`,
      title: post.author.displayName ? `${post.author.displayName} on Bluesky` : `@${post.author.handle} on Bluesky`,
      snippet: post.record.text,
      author: `@${post.author.handle}`,
      domain: 'bsky.app',
      language: post.record.langs?.[0] ?? '',
      publishedAt: post.record.createdAt ?? null,
      reach: (post.likeCount ?? 0) + (post.repostCount ?? 0),
      hasLink: links.some((link) => isClientUrl(link, clientDomains)) || mentionsClientLink(post.record.text, clientDomains),
      text: post.record.text,
    };
  }
}
