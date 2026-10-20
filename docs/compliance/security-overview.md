# Seofied security overview

What protects customer data today, as built. Each control names where it lives so it can be
checked. This is a description of the system, not a certification: SOC 2 and ISO 27001 are on the
roadmap (`docs/roadmap/premium-parity-plan.md`, M11 §13.3).

## Tenancy and access control

- **Row level security on every table.** Access follows workspace membership, role (admin,
  strategist, analyst, client viewer) and per-client scope (`private.is_client_member`,
  `private.can_edit_client`, `private.is_workspace_admin`). Tables revoke direct writes where only
  the system should write (subscriptions, mentions, log analyses, report deliveries).
- **No service-role key in the application.** The web app acts as the signed-in person. Background
  work (the worker, cron routes, the Stripe webhook) calls `SECURITY DEFINER` functions that first
  check a job secret whose SHA-256 hash is stored in `private.job_secrets`.
- **Automated security tests.** `supabase/tests/database` (pgTAP) checks tenant isolation, that
  every function callable without signing in is on a reviewed allow-list, and each feature's
  permissions. They run in CI on every push.
- **Audit trail** written by database triggers (Settings → Audit log).

## Authentication

- Supabase Auth with optional TOTP two-factor authentication (Settings → Profile & security).
- Sessions use HTTP-only cookies; API routes check same-origin for state-changing requests.
- Pending (user action): enable leaked-password protection in Supabase Auth.
- Planned: SAML/OIDC single sign-on and SCIM through WorkOS (decision D10).

## Secrets

- Workspace secrets (Google refresh tokens, bring-your-own AI keys) are sealed with AES-256-GCM
  (`src/server/security/SecretBox.ts`) under `SECRETS_ENCRYPTION_KEY`, bound to the workspace;
  the database never sees them in clear and the API never returns them.
- API keys are stored as SHA-256 hashes; only a prefix is shown.
- Logs redact bearer tokens, credentials in URLs, JWTs and common provider key formats
  (`LogRedactor`).

## Application hardening

- Content Security Policy with per-request nonces, plus standard security headers (`src/proxy.ts`).
- Per-route rate limits and body-size limits (`ApiRoute`).
- **Server-side request forgery protection**: every fetch of a customer-supplied address (site
  audits, rendering, feeds, mention pages) goes through `SafeHttpClient` — public addresses only,
  checked at connect time against DNS rebinding, standard ports, no credentials, no redirects
  followed implicitly. Headless rendering runs behind an unreachable proxy so the browser can't
  reach the network on its own.
- Stripe webhooks are verified (HMAC-SHA256, constant-time, 5-minute replay window) and applied
  idempotently.

## Data minimisation

- Server logs uploaded for analysis are deleted once analysed; only aggregates are stored — no IP
  addresses, no query strings.
- Mention monitoring stores public excerpts of at most 1,000 characters per mention.

## Supply chain and operations

- Dependabot and CodeQL (`.github/`), type checking, linting and unit, database and browser tests in
  CI.
- Application logs are kept for 14 days by default (`LOG_RETENTION_DAYS`).
- Backups: Supabase managed backups; point-in-time recovery and a restore drill are planned with
  SOC 2.

Report a vulnerability: see `/.well-known/security.txt`.
