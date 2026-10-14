import { randomBytes } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { SecretBox } from './SecretBox';

beforeAll(() => {
  process.env.SECRETS_ENCRYPTION_KEY = randomBytes(32).toString('base64');
});

describe('SecretBox', () => {
  it('round-trips a secret for its context', () => {
    const box = SecretBox.fromConfig();
    const sealed = box.seal('sk-test-123', 'workspace:1:openai');
    expect(sealed).not.toContain('sk-test-123');
    expect(sealed.split(':')).toHaveLength(4);
    expect(box.open(sealed, 'workspace:1:openai')).toBe('sk-test-123');
  });

  it('uses a fresh IV each time', () => {
    const box = SecretBox.fromConfig();
    expect(box.seal('same', 'ctx')).not.toBe(box.seal('same', 'ctx'));
  });

  it('refuses a secret moved to another context', () => {
    const box = SecretBox.fromConfig();
    const sealed = box.seal('sk-test-123', 'workspace:1:openai');
    expect(() => box.open(sealed, 'workspace:2:openai')).toThrow();
  });

  it('refuses tampered or malformed values', () => {
    const box = SecretBox.fromConfig();
    const [version, iv, tag, ciphertext] = box.seal('sk-test-123', 'ctx').split(':');
    const flipped = Buffer.from(ciphertext, 'base64');
    flipped[0] ^= 1;
    expect(() => box.open([version, iv, tag, flipped.toString('base64')].join(':'), 'ctx')).toThrow();
    expect(() => box.open('v0:a:b:c', 'ctx')).toThrow('Unrecognised sealed secret.');
    expect(() => box.open('garbage', 'ctx')).toThrow();
  });

  it('reports that it is configured', () => {
    expect(SecretBox.isConfigured).toBe(true);
  });
});
