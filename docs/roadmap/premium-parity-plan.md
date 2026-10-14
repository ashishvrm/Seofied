# Seofied — Premium Parity Plan (vs Semrush & Ahrefs)

> **Status:** Draft v1 · 2026-10-14 · Owner: Ashish Verma · Author: Claude
> **Branch:** `rebuild` · **Scope:** the 12 gaps below. All other features are **TBD** (§16).
> **How to use this doc:** each module has the same structure — goal, parity checklist, premium extras, data sources & cost,
> data model, backend, UI, edge cases, security, tests, acceptance criteria, phases. Tick boxes as work lands.
> Decisions still open are marked **⚠ DECISION** and collected in §17.

---

## 0. Contents

1. [Definition of "premium"](#1-definition-of-premium-quality-bar-for-every-module)
2. [Foundations (build first)](#2-foundations-build-these-first)
3. [M1 — Backlink index](#3-m1--backlink-index)
4. [M2 — Domain overview (any domain)](#4-m2--domain-overview-any-domain)
5. [M3 — Keyword gap, backlink gap, link intersect](#5-m3--keyword-gap-backlink-gap-link-intersect)
6. [M4 — Live rank tracking](#6-m4--live-rank-tracking)
7. [M5 — Competitor traffic & market share](#7-m5--competitor-traffic--market-share)
8. [M6 — Site audit at scale (JS rendering, logs, schedules)](#8-m6--site-audit-at-scale)
9. [M7 — Brand & mention monitoring](#9-m7--brand--mention-monitoring)
10. [M8 — PPC research, ad history, shopping ads](#10-m8--ppc-research-ad-history-shopping-ads)
11. [M9 — Social media tools](#11-m9--social-media-tools)
12. [M10 — White-label PDF & scheduled email reports](#12-m10--white-label-pdf--scheduled-email-reports)
13. [M11 — Enterprise: SSO, seats, compliance](#13-m11--enterprise-sso-seats-compliance)
14. [M12 — Automated tests & quality gates](#14-m12--automated-tests--quality-gates)
15. [Roadmap, dependencies, sizing & monthly cost](#15-roadmap-dependencies-sizing--monthly-cost)
16. [TBD — everything else](#16-tbd--everything-else)
17. [Open decisions](#17-open-decisions)
18. [Risks](#18-risks)

**Assumptions** (from the brief):

- We buy the same keyword data Semrush uses, through the Semrush API (Advanced plan plus API units).
- Rank data has a UI already and is labelled "needs a rank data provider" until one is connected.
- Seofied runs on Next.js 16 + Supabase + Vercel, with RLS, no service-role key in app code, and cron through `vercel.json`.

---

## 1. Definition of "premium" (quality bar for every module)

A module is **done** only when every line below is true. This is the Definition of Done for the whole plan.

| #   | Bar                  | What it means in practice                                                                                              |
| --- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1   | **Parity**           | Every row of the module's parity checklist is ✅ or explicitly descoped with a reason.                                 |
| 2   | **Something better** | At least one "premium extra" that Semrush/Ahrefs don't do (usually: first-party data, agency workflow, AI).            |
| 3   | **Honest data**      | Every number shows its source, freshness and whether it is measured, estimated or sampled (reuse `DataProvenance`).    |
| 4   | **Actionable**       | Every insight has a next step: add task, track keyword, add to outreach, add to report, alert.                         |
| 5   | **Fast**             | p75 screen interactive < 1.5 s on cached data; tables of 10k+ rows are server-paginated and virtualized.               |
| 6   | **States**           | Loading, empty, partial, error, no-permission, quota-exceeded and "provider not connected" states all designed.        |
| 7   | **Themes & devices** | Light, dark, 360 px phone, 900 px tablet, 1280+ desktop. No horizontal page scroll.                                    |
| 8   | **Accessible**       | WCAG 2.2 AA: keyboard reachable, focus visible, charts have table/text alternatives, axe clean.                        |
| 9   | **Exportable**       | CSV for every table; report widget for every chart; API endpoint for every dataset (read).                             |
| 10  | **Secure**           | RLS on every table, writes via RLS or gated definer RPCs, inputs validated with zod, rate-limited, audited.            |
| 11  | **Metered**          | Provider spend tracked per workspace; plan limits enforced before the call, not after.                                 |
| 12  | **Observable**       | Structured logs, job metrics, provider error rates and an alert when a job fails twice.                                |
| 13  | **Tested**           | Unit tests for domain logic, RLS tests for tables, one E2E happy path + one failure path, visual snapshots light/dark. |
| 14  | **Documented**       | README section + in-app help text; this plan updated.                                                                  |

---

## 2. Foundations (build these first)

Nine of the 12 modules depend on these. Building them once avoids duplication across modules.

### F1 — Data provider layer (ports & adapters)

**Why:** every module calls an external data source. One abstraction gives caching, cost metering, retries, quotas,
provenance and the ability to switch providers without touching features.

- [ ] `src/server/providers/` with one **port** (interface) per capability, not per vendor:
      `KeywordDataPort`, `SerpPort`, `BacklinkPort`, `DomainAnalyticsPort`, `TrafficPort`, `AdsResearchPort`,
      `MentionsPort`, `SocialPort`.
- [ ] **Adapters:** `SemrushAdapter` (keywords, domain, backlinks, ads, PLA), `DataForSeoAdapter` (SERP, backlinks fallback)
      ⚠ DECISION D1, `GoogleAdapter` (GSC, GA4, CrUX, PSI, Ads API), `CommonCrawlAdapter`, `GdeltAdapter`, etc.
- [ ] `ProviderClient` base class: timeout, retry with jittered backoff (429/5xx only), circuit breaker, request id,
      structured log line per call (provider, endpoint, units, ms, status, workspace id — **never** API keys).
- [ ] **Response cache** table `provider_cache (key hash, provider, endpoint, params jsonb, payload jsonb/storage path,
fetched_at, expires_at)`. TTLs per endpoint (e.g. domain overview 7 d, keyword metrics 30 d, SERP 20 h, backlinks 24 h).
      Cache is shared across workspaces for public-web data (same domain = same answer) → big cost saving.
- [ ] **Metering:** `provider_usage (workspace_id, client_id, provider, endpoint, units, cost_micros, at)`.
- [ ] **Quota guard:** `UsageBudget.assertCanSpend(workspace, capability, units)` runs **before** the call; throws a typed
      `QuotaExceededError` the UI renders as an upgrade/limit state.
- [ ] **Provenance:** adapters return `{ value, source, fetchedAt, isEstimate }` so `DataProvenance` stays honest.
- [ ] Zod schema for every provider response (providers change formats silently; parse failures alert, never crash).
- [ ] Contract-test fixtures recorded per endpoint (see M12).
- [ ] Keys: provider master keys in env only; workspace "bring your own key" reuses the sealed-secret pattern from Settings.

### F2 — Jobs & worker platform

**Why:** Vercel functions time out and can't run Chromium at scale. JS crawling, daily rank checks for thousands of keywords,
log parsing, PDF rendering and mention polling need long-running workers.

- [ ] **Queue:** Supabase Queues (`pgmq`) — stays in our Postgres, transactional with our writes, no new vendor.
      Queues: `crawl`, `render`, `serp`, `backlinks`, `mentions`, `reports`, `logs`, `social`, `email`.
- [ ] **Scheduler:** `pg_cron` enqueues due work (replaces most Vercel cron entries; keep Vercel cron as a heartbeat).
- [ ] **Worker service:** one Node/TypeScript container image, same repo (`/workers`), shares `src/domain` code.
      Hosted on **Google Cloud Run** (D2 decided). Horizontally scaled per queue.
      Includes Playwright Chromium for render + PDF.
- [ ] **DB access from workers:** dedicated Postgres role + `SECURITY DEFINER` RPCs gated by job secret (extends the
      existing `createJobSupabase` / `private.job_secrets` pattern). Still no service-role key in the Next.js app.
- [ ] Job contract: idempotency key, max attempts, exponential backoff, dead-letter queue, visibility timeout,
      progress reporting (`jobs` table with status/progress/error for the UI), cancellation.
- [ ] Per-domain politeness & concurrency limiter shared by all crawlers (Postgres advisory locks or Redis ⚠ D2).
- [ ] Graceful shutdown, health endpoint, autoscale on queue depth.
- [ ] Admin "Jobs" screen (workspace-scoped): running, failed, retry button.

### F3 — Large-data storage strategy

| Data              | Volume (per client, est.) | Store                                                                            |
| ----------------- | ------------------------- | -------------------------------------------------------------------------------- |
| Rank observations | ~0.5–5 M rows/yr          | Postgres, **partitioned monthly**, BRIN on date                                  |
| Raw SERP top-100  | ~1–10 GB/yr               | Supabase Storage (gzip JSON), path in DB                                         |
| Backlinks         | 10 k–1 M rows/domain      | Postgres partitioned by `domain_id` hash; cap per plan                           |
| Crawl pages (JS)  | 10 k–500 k/audit          | Postgres (exists) + raw HTML in Storage (opt-in, 30 d)                           |
| Server logs       | 1–100 M lines/mo          | **Aggregate on ingest**; keep raw ≤ 30 d in Storage; Postgres only daily rollups |
| Mentions          | 1 k–100 k/mo              | Postgres, partitioned monthly                                                    |

- [ ] Retention policies per plan, enforced by a nightly job.
- [ ] Materialized rollups (daily/weekly) for every chart; screens never aggregate raw rows on request.
- [ ] Revisit an OLAP store (ClickHouse/BigQuery) only if Postgres rollups exceed targets — **not** in v1.

### F4 — Plans, credits & usage limits

- [ ] `plan_limits` per workspace: tracked keywords, rank checks/day, domain lookups/day, backlink rows, crawl pages/mo,
      JS-render pages/mo, log lines/mo, mention queries, social accounts, scheduled reports, seats.
- [ ] Usage meter UI in Settings → Plan (bar per limit, reset date, history).
- [ ] Soft warning at 80 %, hard stop at 100 %, owner email.
- [ ] Billing integration is part of M11 (seats).

### F5 — Notifications & email

- [ ] Transactional email provider (Resend recommended — React Email templates, domain verification) ⚠ D6.
- [ ] `notifications` table + in-app inbox (Alerts screen exists — extend it).
- [ ] Per-user preferences: channel (in-app/email/Slack webhook), digest frequency, quiet hours.
- [ ] Shared alert engine: rank drop, lost backlinks, new mention, audit regression, ad copy change, quota warning.

### F6 — Shared domain primitives

- [ ] `DomainName` value object: normalize host, registrable domain via Public Suffix List (`tldts`), IDN/punycode,
      `www` handling, modes **root domain / subdomain / subfolder / exact URL** (Semrush & Ahrefs both have these).
- [ ] `SearchDatabase` catalog: country, language, Google location code, device — one list used by every module.
- [ ] `CtrCurve` (position → expected CTR, per device, with SERP-feature adjustment) — reused by rank tracking, traffic
      estimates, share of voice, keyword gap "opportunity". Extends existing `searchClicks.ts`.
- [ ] `Competitor` set per client (exists in Competitors) becomes the single source for gaps, SoV, market share, ads.

### F7 — Observability

- [ ] Extend existing enterprise logging: job id, queue, provider, units, latency, outcome on every line.
- [ ] Error tracking (Sentry) for app + workers ⚠ D7.
- [ ] Uptime/status page for public trust (ties to M11).
- [ ] Cost dashboard (internal): provider spend per day/workspace vs revenue.

---

## 3. M1 — Backlink index

**Goal:** see every link pointing to any domain, its quality, and how it changes — Ahrefs' signature feature.

### 3.1 Strategy (honest)

A true web-scale index (Ahrefs crawls billions of pages/day) costs tens of millions per year. We build it in **three layers**:

| Layer                 | Source                                                                                                         | Role                                                                       | When      |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------- |
| L1 Licensed           | Semrush Backlinks API (primary) / DataForSEO Backlinks (fallback) ⚠ D1                                         | Breadth for any domain                                                     | Phase 1   |
| L2 First-party        | Google Search Console "Links" + our own crawls of client sites                                                 | Truth for clients' own sites                                               | Phase 1   |
| L3 Seofied link graph | Common Crawl WAT files + host-level web graph (free) + our **verification crawler** that re-checks known links | Our own authority metric, lost/live verification, independence from vendor | Phase 2–3 |

The **verification crawler** is what makes it "ours": every backlink we know for a tracked domain (client or competitor)
is re-fetched on a schedule, so "live / lost / nofollow changed / anchor changed" is measured by us, with timestamps.

### 3.2 Parity checklist

- [ ] Overview: referring domains, backlinks, authority score, dofollow %, new/lost (7/30/90 d), history chart
- [ ] Backlinks table: source URL, title, source authority, anchor, target URL, rel (follow/nofollow/ugc/sponsored),
      type (text/image/redirect/canonical/frame), first seen, last seen, lost date, language, platform (blog/forum/news/CMS)
- [ ] One-link-per-domain toggle, group similar links
- [ ] Referring domains table: authority, links count, first seen, dofollow, country, traffic of referring domain
- [ ] Anchors report (text, ref domains, dofollow %) with branded / exact / partial / generic / URL classification
- [ ] New & lost links feed with reasons (removed, 404, redirected, noindexed, nofollow added, page dropped)
- [ ] Broken backlinks (links to our 4xx/5xx pages) → "redirect this URL" task
- [ ] Best pages by links (top linked target pages)
- [ ] Outgoing links & outgoing broken links (link reclamation for the client's own site)
- [ ] Referring IPs / subnets
- [ ] TLD & country distribution
- [ ] Link velocity chart
- [ ] Filters on every column, saved filters, CSV export
- [ ] Toxic/spam score + disavow file (we have disavow — wire to this)
- [ ] Alerts: new/lost links, lost high-authority link

### 3.3 Premium extras

- [ ] **Verified live status** with our own last-checked timestamp (Semrush/Ahrefs show crawl date, not re-verification on demand).
- [ ] **Link value score** = authority × relevance (AI topic match of linking page vs target) × traffic of linking page.
- [ ] One click: lost link → outreach card (Links board exists) with AI-drafted recovery email.
- [ ] Agency view: links won by our outreach campaigns attributed automatically (match outreach board targets to new links).

### 3.4 Data model (new)

```
domains            (id, host, registrable, first_seen)                       -- shared, not client-scoped
domain_metrics     (domain_id, date, authority, ref_domains, backlinks, source)  -- partitioned by month
backlinks          (id, target_domain_id, source_url, source_domain_id, target_url, anchor, rel[], link_type,
                    first_seen, last_seen, lost_at, lost_reason, source_authority, verified_at, provider)
anchors_daily      (target_domain_id, anchor_hash, anchor, ref_domains, links, date)
tracked_link_domains (client_id, domain_id, role: client|competitor, check_frequency)  -- RLS by client
```

- Public-web tables (`domains`, `backlinks`) are **shared and read-only** to users via views filtered through
  `tracked_link_domains` (RLS on the view's base join) so tenants only see domains they track or looked up.

### 3.5 Backend

- [ ] `BacklinkSyncJob` (daily per tracked domain): fetch delta (new/lost since last sync) from provider, upsert.
- [ ] `LinkVerificationJob`: re-fetch source pages (HEAD+GET, follow ≤ 5 redirects, parse with cheerio), record status.
      Politeness via F2 limiter; respects robots.txt; user agent `SeofiedBot/1.0 (+https://…/bot)` with a bot info page.
- [ ] `CommonCrawlIngest` (Phase 3): monthly, stream WAT files for tracked target domains only (filter, not full index).
- [ ] `AuthorityScore` (Phase 3): domain-level PageRank/harmonic centrality from Common Crawl host graph, blended with
      provider score until calibrated; publish method in help docs.
- [ ] `SpamScore`: heuristics (link farms, PBN footprints, sitewide footer, foreign-language mismatch, spam TLDs) + AI review.

### 3.6 UI

- New screen **Backlinks** (replaces/extends Links tab "Profile"): Overview · Backlinks · Referring domains · Anchors ·
  New & lost · Broken · Outgoing · Best pages. Domain picker (client / competitors / any domain → M2 quota).

### 3.7 Edge cases

Redirect chains, canonicalized source pages, JS-injected links (only seen with render — M6), `rel` combos, links in
`<noscript>`, IDN domains, http vs https duplicates, huge sitewide links (collapse), provider disagreeing with our check
(ours wins, show both dates).

### 3.8 Acceptance

- Client domain with ≥ 1 k ref domains loads overview < 1.5 s from cache; table pages of 100 rows < 400 ms.
- Lost link detected by our verifier within 7 days (daily for top-authority links).
- Numbers match provider within ±2 % on the same day for L1 data.

### 3.9 Phases

P1 licensed + GSC + UI (L) · P2 verification crawler + alerts + outreach hooks (M) · P3 Common Crawl + own authority (XL).

---

## 4. M2 — Domain overview (any domain)

**Goal:** type any domain/URL → instant picture of its SEO and paid footprint.

### Parity checklist

- [ ] Search box with mode: root domain / subdomain / subfolder / exact URL; database (country) picker; device
- [ ] Headline metrics: authority, organic keywords, est. organic traffic, traffic value ($), paid keywords, paid traffic,
      ref domains, backlinks, AI visibility (from our AI answers module)
- [ ] Trend charts (up to 2 yrs+ history; provider history endpoints), with Google update markers
- [ ] Position distribution (1–3, 4–10, 11–20, 21–50, 51–100) + SERP features owned
- [ ] Top organic keywords (position, volume, KD, intent, URL, traffic share)
- [ ] Top pages by traffic
- [ ] Main organic competitors (keyword overlap)
- [ ] Country distribution of traffic
- [ ] Branded vs non-branded traffic split
- [ ] Intent distribution (informational/navigational/commercial/transactional)
- [ ] Backlink summary (from M1), anchors cloud, top referring domains
- [ ] Paid summary (from M8): ad copies sample, paid competitors
- [ ] Compare up to 5 domains side-by-side
- [ ] Export PDF (M10) / CSV; add to report

### Premium extras

- [ ] **"Turn into a client/competitor"** one click: creates client project or adds to competitor set.
- [ ] **AI summary**: "What this domain does well, where it's weak, three opportunities for <client>".
- [ ] When the domain is a connected client, overlay **real GA4/GSC numbers vs estimates** (calibration badge).
- [ ] Recently viewed + saved lookups per workspace.

### Data & cost

- Semrush: domain_ranks, domain_rank_history, domain_organic, domain_organic_organic (competitors), backlinks_overview.
  ⚠ Each lookup costs units; **cache 7 days shared across tenants**; quota per plan (F4).

### Data model

`domain_lookups (workspace_id, user_id, domain_id, mode, database, at)` for history/quota; payloads in `provider_cache`.

### UI

New top-level screen **Explore** (workspace-level, not client-scoped) with search bar in the app header (⌘K integration).

### Edge cases

New domains with no data, parked domains, subdomain-heavy platforms (blogspot, shopify), redirects (show final host),
typos (suggest), IP addresses (reject), internal/intranet hosts (reject).

### Acceptance

Cold lookup < 4 s (parallel provider calls), cached < 800 ms, every block degrades independently if one endpoint fails.

Phases: P1 core metrics + top keywords + competitors (M) · P2 compare + AI summary + calibration (M).

---

## 5. M3 — Keyword gap, backlink gap, link intersect

### 5.1 Keyword gap (parity)

- [ ] Up to 5 domains (client + 4), each with mode & database; organic / paid / PLA keyword types
- [ ] Buckets: **Shared, Missing, Weak, Strong, Untapped, Unique** (Semrush definitions) + Ahrefs "Content gap" mode
      (keywords ≥ N competitors rank for and client doesn't)
- [ ] Columns: keyword, intent, each domain's position, volume, KD, CPC, competition, SERP features, results
- [ ] Venn/overlap chart, filters, saved comparisons, CSV
- [ ] Actions: add to tracked keywords (bulk), create content brief, add to topic map, send to opportunities

### 5.2 Backlink gap / link intersect (parity)

- [ ] Referring domains linking to ≥ 1…N competitors but **not** the client
- [ ] Prospects table: domain authority, which competitors it links to, # links, traffic, category, contact (if known)
- [ ] Target mode per domain; dofollow-only filter; exclude already-in-outreach domains
- [ ] Actions: bulk add to outreach board (Links), AI pitch draft, mark "not relevant" (remembered)

### 5.3 Premium extras

- [ ] **Opportunity score** = volume × CTR gain (CtrCurve) × (1 − KD) × intent weight × topical fit to client.
- [ ] **Gap → plan**: AI groups missing keywords into topic clusters and proposes pages (feeds Topic research).
- [ ] Scheduled gap snapshots: "new gaps this month" in reports.

### 5.4 Data & backend

Keyword gap from Semrush domain_organic per domain (cache), computed in our engine (not Semrush's gap endpoint) so the
logic is ours and testable. Backlink gap from M1 ref-domain sets (set operations in SQL on `backlinks` grouped by domain).
Large sets → compute in worker, store result `gap_reports (id, client_id, kind, params, status, result_path)`.

### 5.5 Acceptance

5-domain keyword gap over 100 k keywords computes < 20 s in worker, paginated results < 400 ms.
Set math verified by unit tests with fixture sets (each bucket definition has a test).

Phases: P1 keyword gap (M) · P2 backlink gap (S, after M1) · P3 AI clustering + snapshots (S).

---

## 6. M4 — Live rank tracking

**Goal:** daily, accurate positions per keyword × location × device, with share of voice. The table UI exists (batch 2);
this connects real data and completes the feature.

### 6.1 Parity checklist

- [ ] Projects per client: domain + mode, search engine (Google; Bing ⚠ later), country/region/city/ZIP, language,
      device (desktop/mobile/both)
- [ ] Daily updates (+ on-demand refresh with credit cost); weekly option for cheaper plans
- [ ] Top 100 depth; ranking URL; position history; best position; first seen
- [ ] SERP features present + owned (featured snippet, AI Overview + citation, PAA, local pack, images, video, sitelinks,
      shopping, top stories, reviews) — icons exist
- [ ] **AI Overview tracking**: present? client cited? which URL? competitors cited?
- [ ] Competitors tracked on the same keywords (up to 10–20)
- [ ] **Visibility %** and **share of voice** (see 6.3), estimated traffic
- [ ] Tags (exist), keyword groups, filters, notes/annotations, Google update markers
- [ ] Landing-page changes (URL swapped = cannibalization signal → links to existing Cannibalization tab)
- [ ] Ranking distribution & position movement charts (improved/declined/new/lost)
- [ ] Local pack / map rankings (we have grid — link)
- [ ] Historical SERP snapshot view per day ("what did page 1 look like on 3 Sep?")
- [ ] Alerts: enters/leaves top 3/10, drop ≥ N, lost feature, competitor overtakes
- [ ] Bulk import (CSV, from GSC, from keyword gap), bulk edit tags/locations
- [ ] Report widgets + scheduled reports + CSV + API

### 6.2 Premium extras

- [ ] **GSC blend**: show GSC average position next to tracked position; flag disagreements (personalization/location).
- [ ] **Why did it move?** AI explanation using SERP diff (new competitor, feature added, URL swap, update date).
- [ ] **Pixel position / above-the-fold** indicator (derive from SERP layout).
- [ ] Per-location SoV map for multi-location clients (ties to Local).

### 6.3 Formulas (put in `src/domain/rankings/visibility.ts`, unit tested)

- Estimated clicks (keyword k): `volume_k × CTR(position_k, device, features_k)`
- **Visibility %** = Σ est. clicks / Σ (volume_k × CTR(1)) × 100 — Semrush-style
- **Share of voice** (among tracked domains D) = est. clicks of domain d / Σ_{d∈D} est. clicks
- Not ranking (> 100) contributes 0. Volume = monthly provider volume for the tracked location.

### 6.4 Data & cost

- SERP API: DataForSEO standard queue ≈ $0.0006 per 10-result SERP (published list price; top-100 costs more — verify)
  ⚠ D1 (user previously said "no DataForSEO"; Semrush Position Tracking has **no public raw SERP API** for this, so a
  SERP provider is needed — Semrush API alone cannot power daily tracking of our own projects).
- Example: 500 keywords × 2 devices × 30 days = 30 k SERPs ≈ **$18–60/mo per client** depending on depth & queue.
- Volume per location from Semrush keyword data (we bought it).

### 6.5 Data model

```
rank_projects     (id, client_id, domain, mode, engine, location_code, language, device, frequency, depth)
rank_keywords     (id, project_id, tracked_keyword_id, ...)          -- links existing tracked_keywords
rank_observations (project_id, keyword_id, date, position, url, features jsonb, owned_features text[],
                   ai_overview jsonb, serp_path)                     -- partitioned monthly
rank_competitor_positions (project_id, keyword_id, date, domain_id, position, url)
rank_daily_rollups (project_id, date, visibility, est_traffic, sov jsonb, distribution jsonb)
```

### 6.6 Backend

`SerpScheduleJob` (pg_cron, per project local morning) → `serp` queue → `SerpFetchJob` (batched tasks, provider postback
or polling) → `SerpParse` (domain primitives, extract all tracked domains at once — one SERP serves client + competitors)
→ rollups → alert engine. Missed-day backfill and retry; never double-charge (idempotency on project+keyword+date).

### 6.7 Acceptance

- 10 k keywords/day processed within 2 h of schedule; ≥ 99.5 % daily completeness; missed checks shown as gaps, not zeros.
- Positions match a manual incognito check of the same location/device in ≥ 95 % of a 100-keyword audit sample.

Phases: P1 provider + daily desktop/mobile + history (L) · P2 competitors + SoV + snapshots + alerts (M) · P3 AI Overview,
"why it moved", GSC blend (M).

---

## 7. M5 — Competitor traffic & market share

### 7.1 Sources (⚠ D3)

| Option                                        | Gives                                                                                | Notes                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| A. Our organic estimate                       | Organic traffic only, from ranked keywords × volume × CTR                            | Free (uses data we buy); transparent; no direct/referral/social |
| B. Semrush **Trends API** (Traffic Analytics) | All channels, visits, bounce, pages/visit, geo, devices, audience overlap, top pages | Separate subscription from SEO API — confirm pricing            |
| C. Similarweb API                             | Same as B, often deeper for large sites                                              | Most expensive; enterprise contract                             |

**Recommendation:** ship A first (fully ours), add B as premium tier. Always label clickstream data "estimate".

### 7.2 Parity checklist

- [ ] Traffic overview per domain: visits, unique visitors, pages/visit, avg duration, bounce (B/C only)
- [ ] Channels: direct, search organic/paid, referral, social, email, display, AI assistants (B/C)
- [ ] Geo & device split
- [ ] Top pages, subdomains, subfolders
- [ ] Traffic journey (sources/destinations) (B/C)
- [ ] Audience overlap between domains (B/C)
- [ ] **Market explorer**: define a market (client + competitors or category), market share %, growth, leaders,
      game-changers, niche players quadrant
- [ ] Trends 12–36 months; benchmark vs market
- [ ] Bulk analysis (up to 200 domains, CSV)

### 7.3 Premium extras

- [ ] **Calibration**: for clients with GA4 connected we know actual traffic → show "estimate error ±x %" and apply a
      correction factor to their competitors' estimates (unique, honest).
- [ ] Market share per **topic** (from topic maps) not just whole domain.
- [ ] Monthly "market movement" AI digest in reports.

### 7.4 Data model

`traffic_estimates (domain_id, month, source, channel, visits, ...)` · `markets (id, client_id, name, domain_ids[])` ·
`market_snapshots (market_id, month, shares jsonb)`.

### 7.5 Acceptance

Estimates always show method + confidence; market share sums to 100 %; calibrated error reported for every GA4 client.

Phases: P1 organic estimate + market share from it (M) · P2 Trends API channels/geo/audience (M) · P3 calibration (S).

---

## 8. M6 — Site audit at scale

Existing: in-app crawler (cheerio), 45+ checks, CWV, history, Insights & exports tab. Hourly Vercel cron.

### 8.1 JavaScript rendering

- [ ] Move crawling to F2 workers; Playwright Chromium pool for render mode
- [ ] Per-project setting: **HTML only / render all / auto** (render when page is a known SPA shell or raw HTML has
      < N words or missing `<title>`)
- [ ] **Raw vs rendered diff** per page: title, meta, canonical, robots, links, word count, structured data, H1 —
      flag "content only after JS" and "JS changes canonical/robots" (critical issues)
- [ ] Blocked resources (robots-disallowed JS/CSS), console errors, failed requests, render time, page weight
- [ ] Rendered screenshots (opt-in, mobile & desktop) for the issue drawer
- [ ] Lab Lighthouse for sample pages via PSI API; field CWV via CrUX API (origin + URL) — free

### 8.2 Scale & crawl control

- [ ] Frontier in Postgres (URL hash, depth, priority, state) with resume after worker restart
- [ ] 100 k pages per audit on top plans (500 k enterprise), configurable concurrency & delay, crawl budget caps
- [ ] Include/exclude regex, URL parameter rules, max depth, subdomains toggle, sitemap-only mode, list mode (upload URLs)
- [ ] Custom user agent (Googlebot smartphone emulation), custom headers, **authenticated crawl** (basic auth / cookie —
      stored as sealed secret), crawl staging with robots override (only after domain ownership verification)
- [ ] Domain ownership verification (DNS TXT / HTML file / GSC link) before any aggressive or robots-override crawl
- [ ] Respect `Crawl-delay`, back off on 429/503, stop on sustained 5xx

### 8.3 Scheduling

- [ ] Daily / weekly / monthly / custom cron per project, timezone, "after deploy" webhook trigger (GitHub/Vercel/Netlify)
- [ ] Regression alerts: new critical issue, health score drop ≥ N, robots/noindex change on key pages, sitemap broken
- [ ] Compare any two crawls (extends Insights "Since last audit")

### 8.4 Log file analysis

- [ ] Ingest: upload (gz/zip, up to 5 GB via resumable upload to Storage), or connectors — Cloudflare Logpush, AWS S3,
      GCS, Azure Blob, Fastly, Akamai (pull with read-only credentials, sealed) ⚠ D4 which first
- [ ] Parsers: Apache/Nginx combined, W3C (IIS), ELB/ALB, CloudFront, Cloudflare JSON, custom regex
- [ ] **Bot verification**: Googlebot/Bingbot via reverse+forward DNS (cached), fake-bot flagging; AI crawlers
      (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc.) tracked separately — premium angle
- [ ] Reports: hits per bot per day, crawl budget by section, status codes served to bots, crawled-but-not-in-sitemap,
      in-sitemap-but-never-crawled, orphan pages (logs ∪ crawl ∪ GSC ∪ sitemap), crawl frequency vs importance,
      last-crawled date per URL, slow responses to bots, redirect waste, parameter waste
- [ ] **Privacy**: drop/hash human IPs & user agents at parse time; keep only bot lines raw; GDPR note in DPA
- [ ] Aggregate on ingest (F3) — daily rollups by URL × bot × status

### 8.5 Parity extras to add

Hreflang validation matrix, structured-data validation (schema.org types + Google rich result requirements), pagination,
AMP (legacy), image audit (size, alt, format), internal PageRank per URL, duplicate/near-duplicate content (simhash),
redirect chains/loops map, mixed content, HSTS/security headers, accessibility basics (axe subset).

### 8.6 Acceptance

100 k-page HTML crawl < 2 h; 10 k-page rendered crawl < 2 h; resume after kill loses < 1 % work; log file of 10 M lines
parsed < 15 min; bot verification precision 100 % on fixture set.

Phases: P1 workers + scale + scheduling + alerts (L) · P2 JS rendering + diff (L) · P3 logs (L) · P4 extra checks (M).

---

## 9. M7 — Brand & mention monitoring

### 9.1 Sources (⚠ D5 — cost/ToS vary a lot)

| Source                   | Access                                                     | Notes                                                |
| ------------------------ | ---------------------------------------------------------- | ---------------------------------------------------- |
| News & blogs             | GDELT (free), Google News RSS, own RSS/feed crawler        | Good baseline                                        |
| Web pages                | Common Crawl (monthly lag), our crawler on discovered URLs | Unlinked mentions                                    |
| Reddit                   | Reddit Data API                                            | Commercial use needs agreement/paid tier             |
| Hacker News              | Official Firebase API (free)                               |                                                      |
| YouTube                  | YouTube Data API (quota)                                   | Titles/descriptions/comments                         |
| X / Twitter              | X API                                                      | Expensive tiers — optional add-on                    |
| Bluesky                  | Jetstream firehose (free)                                  |                                                      |
| Reviews                  | GBP (exists), Trustpilot/G2 where APIs allow               |                                                      |
| AI assistants            | Existing AI answers module                                 | Brand mentioned in ChatGPT/Gemini/Perplexity answers |
| Aggregator (alternative) | Brand24 / Mention / Talkwalker API                         | Faster to ship, costs per query                      |

### 9.2 Parity checklist

- [ ] Monitored queries: brand, product, people, competitors; boolean (AND/OR/NOT, phrase, exclusions), language, country
- [ ] Mention feed: source, title, snippet, URL, author, published, reach estimate, **sentiment**, linked / unlinked
- [ ] Filters, tags, assign to teammate, mark handled
- [ ] Charts: volume over time, sentiment trend, top sources, share of voice vs competitors
- [ ] Alerts: real-time (spike detection), daily/weekly digest
- [ ] Export, report widgets

### 9.3 Premium extras

- [ ] **Unlinked mention → link request**: one click to outreach board with AI email (big SEO win; Ahrefs Alerts doesn't do it).
- [ ] AI de-duplication & syndication clustering (same story on 40 sites = one item).
- [ ] Crisis detection: negative-sentiment spike alert with summary.
- [ ] AI-answer mentions merged into the same share-of-voice chart (web + social + AI).

### 9.4 Data model & backend

`mention_queries (id, client_id, expression, languages, sources, active)` · `mentions (id, query_id, source, url, url_hash,
title, snippet, author, published_at, sentiment, reach, has_link, cluster_id, status)` partitioned monthly.
`MentionPollJob` per source with cursors; `MentionEnrichJob` (fetch page → linked? → AI sentiment, batched cheaply).

### 9.5 Edge cases

Ambiguous brand names (“Apple”, “Halcyon”) → required context terms + AI relevance filter; paywalls; deleted posts;
language detection; legal takedown requests (honour removal).

Acceptance: ≤ 1 h latency for news/Reddit/HN/Bluesky; ≥ 90 % precision on relevance on a labelled sample.

Phases: P1 news/blogs/HN/Bluesky + unlinked mentions (M) · P2 Reddit/YouTube/X + sentiment/SoV (M) · P3 crisis/AI merge (S).

---

## 10. M8 — PPC research, ad history, shopping ads

Existing: Ads screen (client's own campaigns).

### 10.1 Sources

- Semrush Advertising Research API: domain paid keywords, ad copies, positions, competitors, history (purchased API).
- Semrush PLA (Product Listing Ads) research endpoints for shopping ads.
- Google Ads API (client's own account, OAuth) — Keyword Planner volumes/forecasts, own performance.
- Google Ads Transparency Center: no official API ⚠ — evaluate the BigQuery public dataset; **no scraping**.
- Meta Ad Library API: political/issue ads globally; **all ads only in the EU** (DSA) — label scope clearly.

### 10.2 Parity checklist

- [ ] Paid overview of any domain: paid keywords, est. traffic, est. spend, trend
- [ ] Paid keywords table: keyword, position, CPC, volume, URL, ad copy, traffic share
- [ ] Ad copies library (headlines, descriptions, display URL, landing page), search & filter
- [ ] **Ad history**: per keyword × month grid of which domains advertised; per domain timeline of ad copies
- [ ] Paid competitors + competitive positioning map
- [ ] Landing pages ranked by ads pointing to them
- [ ] **Shopping (PLA)**: products, prices, titles, images, positions, PLA competitors, PLA copies
- [ ] Keyword planner: CPC ranges, competition, forecasts (Google Ads API for connected accounts)
- [ ] Alerts: competitor launches new ads/new keywords, ad copy change

### 10.3 Premium extras

- [ ] **AI ad copy teardown**: angles, offers, CTAs used by competitors; generate variants for the client.
- [ ] **SEO × PPC overlap**: keywords where client ranks top 3 organically AND pays → potential savings; keywords
      competitors pay for where client ranks 4–10 → SEO priority.
- [ ] Ad creative diffing (what changed this month).

### 10.4 Data model

`paid_keywords_snapshots (domain_id, database, month, rows path)` · `ad_copies (id, domain_id, hash, title, description,
display_url, landing_url, first_seen, last_seen)` · `pla_products (domain_id, database, product_hash, title, price,
image_url, first_seen, last_seen)`.

Acceptance: ad history renders 12 months × 100 keywords grid < 1 s from cache; ad copies deduped by hash.

Phases: P1 paid overview/keywords/copies/competitors (M) · P2 ad history + PLA (M) · P3 AI teardown + overlap + alerts (S).

---

## 11. M9 — Social media tools

### 11.1 Scope (⚠ D8 which networks first)

| Capability           | Networks (official APIs)                                                                                     | Gate                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Publish & schedule   | Facebook Pages, Instagram (business), LinkedIn (pages), X, Pinterest, TikTok, YouTube, Threads, GBP (exists) | Each needs **app review** (Meta, LinkedIn Marketing, TikTok) — weeks; plan for it early |
| Owned analytics      | Same networks' insights APIs                                                                                 | Business/creator accounts only                                                          |
| Competitor tracking  | Public page metrics where API allows (limited after API restrictions)                                        | Expect gaps; label                                                                      |
| Inbox (comments/DMs) | Meta, LinkedIn (limited), X                                                                                  | Phase 3                                                                                 |

### 11.2 Parity checklist (Semrush Social)

- [ ] Connect accounts per client (OAuth, tokens sealed, refresh, revoke detection)
- [ ] Composer: multi-network post, per-network variants, media upload (image/video/carousel), link preview,
      first comment, hashtags, mentions, UTM builder, character limits per network
- [ ] Calendar (month/week/list), drag to reschedule, queue with time slots, best-time suggestions
- [ ] Approval workflow: draft → client review (share link) → approved → scheduled → published / failed
- [ ] Post analytics: reach, impressions, engagement, clicks, video views; account growth; best posts
- [ ] Competitor benchmarks (where API allows)
- [ ] Reports widgets + PDF (M10)

### 11.3 Premium extras

- [ ] **Client approval portal** (no login, token link — reuses report share link pattern) — agencies love this.
- [ ] AI captions in the client's brand voice (learned from past posts) + repurpose blog post → posts (Content module).
- [ ] Social traffic tied to GA4 conversions per post (UTM auto-tagging).

### 11.4 Data model

`social_accounts (id, client_id, network, external_id, name, token_secret_ref, scopes, status)` ·
`social_posts (id, client_id, status, scheduled_at, published_at, created_by, approved_by)` ·
`social_post_variants (post_id, account_id, body, media[], external_post_id, error)` ·
`social_metrics_daily (account_id/post_id, date, metric jsonb)`.

### 11.5 Edge cases

Token expiry (Meta 60 d), rate limits, video processing async, network rejects (aspect ratio), timezone/DST, deleted posts,
partial failure (posted to 3 of 4), duplicate-post protection.

Acceptance: scheduled post publishes within ±1 min; failures notify owner within 5 min with retry.

Phases: P1 connect + composer + calendar + publish for 2 networks (L) · P2 approvals + analytics + more networks (L) ·
P3 competitors + inbox (L). **Largest module after M1** — consider whether it's core (⚠ D8).

---

## 12. M10 — White-label PDF & scheduled email reports

Existing: Reports with widgets, funnels, share links `/r/<token>`.

### 12.1 PDF

- [ ] Print route `/r/<token>/print` rendering the same `ReportView` with print SCSS (A4/Letter, margins, page breaks
      per widget, repeated header/footer, page numbers, cover page, table of contents, appendix)
- [ ] Render with Playwright `page.pdf()` in F2 worker → Storage → signed URL (expiring)
- [ ] Charts are SVG → crisp in PDF; maps (Leaflet) rendered as static image tiles at print time
- [ ] Fonts embedded; colours print-safe (light theme always for PDF)
- [ ] Executive summary page (AI, editable before send), commentary blocks per widget (editable)
- [ ] Size target < 5 MB for 20 pages

### 12.2 White-label

- [ ] Workspace branding: logo (light/dark), brand colours (map to CSS tokens), fonts, footer text, hide "Seofied"
- [ ] Per-client override (sub-brands)
- [ ] **Custom domain** for share links (`reports.agency.com`) via Vercel domains API + TLS automatic
- [ ] **Custom email sender domain** (Resend domain verification: SPF, DKIM, DMARC guidance in UI)
- [ ] Client portal (read-only login for clients, branded) ⚠ D9

### 12.3 Scheduled email

- [ ] Schedules: weekly/monthly/quarterly/custom, timezone, date range rule ("last full month vs previous")
- [ ] Recipients (internal + client), CC, reply-to; **approval step** (optional: owner previews and approves before send)
- [ ] Email body: branded HTML summary with 3–5 KPIs + link to live report + optional PDF attachment
- [ ] Delivery log: sent, delivered, opened (optional), bounced; retry; unsubscribe link per recipient (legal)
- [ ] Data-freshness guard: delay send until syncs completed (or send with "data as of" note)
- [ ] Template library (SEO monthly, local, rankings, executive) + duplicate report

### 12.4 Security

PDF links expire (7 d default), share tokens revocable (exists), PDF never includes data outside the report's client,
email addresses validated & rate-limited, no PII in URLs.

Acceptance: 20-page PDF renders < 30 s; scheduled email sent within 10 min of slot; DMARC-aligned custom sender passes.

Phases: P1 PDF + branding (M) · P2 schedules + delivery log (M) · P3 custom domains + sender + client portal (M).

---

## 13. M11 — Enterprise: SSO, seats, compliance

### 13.1 SSO (SAML / OIDC) ⚠ D10

| Option                                  | Pros                                                                 | Cons                                                                                                                              |
| --------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Supabase Auth SAML (`supabase sso` CLI) | Same auth system, RLS unchanged                                      | Plan requirement unclear in public sources (reported Team tier) — **verify on supabase.com/pricing**; per-IdP setup by us via CLI |
| WorkOS (SSO + SCIM + admin portal)      | Self-serve IdP setup portal for customers, SCIM, audit-log streaming | Extra vendor, per-connection pricing; bridge to Supabase session needed                                                           |

- [ ] Domain verification (DNS TXT) → users with that email domain must use SSO (enforced)
- [ ] JIT provisioning with default role; IdP group → workspace role mapping
- [ ] **SCIM** user provisioning/deprovisioning (WorkOS or own SCIM endpoint)
- [ ] Session policy: max session length, idle timeout, re-auth for sensitive actions
- [ ] Break-glass owner login when IdP is down
- [ ] Tested IdPs: Okta, Microsoft Entra ID, Google Workspace, OneLogin, JumpCloud

### 13.2 Seats & billing

- [ ] **Billing** (none today): Stripe Billing — plans, seats (per-seat quantity), add-ons (extra keywords/credits),
      trials, proration, invoices, tax (Stripe Tax), dunning; webhooks → `subscriptions` table ⚠ D11
- [ ] Seat model: owner, admin, editor, viewer (exists) + **custom roles** (permission matrix) for enterprise
- [ ] Seat limits enforced at invite; pending invites count; viewers free?
- [ ] Client-level access restriction (user sees only assigned clients) — check current model, extend
- [ ] Enterprise admin console: users, last active, MFA status, SSO status, API keys, sessions (revoke)
- [ ] Audit log (exists via triggers) → search, filter, export, retention setting, SIEM streaming (webhook/S3)
- [ ] IP allowlist (enterprise), enforced MFA policy
- [ ] Data residency ⚠ later (Supabase region per workspace = separate project; very costly) — TBD

### 13.3 Compliance programme

| Item                       | Action                                                                                                       | Target                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| SOC 2 Type I → Type II     | Compliance automation (Vanta / Drata / Secureframe) + auditor                                                | Type I in ~3 mo, Type II after 3–6 mo observation |
| ISO 27001                  | After SOC 2                                                                                                  | Year 2                                            |
| GDPR                       | DPA template, sub-processor list page, RoPA, DSAR flow (export/delete account), cookie consent               | Before EU sales                                   |
| CCPA                       | Privacy policy updates, do-not-sell                                                                          | With GDPR                                         |
| Pen test                   | Annual third-party + after major releases                                                                    | Before SOC 2 Type I                               |
| Bug bounty                 | Start with `security.txt` + private VDP, then HackerOne/Intigriti                                            | After pen test                                    |
| Vulnerability mgmt         | Dependabot/Renovate, `npm audit` in CI, CodeQL/Semgrep SAST, secret scanning, container scanning for workers | Immediately (cheap)                               |
| Supabase advisors          | Run security + performance advisors in CI weekly                                                             | Immediately                                       |
| Backups & DR               | PITR enabled, quarterly restore drill, RPO ≤ 15 min, RTO ≤ 4 h documented                                    | With SOC 2                                        |
| Policies                   | Security, access control, incident response, change management, vendor management, BCP                       | With SOC 2                                        |
| Trust center               | Public page: certifications, sub-processors, status, security FAQ, DPA request                               | With SOC 2                                        |
| Status page                | Public uptime + incident history                                                                             | With F7                                           |
| Leaked password protection | Enable in Supabase Auth (pending, user action)                                                               | Now                                               |

### 13.4 Acceptance

SSO login with Okta & Entra in staging; SCIM deprovision revokes sessions < 5 min; seat limit blocks invite; audit export
CSV/JSON; SOC 2 Type I report issued.

Phases: P1 billing + seats + vuln mgmt + leaked-password (L) · P2 SSO + SCIM + admin console (L) · P3 SOC 2 programme
(XL, mostly process/time, not code).

---

## 14. M12 — Automated tests & quality gates

Today: **0 test files** across ~595 source files. Strong static checks (tsc strict, eslint, prettier).

### 14.1 Stack

| Layer          | Tool                                                     | Scope                                                                                                                                               |
| -------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit           | **Vitest**                                               | `src/domain/**`, `src/lib/**`, pure functions (cannibalization, crawlInsights, trackedKeywordRows, funnels, visibility, CtrCurve, DashboardLayout…) |
| Component      | Vitest + React Testing Library + jsdom                   | UI kit (`src/components/ui`), key feature components                                                                                                |
| Server/API     | Vitest + MSW (mock providers)                            | `ApiRoute` handlers, repositories, provider adapters, jobs                                                                                          |
| Database / RLS | **pgTAP** via `supabase test db` on local Supabase       | Every table: member can read, non-member can't, viewer can't write, definer RPC gates                                                               |
| Contract       | Recorded fixtures (per provider endpoint) + zod parse    | Detect provider format changes                                                                                                                      |
| E2E            | **Playwright** against `supabase start` + seed           | Sign-in, onboarding, each screen's happy path, sharing, reports                                                                                     |
| Visual         | Playwright screenshots **light + dark**, phone + desktop | Every screen; replaces manual browser checks (saves time and tokens)                                                                                |
| Accessibility  | `@axe-core/playwright`                                   | Every screen, fail on serious/critical                                                                                                              |
| Performance    | Lighthouse CI on key screens                             | Budgets from §1                                                                                                                                     |
| Load           | k6 on API + workers                                      | Before enterprise launch                                                                                                                            |

### 14.2 Coverage targets (ratchet — CI fails if coverage drops)

| Area                    | Target                                                                           |
| ----------------------- | -------------------------------------------------------------------------------- |
| `src/domain`            | 90 % lines / 85 % branches                                                       |
| `src/lib`, `src/server` | 80 %                                                                             |
| Components              | 60 %                                                                             |
| RLS                     | 100 % of tables & RPCs have policy tests                                         |
| E2E                     | 100 % of screens have a smoke test; every module's acceptance criteria automated |

### 14.3 CI (GitHub Actions)

`lint → typecheck → unit (+coverage) → build → supabase start → db tests → e2e + visual + axe → advisors` on every push
to `rebuild`/`main`; nightly full visual + contract tests; required checks before pushing to `main`.

### 14.4 Backfill order (existing code)

1. Domain pure functions (cheapest, highest value) — ~150 tests
2. RLS policies for all existing tables
3. Repositories + API routes (`/api/v1`, jobs, integrations)
4. E2E smoke per screen + visual baselines (light/dark)
5. Component tests for UI kit

### 14.5 Rules going forward

- Every new domain function ships with tests; every new table ships with pgTAP tests; every bug fix ships with a
  regression test.
- Test data: factories (reuse `scripts/seed` builders), never real customer data, never the owner's email.

Phases: P1 tooling + CI + domain unit backfill (M) · P2 RLS + API tests (M) · P3 E2E + visual + axe (M) · ongoing.

---

## 15. Roadmap, dependencies, sizing & monthly cost

### 15.1 Dependency graph

```
M12 tests ─────────────────────────────── (start first, runs alongside everything)
F1 providers ─┬─> M2 overview ──> M3 gaps
              ├─> M4 rank tracking ──> M5 traffic/market share
              ├─> M1 backlinks ──> M3 backlink gap
              ├─> M8 PPC
              └─> M7 mentions
F2 workers ───┬─> M6 site audit scale / JS / logs
              ├─> M4, M1 verifier, M7, M9
              └─> M10 PDF
F5 email ─────> M10 schedules, alerts everywhere
M11 billing ──> F4 plan limits enforcement (soft limits until then)
```

### 15.2 Proposed order

| Wave | Contents                                                                                                     | Size | Why first                               |
| ---- | ------------------------------------------------------------------------------------------------------------ | ---- | --------------------------------------- |
| 0    | M12-P1 (test tooling + CI + domain backfill), M11 quick wins (vuln scanning, leaked-password), F6 primitives | M    | Safety net before big changes           |
| 1    | F1 providers + F4 limits (soft), F2 workers, F5 email                                                        | L    | Unblocks everything                     |
| 2    | M4 rank tracking P1–P2                                                                                       | L    | UI already built; highest daily value   |
| 3    | M2 overview + M3 keyword gap                                                                                 | M    | Uses purchased keyword data immediately |
| 4    | M1 backlinks P1–P2 + M3 backlink gap                                                                         | L    | Biggest gap vs Ahrefs                   |
| 5    | M10 PDF + schedules + white-label                                                                            | M    | Agencies need it to sell                |
| 6    | M6 scale + JS rendering + scheduling                                                                         | L    |                                         |
| 7    | M5 traffic/market share                                                                                      | M    | Depends on M4/M2 data                   |
| 8    | M8 PPC                                                                                                       | M    |                                         |
| 9    | M11 billing + seats + SSO                                                                                    | L    | Needed for enterprise sales             |
| 10   | M7 mentions                                                                                                  | M    |                                         |
| 11   | M6 logs, M1-P3 own authority                                                                                 | L–XL |                                         |
| 12   | M9 social                                                                                                    | XL   | Largest; confirm it's core              |
| ∞    | M11 SOC 2 (process runs in parallel from wave 5)                                                             | —    | Calendar-bound                          |

Sizes: S ≈ 1–2 sessions, M ≈ 3–5, L ≈ 6–10, XL ≈ 10+ (Claude sessions, one module per session — see token guidance).

### 15.3 Monthly running cost (rough, list prices, verify before committing)

| Item                                         | Estimate                                              | Notes                                         |
| -------------------------------------------- | ----------------------------------------------------- | --------------------------------------------- |
| Semrush API (Advanced plan + API units)      | $549/mo plan + units (price not published)            | Required for keyword/domain/backlink/ads data |
| Semrush Trends API                           | Separate, quote                                       | Only for M5 option B                          |
| SERP API for rank tracking (e.g. DataForSEO) | ~$20–60 per client/mo at 500 kw × 2 devices daily     | Pay-as-you-go                                 |
| Worker hosting                               | $50–300/mo                                            | Scales with crawl/render volume               |
| Supabase                                     | Pro → Team ($599/mo reported) if SSO via Supabase     | ⚠ verify                                      |
| Email (Resend)                               | $20–90/mo                                             | Volume based                                  |
| Error tracking                               | $0–30/mo                                              |                                               |
| SOC 2 automation + audit                     | ~$10–30 k/yr                                          | Vanta/Drata + auditor + pen test              |
| Mention sources                              | $0 (GDELT/HN/Bluesky) → $100s+ (Reddit/X/aggregators) | ⚠ D5                                          |

---

## 16. TBD — everything else

Kept out of scope for now; revisit after the 12 modules.

- Keyword database explorer UI (Keyword Magic equivalent) beyond current research — partially enabled by purchased data
- Writable public API, webhooks, Zapier/Make, Looker Studio connector
- Browser extension (SERP overlay, on-page checks), mobile app
- AI visibility deepening (more assistants, prompt sets, citations share)
- Content marketplace / freelancer ordering
- Bing/Yandex/Baidu/YouTube/Amazon rank tracking
- Data residency (EU region)
- Multi-language UI (i18n)
- Everything else currently in Seofied — maintenance only

---

## 17. Open decisions

| ID  | Decision                                                                                                                                | Recommendation                                                                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| D1  | SERP & backlink fallback provider — earlier answer was "no DataForSEO"; Semrush API has no raw SERP endpoint for our own daily tracking | ✅ **Decided 2026-10-14:** DataForSEO for SERP/rank data only; Semrush for everything else |
| D2  | Worker hosting                                                                                                                          | ✅ **Decided 2026-10-14:** Google Cloud Run                                                |
| D3  | Traffic data                                                                                                                            | Our organic estimate first; Semrush Trends API later                                       |
| D4  | First log connectors                                                                                                                    | Upload + Cloudflare Logpush + S3                                                           |
| D5  | Mention sources budget                                                                                                                  | Free sources first (GDELT, HN, Bluesky, RSS) + Reddit; X later                             |
| D6  | Email provider                                                                                                                          | Resend                                                                                     |
| D7  | Error tracking                                                                                                                          | Sentry                                                                                     |
| D8  | Is social media core? Which networks first?                                                                                             | ✅ **Decided 2026-10-14:** core, built last; LinkedIn + Facebook/Instagram first           |
| D9  | Client portal with logins                                                                                                               | Yes, viewer seats free for client users                                                    |
| D10 | SSO vendor                                                                                                                              | ✅ **Decided 2026-10-14:** WorkOS (SSO + SCIM + admin portal)                              |
| D11 | Billing                                                                                                                                 | Stripe Billing                                                                             |

---

## 18. Risks

| Risk                                                         | Impact | Mitigation                                                                                   |
| ------------------------------------------------------------ | ------ | -------------------------------------------------------------------------------------------- |
| Provider cost overrun                                        | High   | F1 shared cache, quotas before calls, cost dashboard, alerts                                 |
| Provider ToS forbids resale/display to our customers         | High   | Confirm redistribution rights in Semrush/DataForSEO contracts **before** building UI on them |
| Provider lock-in                                             | Medium | Ports & adapters (F1); store normalized data                                                 |
| Crawling third-party sites (backlink verification, mentions) | Medium | Polite bot, robots.txt, bot info page, opt-out, rate limits                                  |
| Social API app reviews delay                                 | Medium | Submit Meta/LinkedIn/TikTok reviews early in wave 1                                          |
| Data volume in Postgres                                      | Medium | Partitioning, rollups, retention (F3)                                                        |
| Scope too big for one batch                                  | High   | One module per session, tests + visual snapshots gate every merge                            |
| Security regression with new tables                          | High   | pgTAP RLS tests mandatory (M12), advisors in CI                                              |

---

_Sources consulted for pricing/availability (third-party, verify before contracts):_
[Semrush API pricing review](https://ryandoser.com/semrush-api-pricing/) ·
[Supabase pricing](https://supabase.com/pricing.md) ·
[Supabase CLI sso](https://supabase.com/docs/reference/cli/supabase-sso) ·
[DataForSEO SERP API pricing](https://costbench.com/software/ai-search-apis/dataforseo-serp-api/) ·
[SEO data APIs overview](https://diyai.io/ai-tools/seo/seo-data-apis/)
