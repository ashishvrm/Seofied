---
name: seofied-standards
description: Engineering standards for the Seofied codebase — architecture layers, naming, OOP, SCSS, API routes, logging, Supabase migrations and the definition of done. Load before writing or changing any code in this repository.
---

# Seofied engineering standards

The owner expects premium, enterprise-grade code without being reminded. Apply every rule below
to new code **and** to any existing code you touch (refactor it into compliance).

## Architecture (where code goes)

| Layer | Path | Rules |
| --- | --- | --- |
| Routes | `src/app/**` | Thin. Pages compose feature components; API routes declare an `ApiRoute` and call a service. |
| Features | `src/features/<feature>/` | `components/` (TSX + `.module.scss`), `hooks/`, `model/` (types, pure view-model classes), `data/` (repositories). A feature never reaches into another feature's internals — share via `src/domain` or `src/components`. |
| Domain | `src/domain/**` | Typed domain models and pure business logic. No React, no Supabase. |
| Shared UI | `src/components/ui`, `src/components/charts`, `src/components/layout` | Reusable, presentational, fully typed props. |
| Server | `src/server/**` | Server-only (`import 'server-only'`). Services, AI providers, logging, HTTP infrastructure. |
| Shared lib | `src/lib/**` | Isomorphic helpers: config, formatting, logging (client), Supabase browser client. |
| Styles | `src/styles/**` | Design tokens, mixins, globals. |

## Reuse before you build

Shared primitives already exist — use them instead of writing new markup/styles:
`DataTable` (all tables), `ScreenHero` (with `visual` slot), `Card/CardRow/CardHeader`, `DialogForm` + `Modal` (`dialog`/`sheet`/`fullscreen`),
`FilterChips`, `SegmentedControl`, `StatTile(Row)`, `NoticeBanner`, `StackedBar`, `ScoreRing`, `Badge/StatusDot`, `ProgressBar`, `TextArea`,
toasts with action links (`showToast(message, { label, href })`); charts `TrendChart` (auto round axes), `DonutChart`, `RadarChart`,
`BubbleChart`, `Sparkline`. Colors for categories come from `categoryColor(index)`; position bands from `positionBandColor`.
Cross-screen links use `routes.clientScreen(clientId, screen, query)` (e.g. `{ issue: 'can' }` opens that Site health issue).
AI routes: `ClientAccessGuard` (member/editor checks), `createAiTextGenerator()` (Gemini with retry + fallback model), `parseAiJson`, `AiHtmlFragment`.

## Datasets (analytics snapshots)

Define in `src/domain/datasets/<area>Datasets.ts` (zod), convert prototype samples in `scripts/seed/datasets/<area>Samples.ts`, register in
`sampleDatasets.ts`, run `npm run db:seed`, then load into the hosted DB through the dev-only `POST /api/dev/sample-datasets { keyPrefix }`
from the signed-in browser tab. When cleaning up test rows, delete by id/`created_at`, never by label patterns.

## Clean Code + OOP

- Intention-revealing names everywhere. No abbreviations (`kw`, `st`, `tk`, `Ds`, `Wz` are banned); a reader must know what a thing is from its name.
- Small functions that do one thing; no flag arguments; no comments that restate code — comments explain *why*.
- Classes for services, repositories, view models, providers and infrastructure (single responsibility, dependencies injected through the constructor). Program against interfaces where an implementation could vary (e.g. `AiTextGenerator`).
- No duplication: extract shared UI into `src/components/ui`, shared logic into `src/domain` or `src/lib`.
- Strict TypeScript: no `any`, no `@ts-nocheck`, no non-null assertions to silence errors. Data from the network/DB is validated (zod) or mapped through typed mappers.
- No dead code, no unused exports, no commented-out code.

## Styling (SCSS)

- Every component styles itself with a co-located `Component.module.scss`. **No inline `style={{}}`** except for genuinely dynamic values (chart geometry, data-driven colors/widths) — and those are passed as CSS custom properties (`style={{ '--bar-width': … }}`) consumed by the stylesheet.
- Use tokens from `src/styles/_tokens.scss` (CSS custom properties for themeable values) and mixins from `src/styles/_mixins.scss`. Never hard-code colors, radii, shadows or font stacks.
- BEM-like, readable class names inside modules (`.header`, `.titleRow`, `.statusBadge`).
- Light and dark themes work through `[data-theme]` custom properties — never branch on theme in TS.

## API routes

- Always `new ApiRoute({ name, auth, body, rateLimit }).handle(...)` (`src/server/http/ApiRoute.ts`). It provides request ids, logging, CSRF same-origin checks, rate limiting, auth and zod validation.
- Throw `ApiError` subclasses for expected failures; never return ad-hoc error JSON. Responses use the `{ data }` / `{ error }` envelope (`src/lib/http/ApiEnvelope.ts`).
- Server code acts as the signed-in user (RLS applies). Never add a service-role key to app code.
- Secrets only in `.env.local`, read through `ServerConfig` (server) or `PublicConfig` (public values).

## Logging

- Server: `logger.child('<scope>')` from `@/server/logging`; `log.error(message, error, context)`. Records go to `logs/app-YYYY-MM-DD.log` and `logs/error-YYYY-MM-DD.log` with request id + user id. Never `console.*` in app code.
- Browser: `clientLogger` from `@/lib/logging/ClientLogger` — warnings/errors are shipped to `/api/logs` and land in the same files (`source: "browser"`).
- Don't log secrets or personal data; the redactor masks sensitive keys but don't rely on it.

## Database (Supabase project `eahrvghklwcbbuwsixok`)

1. Write the migration to `supabase/migrations/<timestamp>_<name>.sql` (idempotent where practical).
2. Apply it with the Supabase MCP `apply_migration` tool (same SQL).
3. Regenerate `src/lib/supabase/database.types.ts` from `generate_typescript_types`.
4. Run `get_advisors` (security + performance) and fix findings.

Schema rules: real types (dates, timestamps, numerics, enums via check constraints — no display strings like "2h ago"), `created_at`/`updated_at` with the shared trigger, FK indexes, RLS on every table with per-command policies using the `private.*` helpers, least-privilege grants.

## Definition of done

`npx tsc --noEmit` clean · `npx eslint` clean · `npm run build` succeeds · the feature is exercised in the browser (light and dark) and compared with the approved design · logs show no unexpected errors · committed with a clear message and pushed (straight to `main`, no PRs; never commit `.env*` secrets).
