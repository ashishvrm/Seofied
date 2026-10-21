# Seofied

Enterprise, project-based AI SEO platform for agencies: a Next.js app on Supabase, with AI from
Google Gemini (or the workspace's own Claude, OpenAI, Mistral or Perplexity keys).

## Run it

```bash
npm install
cp .env.example .env.local     # fill in the values below
npm run dev                    # http://localhost:3000
```

| Variable                                                                         | Where it's used                                                                            |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`               | Auth and data (browser + server)                                                           |
| `GEMINI_API_KEY`                                                                 | Seofied's built-in AI: Copilot, writing, research, replies, report summaries (server only) |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`                                          | Optional, default to `gemini-flash-latest` and `gemini-flash-lite-latest`                  |
| `SECRETS_ENCRYPTION_KEY`                                                         | Encrypts AI provider keys saved in Settings (32 random bytes, base64; keep it stable)      |
| `CRON_SECRET`                                                                    | Lets the scheduler run background jobs such as scheduled site audits (see below)           |
| `GOOGLE_API_KEY`                                                                 | PageSpeed Insights for Core Web Vitals in Site health (without it Google rate-limits)      |
| `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`                           | Real Google sign-in for GA4, Search Console, Business Profile and Ads (see below)          |
| `LOG_LEVEL`, `LOG_DIR`                                                           | Optional server logging settings                                                           |
| `JOB_EXECUTION`                                                                  | `inline` (default) or `worker`: where long jobs like site audits run (see below)           |
| `WORKER_CONCURRENCY`, `WORKER_ID`                                                | Worker service only: jobs per process (default 4) and a name for its job records           |
| `APP_URL`                                                                        | Worker service: the app's public address, for links in emails and rendering report PDFs    |
| `RESEND_API_KEY`, `EMAIL_FROM`                                                   | Worker service: sends scheduled report emails via Resend (otherwise written to the logs)   |
| `BLUESKY_IDENTIFIER`, `BLUESKY_APP_PASSWORD`                                     | Worker service: lets mention monitoring search Bluesky (an app password, not the password) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*`                   | Self-serve billing in Settings → Plan (see below); without them plans change through sales |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `META_APP_ID`, `META_APP_SECRET` | Social publishing: connecting LinkedIn pages, Facebook Pages and Instagram (see below)     |

## Sign in

Accounts are invite-only. A person joins a workspace when they sign up with an email that is on
that workspace's team list (Settings → Team, or `team_members`). To get in the first time:

1. In Supabase → Authentication → Users, invite your email (it is already on the Northwind
   Agency team list as an Admin), or sign up with it.
2. Open the link, set a password on the "Accept invite" screen, and you land on All clients.

Single sign-on starts automatically for email domains with a Supabase SSO provider. Google and
Microsoft buttons work once those providers are enabled in Supabase Auth. If a person has a
TOTP factor enrolled, the 2-step screen verifies it.

### Sign-in succeeds but you land back on the sign-in page

The server checks every session with Supabase. On networks that inspect HTTPS (Netskope,
Zscaler and similar), Node rejects the inspecting certificate even though the browser accepts
it, so every page sees a signed-out visitor. The log then shows "Supabase Auth is unreachable
from the server". Point Node at the inspector's certificate before starting the dev server:

```bash
export NODE_EXTRA_CA_CERTS="/Library/Application Support/Netskope/STAgent/data/nscacert.pem"
npm run dev
```

Add the `export` line to `~/.zshrc` to make it permanent. Never set `NODE_TLS_REJECT_UNAUTHORIZED=0`.

## How it's put together

| Folder                | What lives there                                                                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`             | Routes. `(auth)` sign-in, `(workspace)/(shell)` every signed-in screen, `(workspace)/onboarding`, `r/[token]` shared reports, `api` the server routes |
| `src/features`        | One folder per screen (rankings, citations, reports, settings…) with its components                                                                   |
| `src/components`      | Shared UI: `ui` primitives, `charts`, `data` (KPI tiles), `maps`                                                                                      |
| `src/domain`          | Types and business rules with no I/O (plans, roles, report periods, AI providers…)                                                                    |
| `src/data`            | Repositories (Supabase queries, run as the signed-in person) and TanStack Query hooks                                                                 |
| `src/server`          | Server-only code: `ApiRoute` (logging, CSRF, rate limits, validation), AI generators and routing, services                                            |
| `src/styles`          | SCSS tokens and mixins; components use CSS modules, no inline styles                                                                                  |
| `supabase/migrations` | Schema, row level security and database functions                                                                                                     |
| `scripts/seed`        | `npm run db:seed` writes `supabase/seed.sql` (Northwind Agency and the Halcyon Health sample client)                                                  |

### Security model

- Every read and write runs as the signed-in person; row level security decides what they may do. No
  service-role key is used by the app.
- Writes that span several tables run in one database function (creating a client, a citation
  campaign, a report share).
- The audit log is written by database triggers, so it can't be skipped or forged.
- API keys and report share links are stored only as SHA-256 hashes; share passwords as bcrypt.
- AI provider keys are encrypted with AES-256-GCM on the server before they're stored.

### Site audits and background jobs

Site health runs a real crawl of the client's site (robots.txt, sitemaps, every page up to the
limit), 45+ checks grouped as errors, warnings and notices, and PageSpeed Insights for Core Web
Vitals. The crawl runs on the app server after the request returns (`after()`); it writes results
only through `site_audit_worker_*` database functions using a one-time token tied to that audit,
and it refuses private-network addresses.

Scheduled audits (weekly or monthly, set with the gear on Site health) need a scheduler to call
`GET /api/jobs/site-audits` with `Authorization: Bearer $CRON_SECRET`. On Vercel, `vercel.json`
already does this hourly (Vercel sends the secret automatically). The database checks the secret
against a stored hash, so set both when you deploy:

```bash
openssl rand -hex 32            # → CRON_SECRET in the deployment's environment
```

```sql
insert into private.job_secrets (name, secret_hash)
values ('cron', encode(extensions.digest('<the same secret>', 'sha256'), 'hex'))
on conflict (name) do update set secret_hash = excluded.secret_hash, updated_at = now();
```

### The worker service (large crawls, Google Cloud Run)

Inside the web server a crawl gets about ten minutes. For larger sites, run long jobs on the worker
service instead: a separate process (`workers/main.ts`) that pulls jobs from the `background_jobs`
queue. Jobs are claimed with row locks and a lease, so several workers can run side by side and a
crashed worker's job is picked up again; failures retry with backoff. Like the cron route, the
worker holds no service key — it presents `CRON_SECRET`, and every queue function checks it.

1. Set `JOB_EXECUTION=worker` on the web app. "Run audit" then queues the audit instead of crawling
   in the request, and the hourly cron route leaves scheduled audits to the worker.
2. Run the worker with the app's `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   `CRON_SECRET` (and `GOOGLE_API_KEY` for Core Web Vitals):

```bash
npm run worker                                   # locally; health check on http://localhost:8080/healthz
docker build -f workers/Dockerfile -t seofied-worker .
```

On Google Cloud Run, deploy the image as a service with **CPU always allocated** and at least one
instance (it polls the queue rather than serving requests), and give it a generous termination
grace so deploys let running jobs finish or hand them back:

```bash
gcloud run deploy seofied-worker --image <region>-docker.pkg.dev/<project>/<repo>/seofied-worker \
  --no-cpu-throttling --min-instances 1 --max-instances 3 --memory 1Gi --timeout 3600 \
  --set-env-vars JOB_EXECUTION=worker,WORKER_CONCURRENCY=4 \
  --set-secrets CRON_SECRET=seofied-cron-secret:latest
```

### Scheduled report emails

Each client's report schedule (Reports → Schedule) emails the latest **approved** report weekly
(Monday 09:00 UTC), monthly (the 1st) or quarterly, to its recipients: a branded email with a
30-day link to the live report and, for PDF schedules, the report as an A4 PDF rendered from that
page in headless Chromium. A schedule never sends the same report twice — if nothing new was
approved, the run is skipped and the schedule's history says why. White-labelled reports carry
only the client's name. The worker service does the sending, so it needs `APP_URL`, plus
`RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain verified with Resend). Without an email
provider, emails and PDFs are written to `<log folder>/emails` instead, which is handy locally.

### Server logs

Site health → Server logs takes an access log (Apache/Nginx, IIS/CloudFront W3C or JSON lines such
as Cloudflare's; plain or gzip, up to 50 MB). The worker reads it from private storage, verifies
Googlebot and Bingbot by reverse and forward DNS, and keeps only totals — the raw file, with its
visitor addresses, is deleted once it has been analysed.

### Mention monitoring

Mentions watches up to ten queries per client (terms, context terms for ambiguous names, excluded
terms) and the worker polls them hourly: news via the GDELT Project, Hacker News, the client's own
RSS/Atom feeds (a Google Alert delivered as a feed works well) and, with `BLUESKY_IDENTIFIER` and
`BLUESKY_APP_PASSWORD`, Bluesky. Each mentioning page is opened to see whether it links to the
client; unlinked mentions go to the outreach board in one click.

### Billing

Settings → Plan lets an admin subscribe through Stripe Checkout (Starter or Growth, plus extra
seats) and later change plan, seats or card, or cancel, in Stripe's Customer Portal. In Stripe,
create three monthly prices (Starter, Growth, one extra seat) and a webhook to
`<APP_URL>/api/billing/stripe-webhook` for `checkout.session.completed` and
`customer.subscription.created|updated|deleted`. Each event's signature is verified, the
subscription is re-read from Stripe, and a job-secret-gated database function applies it once and
in order. The workspace's plan follows the subscription (Enterprise is never changed by self-serve
billing). Seats — everyone not suspended, pending invitations included, client viewers free — are
enforced by the database when someone is invited or promoted.

### Social publishing

Social lets editors connect a client's LinkedIn company pages, Facebook Pages and Instagram
business accounts, write a post once (with per-network wording, a link and an image), send the
client a two-week link to approve it without signing in, and schedule it. The worker checks every
30 seconds and publishes due posts, recording each account's result; temporary failures are retried
and accounts that already published are never sent again. Tokens are encrypted with
`SECRETS_ENCRYPTION_KEY` (the worker needs it too) and never readable through the API.

Set up a LinkedIn app with the Community Management API (`rw_organization_admin`,
`w_organization_social`, `r_organization_social`) and a Meta app with Facebook Login for Business
(`pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management`,
`instagram_basic`, `instagram_content_publish`). Both need the networks' app review before other
people can connect. Redirect URLs: `<APP_URL>/api/integrations/social/callback/linkedin` and
`.../meta`. `LINKEDIN_API_VERSION` (YYYYMM, default 202608) and `META_GRAPH_VERSION` (default
v26.0) pin the API versions; each is supported for about a year.

### Google integrations

An admin connects Google once in Settings → Integrations (OAuth with PKCE, read-only scopes). The
refresh token is encrypted with `SECRETS_ENCRYPTION_KEY` before it is stored and is never readable
through the API. Each client then links its GA4 property and Search Console site from Dashboard →
Data sources; data syncs immediately and then daily (`/api/jobs/google-sync`, scheduled in
`vercel.json`). Business Profile and Google Ads connect the same way, but Google must approve
Business Profile API access and Ads needs a developer token before their data can sync.

Google Cloud setup (once):

1. Create a project at console.cloud.google.com.
2. APIs & Services → Library: enable **Google Analytics Data API**, **Google Analytics Admin API**,
   **Google Search Console API** and **PageSpeed Insights API** (and the Business Profile / Google Ads
   APIs if you need them).
3. Google Auth Platform → Branding: app name, support email, logo, home page, privacy policy, terms,
   authorized domain. Audience: External. Data access: add the scopes `analytics.readonly`,
   `webmasters.readonly` (plus `business.manage` / `adwords` if used).
4. Clients → Create client → Web application. Authorized redirect URIs:
   `http://localhost:3000/api/integrations/google/callback` and
   `https://<your-domain>/api/integrations/google/callback`.
5. Put the client id and secret in `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`, and an
   API key (restricted to PageSpeed Insights) in `GOOGLE_API_KEY`.
6. While the app is in Testing mode only listed test users can connect and tokens expire after 7
   days; submit it for verification (sensitive scopes) before onboarding real clients.

### Public API

Admins create keys in Settings → API keys. Send one as a bearer token:

```bash
curl https://<your-domain>/api/v1/clients -H "Authorization: Bearer sf_live_…"
curl https://<your-domain>/api/v1/clients/<client id>/keywords -H "Authorization: Bearer sf_live_…"
```

### Data

Things people edit are tables (keywords, tasks, alerts, content, reviews, listings, citations,
campaigns, reports, team, API keys, integrations, AI providers). Small preferences (saved views,
dashboard sections, notification muting, branding) are JSON settings per client, workspace or person.

Metrics that come from connected tools (GA4, Search Console, rank tracking, crawls, AI-answer
tracking) are stored per client in `client_datasets`. The sample client's datasets are seeded; in
development, `POST /api/dev/sample-datasets` reloads them.
