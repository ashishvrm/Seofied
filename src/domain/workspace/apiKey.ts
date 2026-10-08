export type ApiKey = {
  id: string;
  name: string;
  /** "sf_live_…8f2a": enough to recognise the key, never enough to use it. */
  keyPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
};

export function isLiveKey(key: ApiKey): boolean {
  return key.keyPrefix.startsWith('sf_live_');
}
