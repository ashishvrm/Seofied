import { describe, expect, it, vi } from 'vitest';
import { escapeCommentary, LinkedInClient } from './LinkedInClient';
import { MetaClient } from './MetaClient';
import { SocialApiError } from './SocialApiError';

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });

function recorder(responses: (Response | ((url: string) => Response))[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    const next = responses.shift();
    if (!next) throw new Error(`Unexpected request to ${String(url)}`);
    return typeof next === 'function' ? next(String(url)) : next;
  });
  return { fetcher: fetcher as unknown as typeof fetch, calls };
}

describe('LinkedInClient', () => {
  const settings = { clientId: 'cid', clientSecret: 'secret', apiVersion: '202608' };

  it('asks for the page scopes and lists the pages someone administers', async () => {
    const { fetcher, calls } = recorder([
      json({ elements: [{ organization: 'urn:li:organization:42' }, { organization: 'urn:li:organization:42' }, { organization: 'urn:li:person:x' }] }),
      json({ localizedName: 'Halcyon Health' }),
    ]);
    const client = new LinkedInClient(settings, fetcher);
    expect(client.authorizeUrl('nonce', 'https://app.test/cb')).toContain('scope=rw_organization_admin+w_organization_social+r_organization_social');
    expect(await client.organizations('token')).toEqual([{ urn: 'urn:li:organization:42', name: 'Halcyon Health', pictureUrl: '' }]);
    expect(calls[0].init.headers).toMatchObject({ authorization: 'Bearer token', 'linkedin-version': '202608', 'x-restli-protocol-version': '2.0.0' });
  });

  it('publishes as the page with a link card, and reports the post address', async () => {
    const { fetcher, calls } = recorder([json({}, 201, { 'x-restli-id': 'urn:li:share:7' })]);
    const result = await new LinkedInClient(settings, fetcher).publish('token', 'urn:li:organization:42', {
      body: 'New clinic (Leeds) #health',
      linkUrl: 'https://halcyon.example/leeds',
      linkTitle: 'Leeds clinic',
      image: null,
    });
    expect(result).toEqual({ externalId: 'urn:li:share:7', url: 'https://www.linkedin.com/feed/update/urn:li:share:7/' });
    expect(JSON.parse(String(calls[0].init.body))).toMatchObject({
      author: 'urn:li:organization:42',
      commentary: 'New clinic \\(Leeds\\) \\#health',
      lifecycleState: 'PUBLISHED',
      content: { article: { source: 'https://halcyon.example/leeds', title: 'Leeds clinic' } },
    });
  });

  it('uploads images first, and flags expired tokens', async () => {
    const { fetcher, calls } = recorder([
      json({ value: { uploadUrl: 'https://upload.linkedin.test/1', image: 'urn:li:image:9' } }),
      new Response(null, { status: 201 }),
      json({}, 201, { 'x-restli-id': 'urn:li:share:8' }),
    ]);
    await new LinkedInClient(settings, fetcher).publish('token', 'urn:li:organization:42', {
      body: 'Hi',
      linkUrl: '',
      linkTitle: '',
      image: Buffer.from('png'),
    });
    expect(calls[1]).toMatchObject({ url: 'https://upload.linkedin.test/1', init: { method: 'PUT' } });
    expect(JSON.parse(String(calls[2].init.body)).content).toEqual({ media: { id: 'urn:li:image:9' } });

    const expired = recorder([json({ message: 'Expired token' }, 401)]);
    const failure = await new LinkedInClient(settings, expired.fetcher).organizations('old').catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(SocialApiError);
    expect(failure).toMatchObject({ needsReconnect: true, message: 'LinkedIn: Expired token' });
  });

  it('escapes LinkedIn’s markup characters', () => {
    expect(escapeCommentary('a_b *c* [d] @e')).toBe('a\\_b \\*c\\* \\[d\\] \\@e');
  });
});

describe('MetaClient', () => {
  const settings = { appId: 'app', appSecret: 'shh', graphVersion: 'v26.0' };

  it('turns the code into a long-lived token and lists Pages with their Instagram accounts', async () => {
    const { fetcher, calls } = recorder([
      json({ access_token: 'short' }),
      json({ access_token: 'long', expires_in: 5_184_000 }),
      json({
        data: [
          {
            id: '1',
            name: 'Halcyon',
            access_token: 'page-token',
            picture: { data: { url: 'https://cdn/p.png' } },
            instagram_business_account: { id: '17', username: 'halcyon' },
          },
          { id: '2', name: 'Side page', access_token: 'page-token-2' },
        ],
      }),
    ]);
    const client = new MetaClient(settings, fetcher);
    const { userToken } = await client.exchangeCode('code', 'https://app.test/cb');
    expect(userToken).toBe('long');
    expect(calls[1].url).toContain('grant_type=fb_exchange_token');
    const pages = await client.pages(userToken);
    expect(pages[0]).toMatchObject({ pageId: '1', pageToken: 'page-token', instagram: { id: '17', username: 'halcyon' } });
    expect(pages[1].instagram).toBeNull();
  });

  it('posts photos or links to Pages', async () => {
    const { fetcher, calls } = recorder([json({ id: 'photo1', post_id: '1_99' }), json({ id: '1_100' })]);
    const client = new MetaClient(settings, fetcher);
    expect(await client.publishToPage('t', '1', { body: 'Hi', linkUrl: '', imageUrl: 'https://img/x.png' })).toEqual({
      externalId: '1_99',
      url: 'https://www.facebook.com/1_99',
    });
    expect(calls[0].url).toBe('https://graph.facebook.com/v26.0/1/photos');
    await client.publishToPage('t', '1', { body: 'Read this', linkUrl: 'https://a.example', imageUrl: '' });
    expect(String(calls[1].init.body)).toContain('link=https%3A%2F%2Fa.example');
  });

  it('waits for Instagram to process the image, then publishes it', async () => {
    const wait = vi.fn(async () => undefined);
    const { fetcher } = recorder([
      json({ id: 'container' }),
      json({ status_code: 'IN_PROGRESS' }),
      json({ status_code: 'FINISHED' }),
      json({ id: 'media1' }),
      json({ permalink: 'https://www.instagram.com/p/abc/' }),
    ]);
    expect(await new MetaClient(settings, fetcher, wait).publishToInstagram('t', '17', { caption: 'Hi', imageUrl: 'https://img/x.png' })).toEqual({
      externalId: 'media1',
      url: 'https://www.instagram.com/p/abc/',
    });
    expect(wait).toHaveBeenCalledTimes(1);
  });

  it('flags expired tokens (code 190) for a reconnect', async () => {
    const { fetcher } = recorder([json({ error: { message: 'Session has expired', code: 190 } }, 400)]);
    await expect(new MetaClient(settings, fetcher).pages('old')).rejects.toMatchObject({ needsReconnect: true });
  });
});
