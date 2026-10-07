# Seofied

Enterprise, project-based AI SEO platform: the Seofied v3 design from Claude Design
(`../project/Seofied v3.dc.html`) built as a Next.js app on Supabase, with Copilot answers from
Google Gemini.

## Run it

```bash
npm install
cp .env.example .env.local     # fill in the values below
npm run dev                    # http://localhost:3000
```

| Variable | Where it's used |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Auth and data (browser + server) |
| `GEMINI_API_KEY` | Copilot answers (server only) |
| `GEMINI_MODEL` | Optional, defaults to `gemini-flash-latest` |
| `NEXT_PUBLIC_DEMO_MODE=1` | Optional: run on bundled sample data with no Supabase and no saving (design reviews) |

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

- `src/components/screens/*`, `overlays/*`, `Root.tsx` — the screens, converted one-to-one from the
  prototype markup so they match the design exactly (inline styles on the design tokens in
  `src/app/globals.css`; hover/focus styles in `src/app/pseudo.css`).
- `src/components/charts/*` — interactive trend, radar and donut charts.
- `src/engine/Engine.tsx` — the app state, routing (`/[screen]`), sign-in, Copilot and saving.
- `src/engine/logic.ts`, `constants.ts` — the prototype's view logic, ported as-is.
- `src/engine/store.ts` — loads a workspace/client from Supabase and saves every change back.
- `src/app/api/copilot` — Gemini-backed Copilot, answering from the client's data (RLS applies).
- `supabase/migrations` — schema and row-level security. `scripts/seed.ts` generates
  `supabase/seed.sql` (Northwind Agency + the Halcyon Health sample project).

### Data

Things people edit are real tables: tracked keywords, tasks, alerts and alert rules, project
sharing, content pieces (including editor drafts), site issues, reviews, Business Profile
listings, posts and auto-reply rules, citation campaigns, outreach prospects, report schedules,
team, API keys, integrations and AI provider settings. Smaller settings (local grid setup, report
layouts, dashboard sections, notification preferences, security policy, white-label colour…) are
saved as JSON per client, workspace or user.

Analytics that would come from GA4, Search Console, rank tracking, crawls and AI-answer tracking
are stored per client in `client_datasets` and are currently the design's sample data. New
clients created through onboarding show the sample client's analytics until real imports exist.
Some chart series are still computed inside the ported view logic rather than read from the
database.
