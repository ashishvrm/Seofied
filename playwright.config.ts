import { defineConfig, devices } from '@playwright/test';
import { E2E_PORT, SIGNED_IN_STATE, localSupabase } from './e2e/support/localSupabase';

/**
 * Browser tests: a second dev server on port 3100 talks to the local Supabase stack
 * (`npm run db:start`), never the hosted project, and AI/Google calls are disabled.
 * Every screen is checked in light and dark mode and on a phone.
 */
const supabase = localSupabase();

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/.results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { outputFolder: 'e2e/.report', open: 'never' }]],
  use: { baseURL: `http://localhost:${E2E_PORT}`, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'setup', testMatch: /signIn\.setup\.ts/ },
    { name: 'light', use: { ...devices['Desktop Chrome'], storageState: SIGNED_IN_STATE }, metadata: { theme: 'light' }, dependencies: ['setup'] },
    { name: 'dark', use: { ...devices['Desktop Chrome'], storageState: SIGNED_IN_STATE }, metadata: { theme: 'dark' }, dependencies: ['setup'] },
    { name: 'phone', use: { ...devices['Pixel 7'], storageState: SIGNED_IN_STATE }, metadata: { theme: 'light' }, dependencies: ['setup'] },
  ],
  webServer: {
    command: `npx next dev --port ${E2E_PORT}`,
    url: `http://localhost:${E2E_PORT}/login`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      NEXT_DIST_DIR: '.next-e2e',
      NEXT_PUBLIC_SUPABASE_URL: supabase.url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabase.publishableKey,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: supabase.anonKey,
      // Keep tests offline: no AI or Google calls, and a throwaway key for sealed secrets.
      GEMINI_API_KEY: 'e2e-disabled',
      GOOGLE_OAUTH_CLIENT_ID: 'e2e-disabled',
      GOOGLE_OAUTH_CLIENT_SECRET: 'e2e-disabled',
      GOOGLE_API_KEY: 'e2e-disabled',
      CRON_SECRET: 'e2e-disabled',
      // Billing renders as configured; nothing in the tests reaches Stripe (only an unrelated, signed event).
      STRIPE_SECRET_KEY: 'sk_test_e2e_disabled',
      STRIPE_WEBHOOK_SECRET: 'whsec_e2e_only',
      STRIPE_PRICE_STARTER: 'price_e2e_starter',
      STRIPE_PRICE_GROWTH: 'price_e2e_growth',
      STRIPE_PRICE_EXTRA_SEAT: 'price_e2e_seat',
      SECRETS_ENCRYPTION_KEY: 'ZTJlLW9ubHktc2VjcmV0cy1rZXktMzItYnl0ZXMhISE=',
      LOG_DIR: 'e2e/.results/logs',
    },
  },
});
