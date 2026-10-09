import 'server-only';
import path from 'node:path';
import { z } from 'zod';
import { LOG_LEVELS, type LogLevel } from '@/lib/logging/LogLevel';

const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';
const DEFAULT_GEMINI_FALLBACK_MODEL = 'gemini-flash-lite-latest';
const DEFAULT_LOG_RETENTION_DAYS = 14;

const serverEnvironmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  GEMINI_API_KEY: z.string().trim().optional(),
  GEMINI_MODEL: z.string().trim().optional(),
  GEMINI_FALLBACK_MODEL: z.string().trim().optional(),
  LOG_LEVEL: z
    .enum(LOG_LEVELS)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  LOG_DIR: z.string().trim().optional(),
  LOG_RETENTION_DAYS: z.coerce.number().int().positive().optional(),
  /** 32 random bytes, base64: encrypts workspace secrets such as AI provider keys. */
  SECRETS_ENCRYPTION_KEY: z.string().trim().optional(),
  /** Presented by the scheduler (e.g. Vercel Cron) to run background jobs; its hash lives in the database. */
  CRON_SECRET: z.string().trim().optional(),
  /** A Google Cloud API key with the PageSpeed Insights API enabled (Core Web Vitals in Site health). */
  GOOGLE_API_KEY: z.string().trim().optional(),
  /** The Google Cloud OAuth client (Web application) used to connect Analytics, Search Console and more. */
  GOOGLE_OAUTH_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_OAUTH_CLIENT_SECRET: z.string().trim().optional(),
});

type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

/**
 * Server-only configuration, validated once on first use. Secrets never leave the server:
 * this module imports `server-only`, so a client import fails the build.
 */
export class ServerConfig {
  private static cachedEnvironment: ServerEnvironment | null = null;

  private static get environment(): ServerEnvironment {
    ServerConfig.cachedEnvironment ??= serverEnvironmentSchema.parse(process.env);
    return ServerConfig.cachedEnvironment;
  }

  static get isProduction(): boolean {
    return ServerConfig.environment.NODE_ENV === 'production';
  }

  static get geminiApiKey(): string | null {
    return ServerConfig.environment.GEMINI_API_KEY || null;
  }

  static get geminiModel(): string {
    return ServerConfig.environment.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  }

  /** Used when the main model stays overloaded after retries. */
  static get geminiFallbackModel(): string {
    return ServerConfig.environment.GEMINI_FALLBACK_MODEL || DEFAULT_GEMINI_FALLBACK_MODEL;
  }

  /** The key that seals stored secrets, or null when none is configured. */
  static get secretsEncryptionKey(): Buffer | null {
    const encoded = ServerConfig.environment.SECRETS_ENCRYPTION_KEY;
    return encoded ? Buffer.from(encoded, 'base64') : null;
  }

  static get cronSecret(): string | null {
    return ServerConfig.environment.CRON_SECRET || null;
  }

  static get googleApiKey(): string | null {
    return ServerConfig.environment.GOOGLE_API_KEY || null;
  }

  /** The OAuth client id and secret, or null until both are configured. */
  static get googleOAuthClient(): { clientId: string; clientSecret: string } | null {
    const { GOOGLE_OAUTH_CLIENT_ID: clientId, GOOGLE_OAUTH_CLIENT_SECRET: clientSecret } = ServerConfig.environment;
    return clientId && clientSecret ? { clientId, clientSecret } : null;
  }

  static get logLevel(): LogLevel {
    return ServerConfig.environment.LOG_LEVEL ?? (ServerConfig.isProduction ? 'info' : 'debug');
  }

  static get logDirectory(): string {
    // The log folder is chosen at runtime; tell the bundler not to trace the project for it.
    return path.resolve(/* turbopackIgnore: true */ process.cwd(), ServerConfig.environment.LOG_DIR || 'logs');
  }

  static get logRetentionDays(): number {
    return ServerConfig.environment.LOG_RETENTION_DAYS ?? DEFAULT_LOG_RETENTION_DAYS;
  }
}
