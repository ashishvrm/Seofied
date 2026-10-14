/**
 * Test accounts that exist only in the local Supabase stack used by browser tests (created by
 * signIn.setup.ts). Never real people, never the hosted project.
 */
export const E2E_ADMIN = {
  email: 'e2e-admin@seofied.test',
  password: 'local-e2e-only-Passw0rd!',
  fullName: 'E2E Admin',
};

/** The seeded agency and its client with the richest sample data (supabase/seed.sql). */
export const SEEDED_WORKSPACE_ID = '00000000-0000-4000-8000-000000000001';
export const SEEDED_CLIENT_SLUG = 'halcyon-health';
