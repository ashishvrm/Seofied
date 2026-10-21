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
  /**
   * Where long jobs run. `inline` (default): inside the web server after the response, within the
   * platform's time limit. `worker`: queued for the worker service (`npm run worker`, Cloud Run).
   */
  JOB_EXECUTION: z.enum(['inline', 'worker']).default('inline'),
  /** Worker service: how many jobs one process runs at once. */
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(32).default(4),
  /** Worker service: a name for this process in job records (defaults to host and pid). */
  WORKER_ID: z.string().trim().max(120).optional(),
  /** The app's public address (https://app.example.com): links in emails, and where the worker renders PDFs. */
  APP_URL: z
    .string()
    .trim()
    .url()
    .optional()
    .or(z.literal('').transform(() => undefined)),
  /** Resend API key for outgoing email (scheduled reports). Without it, emails are written to the log folder. */
  RESEND_API_KEY: z.string().trim().optional(),
  /** Sender, e.g. "Northwind Reports <reports@northwind.agency>" — the domain must be verified with Resend. */
  EMAIL_FROM: z.string().trim().optional(),
  /** Mention monitoring on Bluesky: an account handle and an app password (Settings → App passwords), never the account password. */
  BLUESKY_IDENTIFIER: z.string().trim().optional(),
  BLUESKY_APP_PASSWORD: z.string().trim().optional(),
  /** Stripe billing: the secret key (sk_live_… or sk_test_…) and the webhook signing secret (whsec_…). */
  STRIPE_SECRET_KEY: z.string().trim().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().trim().optional(),
  /** Stripe price ids (price_…): the monthly Starter and Growth plans, and one extra seat. */
  STRIPE_PRICE_STARTER: z.string().trim().optional(),
  STRIPE_PRICE_GROWTH: z.string().trim().optional(),
  STRIPE_PRICE_EXTRA_SEAT: z.string().trim().optional(),
  /** Social publishing: a LinkedIn app with the Community Management API (organization pages). */
  LINKEDIN_CLIENT_ID: z.string().trim().optional(),
  LINKEDIN_CLIENT_SECRET: z.string().trim().optional(),
  /** LinkedIn's versioned API (YYYYMM); each version is supported for about a year. */
  LINKEDIN_API_VERSION: z
    .string()
    .trim()
    .regex(/^\d{6}$/)
    .default('202608'),
  /** Social publishing: a Meta app (Facebook Login for Business) for Facebook Pages and Instagram. */
  META_APP_ID: z.string().trim().optional(),
  META_APP_SECRET: z.string().trim().optional(),
  META_GRAPH_VERSION: z
    .string()
    .trim()
    .regex(/^v\d+\.\d+$/)
    .default('v26.0'),
});

type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

export type StripeSettings = { secretKey: string; webhookSecret: string; prices: { starter: string; growth: string; extraSeat: string } };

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

  static get runsJobsOnWorker(): boolean {
    return ServerConfig.environment.JOB_EXECUTION === 'worker';
  }

  static get workerConcurrency(): number {
    return ServerConfig.environment.WORKER_CONCURRENCY;
  }

  static get workerId(): string | undefined {
    return ServerConfig.environment.WORKER_ID || undefined;
  }

  static get appUrl(): string | null {
    return ServerConfig.environment.APP_URL?.replace(/\/$/, '') ?? null;
  }

  /** Resend credentials and sender, or null when email isn't configured. */
  static get email(): { apiKey: string; from: string } | null {
    const { RESEND_API_KEY: apiKey, EMAIL_FROM: from } = ServerConfig.environment;
    return apiKey && from ? { apiKey, from } : null;
  }

  /** Stripe settings, or null until all of them are set (billing is then handled by sales). */
  static get stripe(): StripeSettings | null {
    const {
      STRIPE_SECRET_KEY: secretKey,
      STRIPE_WEBHOOK_SECRET: webhookSecret,
      STRIPE_PRICE_STARTER: starter,
      STRIPE_PRICE_GROWTH: growth,
      STRIPE_PRICE_EXTRA_SEAT: extraSeat,
    } = ServerConfig.environment;
    if (!secretKey || !webhookSecret || !starter || !growth || !extraSeat) return null;
    return { secretKey, webhookSecret, prices: { starter, growth, extraSeat } };
  }

  /** The LinkedIn app, or null when it isn't set up. */
  static get linkedIn(): { clientId: string; clientSecret: string; apiVersion: string } | null {
    const env = ServerConfig.environment;
    return env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET
      ? { clientId: env.LINKEDIN_CLIENT_ID, clientSecret: env.LINKEDIN_CLIENT_SECRET, apiVersion: env.LINKEDIN_API_VERSION }
      : null;
  }

  /** The Meta app, or null when it isn't set up. */
  static get meta(): { appId: string; appSecret: string; graphVersion: string } | null {
    const env = ServerConfig.environment;
    return env.META_APP_ID && env.META_APP_SECRET ? { appId: env.META_APP_ID, appSecret: env.META_APP_SECRET, graphVersion: env.META_GRAPH_VERSION } : null;
  }

  /** The Bluesky account mention monitoring searches with, or null when it isn't set up. */
  static get bluesky(): { identifier: string; appPassword: string } | null {
    const { BLUESKY_IDENTIFIER: identifier, BLUESKY_APP_PASSWORD: appPassword } = ServerConfig.environment;
    return identifier && appPassword ? { identifier, appPassword } : null;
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
