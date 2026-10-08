import 'server-only';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { ServerConfig } from '@/server/config/ServerConfig';
import { NotConfiguredError } from '@/server/http/ApiError';

const ALGORITHM = 'aes-256-gcm';
const KEY_BYTES = 32;
const IV_BYTES = 12;
const FORMAT_VERSION = 'v1';

/**
 * Encrypts secrets (like a workspace's AI provider key) before they're stored, with AES-256-GCM.
 * Each secret is bound to where it belongs (its "context", e.g. workspace and provider), so a
 * sealed value copied to another row won't open. The database only ever sees ciphertext.
 */
export class SecretBox {
  private constructor(private readonly key: Buffer) {
    if (key.length !== KEY_BYTES) throw new Error(`The secrets key must be ${KEY_BYTES} bytes.`);
  }

  static fromConfig(): SecretBox {
    const key = ServerConfig.secretsEncryptionKey;
    if (!key) throw new NotConfiguredError('Saving secrets is not configured on this server (SECRETS_ENCRYPTION_KEY is missing).');
    return new SecretBox(key);
  }

  static get isConfigured(): boolean {
    return ServerConfig.secretsEncryptionKey !== null;
  }

  seal(plaintext: string, context: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, this.key, iv);
    cipher.setAAD(Buffer.from(context, 'utf8'));
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    return [FORMAT_VERSION, iv.toString('base64'), cipher.getAuthTag().toString('base64'), ciphertext.toString('base64')].join(':');
  }

  /** Throws when the value was tampered with, sealed for another context or with another key. */
  open(sealed: string, context: string): string {
    const [version, iv, tag, ciphertext] = sealed.split(':');
    if (version !== FORMAT_VERSION || !iv || !tag || !ciphertext) throw new Error('Unrecognised sealed secret.');
    const decipher = createDecipheriv(ALGORITHM, this.key, Buffer.from(iv, 'base64'));
    decipher.setAAD(Buffer.from(context, 'utf8'));
    decipher.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64')), decipher.final()]).toString('utf8');
  }
}
