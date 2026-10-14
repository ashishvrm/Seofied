import { describe, expect, it } from 'vitest';
import { LogRedactor } from './LogRedactor';

describe('LogRedactor', () => {
  it('masks values under sensitive keys at any depth', () => {
    expect(
      LogRedactor.redact({ user: 'maya', password: 'hunter2', nested: { apiKey: 'abc', refresh_token: 'r', headers: { Authorization: 'x', cookie: 'y' } } }),
    ).toEqual({
      user: 'maya',
      password: '[REDACTED]',
      nested: { apiKey: '[REDACTED]', refresh_token: '[REDACTED]', headers: { Authorization: '[REDACTED]', cookie: '[REDACTED]' } },
    });
  });

  it.each([
    ['Request failed: Authorization: Bearer abcdefghijklmnop1234', 'Bearer [REDACTED]'],
    ['connect postgres://admin:s3cr3t@db.internal:5432/app', 'postgres://[REDACTED]@db.internal'],
    ['GET https://api.example.com/v1?key=AKIA123456&page=2', '?key=[REDACTED]&page=2'],
    ['callback https://app.test/cb?code=4/0Abc123xyz&state=ok', '?code=[REDACTED]&state=ok'],
    ['token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U', 'token [REDACTED]'],
    ['openai key sk-proj-abcdefghijklmnopqrstuvwx', 'openai key [REDACTED]'],
    ['anthropic sk-ant-api03-abcdefghijklmnopqrstuv', 'anthropic [REDACTED]'],
    ['gemini AIzaSyA1234567890abcdefghijklmnopqrstu', 'gemini [REDACTED]'],
    ['google ya29.a0AfH6SMBabcdefghijklmnopqrstu', 'google [REDACTED]'],
    ['refresh 1//0gabcdefghijklmnopqrstuvwxyz', 'refresh [REDACTED]'],
    ['supabase sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz', 'supabase [REDACTED]'],
    ['github ghp_abcdefghijklmnopqrstuvwxyz0123456789', 'github [REDACTED]'],
  ])('masks secrets inside text: %s', (text, expected) => {
    const redacted = LogRedactor.redactText(text);
    expect(redacted).toContain(expected);
  });

  it('leaves ordinary text alone', () => {
    const text = 'Synced 1,204 sessions for https://example.com/pricing?utm_source=x in 340 ms (skip-link ok)';
    expect(LogRedactor.redactText(text)).toBe(text);
  });

  it('redacts strings inside arrays and errors, handles cycles and truncates', () => {
    const circular: Record<string, unknown> = { note: 'Bearer abcdefghijklmnop' };
    circular.self = circular;
    expect(LogRedactor.redact(circular)).toEqual({ note: 'Bearer [REDACTED]', self: '[Circular]' });
    expect(LogRedactor.redact(['x'.repeat(5000)])[0]).toMatch(/…\[truncated\]$/);
  });
});
