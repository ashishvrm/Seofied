import 'server-only';
import { bodyForNetwork, type SocialNetwork } from '@/domain/social/socialNetworks';
import type { LinkedInClient, PublishedPost } from './LinkedInClient';
import type { MetaClient } from './MetaClient';
import { SocialApiError } from './SocialApiError';
import { SecretBox } from '@/server/security/SecretBox';
import { openSocialToken } from './socialTokens';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type PublishTarget = {
  clientId: string;
  network: SocialNetwork;
  externalId: string;
  sealedToken: string;
  body: string;
  linkUrl: string;
  imageUrl: string;
  /** For LinkedIn link cards. */
  title: string;
};

type Clients = { linkedIn: LinkedInClient | null; meta: MetaClient | null };

/**
 * Publishes one post to one account. Images come only from the app's own post-image storage
 * (LinkedIn needs the bytes uploaded; Meta fetches the public URL itself).
 */
export class SocialPublisher {
  constructor(
    private readonly clients: Clients,
    private readonly imageOrigin: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  async publish(target: PublishTarget): Promise<PublishedPost> {
    if (target.imageUrl) this.assertOwnImage(target.imageUrl);
    const token = SocialPublisher.openToken(target);
    const draft = { body: target.body, linkUrl: target.linkUrl, imageUrl: target.imageUrl };
    switch (target.network) {
      case 'linkedin':
        return this.linkedIn().publish(token, target.externalId, {
          body: target.body,
          linkUrl: target.linkUrl,
          linkTitle: target.title || hostOf(target.linkUrl),
          image: target.imageUrl ? await this.download(target.imageUrl) : null,
        });
      case 'facebook':
        return this.meta().publishToPage(token, target.externalId, draft);
      case 'instagram':
        if (!target.imageUrl) throw new SocialApiError('Instagram posts need an image.', 400);
        return this.meta().publishToInstagram(token, target.externalId, { caption: bodyForNetwork('instagram', draft), imageUrl: target.imageUrl });
    }
  }

  /** A token that can't be opened won't open on a retry either: say what fixes it. */
  private static openToken(target: PublishTarget): string {
    if (!SecretBox.isConfigured) throw new SocialApiError('The worker can’t open saved accounts: SECRETS_ENCRYPTION_KEY isn’t set on it.', 412);
    try {
      return openSocialToken(target.sealedToken, target.clientId, target.network, target.externalId);
    } catch {
      throw new SocialApiError('The account’s saved access can’t be used. Reconnect it in Social → Accounts.', 401, true);
    }
  }

  private assertOwnImage(url: string): void {
    const own = `${this.imageOrigin}/storage/v1/object/public/social-media/`;
    if (!url.startsWith(own)) throw new SocialApiError('Images must be uploaded in Seofied.', 400);
  }

  private async download(url: string): Promise<Buffer> {
    const response = await this.fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new SocialApiError('The post image couldn’t be read. Upload it again.', 400);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > MAX_IMAGE_BYTES) throw new SocialApiError('The image is larger than 8 MB.', 400);
    return bytes;
  }

  // Missing setup isn't fixed by retrying in a few minutes, so it fails straight away (a 4xx).
  private linkedIn(): LinkedInClient {
    if (!this.clients.linkedIn) throw new SocialApiError('LinkedIn isn’t set up on the worker.', 412);
    return this.clients.linkedIn;
  }

  private meta(): MetaClient {
    if (!this.clients.meta) throw new SocialApiError('Facebook and Instagram aren’t set up on the worker.', 412);
    return this.clients.meta;
  }
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
