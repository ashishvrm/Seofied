import { describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import { SocialApiError } from '@/server/social/SocialApiError';
import type { SocialPublisher } from '@/server/social/SocialPublisher';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { ClaimedJob } from '../JobQueue';
import { SocialPublishJobHandler } from './SocialPublishJobHandler';

const target = (overrides: Record<string, unknown>) => ({
  targetId: crypto.randomUUID(),
  network: 'linkedin',
  externalId: 'urn:li:organization:1',
  accountName: 'Halcyon',
  accountStatus: 'active',
  sealedToken: 'sealed',
  body: 'Hi',
  linkUrl: '',
  imageUrl: '',
  ...overrides,
});
const job = (attempt = 1): ClaimedJob => ({ id: 'job-1', kind: 'social_publish', workspaceId: 'w', clientId: 'c', payload: {}, attempt, maxAttempts: 3 });
const context = () => ({ log: { info: vi.fn(), warn: vi.fn() } as unknown as Logger, signal: new AbortController().signal, reportProgress: vi.fn() });

function setup(targets: unknown[], publish: SocialPublisher['publish']) {
  const recorded: Record<string, unknown>[] = [];
  const rpc = vi.fn(async (name: string, args: Record<string, unknown>) => {
    if (name === 'job_social_publish_targets')
      return {
        data: { postId: '11111111-1111-4111-8111-111111111111', clientId: '22222222-2222-4222-8222-222222222222', title: 'Launch', targets },
        error: null,
      };
    if (name === 'job_finish_social_post') return { data: 'partially_published', error: null };
    recorded.push(args);
    return { data: null, error: null };
  });
  const handler = new SocialPublishJobHandler({ rpc } as unknown as ServerSupabase, 'secret', 'worker-1', {
    publish: vi.fn(publish),
  } as unknown as SocialPublisher);
  return { handler, recorded, rpc };
}

describe('SocialPublishJobHandler', () => {
  it('records each account’s result and settles the post', async () => {
    const { handler, recorded, rpc } = setup([target({}), target({ network: 'facebook', accountName: 'Page' })], async (post) => {
      if (post.network === 'facebook') throw new SocialApiError('Meta: (#200) Permissions error', 400);
      return { externalId: 'urn:li:share:1', url: 'https://www.linkedin.com/feed/update/urn:li:share:1/' };
    });
    expect(await handler.run(job(), context())).toMatchObject({ status: 'partially_published', published: 1 });
    expect(recorded.map((entry) => entry.p_status)).toEqual(['published', 'failed']);
    expect(recorded[1]).toMatchObject({ p_error: 'Meta: (#200) Permissions error', p_account_needs_reconnect: false });
    expect(rpc).toHaveBeenCalledWith('job_finish_social_post', expect.anything());
  });

  it('retries temporary failures before settling, but not on the last attempt', async () => {
    const outage = async () => {
      throw new Error('fetch failed');
    };
    const early = setup([target({})], outage);
    await expect(early.handler.run(job(1), context())).rejects.toThrow(/retrying/);
    expect(early.rpc).not.toHaveBeenCalledWith('job_finish_social_post', expect.anything());
    const last = setup([target({})], outage);
    await expect(last.handler.run(job(3), context())).resolves.toMatchObject({ published: 0 });
  });

  it('doesn’t call the network for accounts that need reconnecting, and flags expired tokens', async () => {
    const publish = vi.fn(async () => {
      throw new SocialApiError('Meta: Session has expired', 400, true);
    });
    const { handler, recorded } = setup([target({ accountStatus: 'needs_reconnect' }), target({ network: 'instagram' })], publish);
    await handler.run(job(), context());
    expect(publish).toHaveBeenCalledTimes(1);
    expect(String(recorded[0].p_error)).toMatch(/Reconnect Halcyon/);
    expect(recorded[1]).toMatchObject({ p_account_needs_reconnect: true });
  });

  it('skips deleted posts', async () => {
    const rpc = vi.fn(async () => ({ data: null, error: null }));
    const handler = new SocialPublishJobHandler({ rpc } as unknown as ServerSupabase, 's', 'w', {} as SocialPublisher);
    expect(await handler.run(job(), context())).toEqual({ skipped: 'The post was deleted.' });
  });
});
