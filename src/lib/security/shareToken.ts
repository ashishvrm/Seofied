const TOKEN_BYTES = 32;
const HINT_LENGTH = 6;

/** A new share token: 256 random bits as URL-safe text, its SHA-256 hash (all that's stored) and a short hint for lists. */
export async function createShareToken(): Promise<{ token: string; hash: string; hint: string }> {
  const bytes = crypto.getRandomValues(new Uint8Array(TOKEN_BYTES));
  const token = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return { token, hash, hint: token.slice(-HINT_LENGTH) };
}
