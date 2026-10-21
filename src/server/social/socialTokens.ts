import 'server-only';
import type { SocialNetwork } from '@/domain/social/socialNetworks';
import { SecretBox } from '@/server/security/SecretBox';

/** Each token is bound to its client and account: a sealed value copied to another row won't open. */
function context(clientId: string, network: SocialNetwork, externalId: string): string {
  return `social:${clientId}:${network}:${externalId}`;
}

export function sealSocialToken(token: string, clientId: string, network: SocialNetwork, externalId: string): string {
  return SecretBox.fromConfig().seal(token, context(clientId, network, externalId));
}

export function openSocialToken(sealed: string, clientId: string, network: SocialNetwork, externalId: string): string {
  return SecretBox.fromConfig().open(sealed, context(clientId, network, externalId));
}
