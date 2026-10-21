import { describe, expect, it, vi } from 'vitest';
import type { LinkedInClient } from './LinkedInClient';
import type { MetaClient } from './MetaClient';
import { SocialPublisher, type PublishTarget } from './SocialPublisher';

vi.mock('./socialTokens', () => ({
  openSocialToken: (sealed: string) => {
    if (sealed === 'tampered') throw new Error('Unsupported state or unable to authenticate data');
    return `open:${sealed}`;
  },
}));
const keyConfigured = vi.hoisted(() => ({ value: true }));
vi.mock('@/server/security/SecretBox', () => ({
  SecretBox: {
    get isConfigured() {
      return keyConfigured.value;
    },
  },
}));

const ORIGIN = 'https://project.supabase.co';
const IMAGE = `${ORIGIN}/storage/v1/object/public/social-media/client/a.png`;
const target = (overrides: Partial<PublishTarget>): PublishTarget => ({
  clientId: 'c',
  network: 'linkedin',
  externalId: 'urn:li:organization:1',
  sealedToken: 'sealed',
  body: 'Hello',
  linkUrl: '',
  imageUrl: '',
  title: '',
  ...overrides,
});

function publisher() {
  const linkedIn = { publish: vi.fn(async () => ({ externalId: 'li', url: '' })) };
  const meta = { publishToPage: vi.fn(async () => ({ externalId: 'fb', url: '' })), publishToInstagram: vi.fn(async () => ({ externalId: 'ig', url: '' })) };
  const fetcher = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])));
  return {
    linkedIn,
    meta,
    fetcher,
    publisher: new SocialPublisher(
      { linkedIn: linkedIn as unknown as LinkedInClient, meta: meta as unknown as MetaClient },
      ORIGIN,
      fetcher as unknown as typeof fetch,
    ),
  };
}

describe('SocialPublisher', () => {
  it('sends each network what it needs, with the opened token', async () => {
    const { publisher: sut, linkedIn, meta } = publisher();
    await sut.publish(target({ linkUrl: 'https://www.halcyon.example/leeds' }));
    expect(linkedIn.publish).toHaveBeenCalledWith(
      'open:sealed',
      'urn:li:organization:1',
      expect.objectContaining({ linkTitle: 'halcyon.example', image: null }),
    );
    await sut.publish(target({ network: 'instagram', externalId: '17', imageUrl: IMAGE, linkUrl: 'https://a.example' }));
    expect(meta.publishToInstagram).toHaveBeenCalledWith('open:sealed', '17', { caption: 'Hello\n\nhttps://a.example', imageUrl: IMAGE });
    await sut.publish(target({ network: 'facebook', externalId: '1' }));
    expect(meta.publishToPage).toHaveBeenCalled();
  });

  it('downloads LinkedIn images from the app’s own storage only', async () => {
    const { publisher: sut, fetcher, linkedIn } = publisher();
    await sut.publish(target({ imageUrl: IMAGE }));
    expect(fetcher).toHaveBeenCalledWith(IMAGE, expect.objectContaining({ redirect: 'error' }));
    expect(linkedIn.publish).toHaveBeenCalledWith('open:sealed', expect.any(String), expect.objectContaining({ image: Buffer.from([1, 2, 3]) }));
    await expect(sut.publish(target({ imageUrl: 'https://evil.example/x.png' }))).rejects.toThrow('Images must be uploaded in Seofied.');
  });

  it('fails for good when a token can’t be opened, asking for a reconnect or the key', async () => {
    const { publisher: sut } = publisher();
    await expect(sut.publish(target({ sealedToken: 'tampered' }))).rejects.toMatchObject({ status: 401, needsReconnect: true });
    keyConfigured.value = false;
    await expect(sut.publish(target({}))).rejects.toMatchObject({ status: 412, message: expect.stringContaining('SECRETS_ENCRYPTION_KEY') });
    keyConfigured.value = true;
  });

  it('refuses Instagram posts without an image and networks that aren’t set up', async () => {
    const { publisher: sut } = publisher();
    await expect(sut.publish(target({ network: 'instagram', externalId: '17' }))).rejects.toThrow('Instagram posts need an image.');
    await expect(new SocialPublisher({ linkedIn: null, meta: null }, ORIGIN).publish(target({}))).rejects.toThrow('LinkedIn isn’t set up on the worker.');
  });
});
