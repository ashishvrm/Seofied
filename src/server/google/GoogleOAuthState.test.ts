import { randomBytes } from 'node:crypto';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { GoogleOAuthState } from './GoogleOAuthState';

beforeAll(() => {
  process.env.SECRETS_ENCRYPTION_KEY = randomBytes(32).toString('base64');
});

afterEach(() => {
  vi.useRealTimers();
});

const start = () =>
  GoogleOAuthState.create({
    workspaceId: '11111111-1111-4111-8111-111111111111',
    userId: '22222222-2222-4222-8222-222222222222',
    products: ['ga4'],
    codeVerifier: 'verifier',
    returnTo: '/settings',
  });

describe('GoogleOAuthState', () => {
  it('reads back the state when the nonce matches', () => {
    const { state, sealed } = start();
    expect(GoogleOAuthState.read(sealed, state.nonce)).toEqual(state);
  });

  it('rejects a wrong or missing nonce and a missing cookie', () => {
    const { state, sealed } = start();
    expect(GoogleOAuthState.read(sealed, 'forged')).toBeNull();
    expect(GoogleOAuthState.read(sealed, null)).toBeNull();
    expect(GoogleOAuthState.read(undefined, state.nonce)).toBeNull();
  });

  it('rejects a tampered cookie', () => {
    const { state, sealed } = start();
    expect(GoogleOAuthState.read(`${sealed.slice(0, -4)}AAAA`, state.nonce)).toBeNull();
  });

  it('expires after ten minutes', () => {
    vi.useFakeTimers();
    const { state, sealed } = start();
    vi.advanceTimersByTime(GoogleOAuthState.cookieMaxAgeSeconds * 1000 + 1);
    expect(GoogleOAuthState.read(sealed, state.nonce)).toBeNull();
  });
});
