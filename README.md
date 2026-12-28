# QuickQuote

A lightweight estimate calculator for freelancers and small businesses. Enter a title,
a client, and line items — subtotal, VAT, cost, profit, margin, and total are calculated
as you type.

The goal of this repository is a **small but sound foundation** that can grow into a real
service: a React frontend, a thin Node API, and a Neon Postgres database, deployed as one
Railway service.

## Stack

| Layer     | Choice                                                        |
| --------- | ------------------------------------------------------------- |
| Frontend  | React 19 · TypeScript · Vite · plain CSS (tokens + CSS Modules) |
| Backend   | Node.js · TypeScript (ESM) · Express 5                          |
| Database  | Neon PostgreSQL via `pg` (node-postgres)                        |
| Migrations| Plain `.sql` files + a small runner (no ORM)                    |
| Deployment| Railway — a single service serving both API and frontend        |

No state-management library, no UI kit, no ORM.

## Architecture

```
Browser ──► Express API (/api/*) ──► Neon PostgreSQL
   ▲              │
   └──────────────┘  the same service also serves the built React app
```

The browser never talks to Postgres. `DATABASE_URL` exists only on the server; the
frontend only ever calls `/api/*` through [src/api/client.ts](src/api/client.ts).

**Why one service instead of two?**

| | Single service (chosen) | Separate web + API services |
| --- | --- | --- |
| CORS | none — same origin | must be configured and kept in sync |
| Env vars | one set | two sets, two deploys |
| Cost / ops | one deploy, one log stream | double everything |
| Scaling | frontend and API scale together | independent scaling |

At QuickQuote's size the single service wins on every axis that matters. The code is
already prepared for a split: set `CORS_ORIGIN` on the API and `VITE_API_BASE_URL` on the
frontend, and nothing else changes.

## Structure

```
design/                     Mockup (mockup.png) + design notes the UI was built from
db/migrations/              Versioned .sql files — the schema's source of truth
server/
  index.ts                  Entry point (listen, graceful shutdown)
  app.ts                    Express app: CORS, JSON limit, routes, static + SPA fallback
  config.ts                 Every environment variable is read here, and only here
  db/pool.ts                pg.Pool, parameterized query(), cached health probe
  db/migrate.ts             Migration runner (up / status)
  routes/health.ts          /api/health, /api/health/db
  lib/errors.ts             HttpError, 404 and error handlers
src/
  App.tsx                   Screen switching, estimate state, save/load/new/reset
  types.ts                  Estimate, LineItem, SavedEstimate, AppSettings, totals
  api/                      client.ts (fetch wrapper) + health.ts — the only path to the API
  lib/
    calculations.ts         Pure totals — the single source of truth for every number
    format.ts               Currency (USD/KRW), percent, date formatting
    estimateStorage.ts      sessionStorage: estimate history
    settingsStorage.ts      localStorage: user defaults
  data/sampleEstimate.ts    Placeholder draft + createEmptyEstimate(settings)
  components/               Sidebar, Header, SummaryCards, EstimateDetails, LineItems,
                            LineItemRow, FinalSummary, EstimateHistory, SettingsPanel, Icons
  styles/
    tokens.css              Design tokens (color, spacing, radius, type, elevation)
    global.css              Reset + shared primitives (.card, .input, .button, ...)
```

Conventions worth keeping:

- Components style themselves with tokens from `tokens.css` and the primitives in
  `global.css`; a component's own `.module.css` holds only its layout.
- Money is never computed inside a component — `lib/calculations.ts` owns it.
- Browser storage is reached only through `lib/estimateStorage.ts` /
  `lib/settingsStorage.ts`; the database only through `server/db/pool.ts`.

## Local setup

```bash
git clone <repo> && cd QuickQuote
npm install
cp .env.example .env      # then fill in DATABASE_URL
npm run db:migrate        # create the schema
npm run dev               # frontend :5173 + API :3000
```

`npm run dev` starts both processes. Vite proxies `/api` to the API, so the frontend
calls the same origin in development and in production.

The app also runs without a database — `/api/health` stays green and `/api/health/db`
reports `not_configured`.

| Script                     | What it does                                  |
| -------------------------- | --------------------------------------------- |
| `npm run dev`              | Frontend + API together (development)         |
| `npm run dev:web`          | Vite dev server only                          |
| `npm run dev:api`          | API with hot reload only                      |
| `npm run build`            | Production build (client + server)            |
| `npm start`                | Run the production build                      |
| `npm run db:migrate`       | Apply pending migrations                      |
| `npm run db:migrate:status`| Show applied / pending migrations             |
| `npm run typecheck`        | Type-check every project                      |
| `npm run lint`             | oxlint                                        |

## Environment variables

`.env` is git-ignored. [.env.example](.env.example) lists every variable with no values.

| Variable            | Where          | Secret | Purpose                                                        |
| ------------------- | -------------- | ------ | -------------------------------------------------------------- |
| `DATABASE_URL`      | server only    | **yes**| Neon connection string. Required in production.                  |
| `PORT`              | server only    | no     | Listen port. Railway injects it — never hard-code a port.        |
| `NODE_ENV`          | server only    | no     | Set to `production` **on Railway only** — see the warning below.  |
| `CORS_ORIGIN`       | server only    | no     | Only for a split deployment. Empty = same origin, no CORS headers.|
| `VITE_API_BASE_URL` | **browser**    | no     | Public. Empty = same origin. Never put a secret in a `VITE_*` var.|

Anything named `VITE_*` is inlined into the JavaScript bundle and is readable by anyone
who opens the site. Server secrets must never use that prefix.

> **Do not put `NODE_ENV` in `.env`.** Vite reads the same file, so
> `NODE_ENV=development` there makes `npm run build` emit a *development* React
> bundle (twice the size, dev warnings on). Locally the server already defaults to
> development; `NODE_ENV=production` belongs in Railway's variables only.

## Connecting to Neon

1. Create a project at [neon.tech](https://neon.tech) and a database named `quickquote`.
2. Neon Console → **Connect** → copy the **direct** connection string (the one *without*
   `-pooler`). This server keeps its own `pg.Pool`, which is the case where Neon
   recommends a direct connection; the pooled endpoint targets serverless functions.
3. Put it in `.env` as `DATABASE_URL`, keeping `sslmode=verify-full`.
4. Verify:

   ```bash
   npm run dev:api
   curl localhost:3000/api/health/db      # {"status":"ok",...}
   ```

Neon free-tier computes suspend when idle; the first query after a pause takes a moment.

## Migrations

Plain SQL files in [db/migrations](db/migrations), applied in filename order by
[server/db/migrate.ts](server/db/migrate.ts).

```bash
npm run db:migrate           # apply everything pending
npm run db:migrate:status    # applied / pending
```

- Each file runs inside a transaction and is recorded in `schema_migrations`.
- A checksum is stored, so editing an already-applied migration is rejected — add a new
  file instead.
- An advisory lock prevents two deploys from migrating at the same time.
- A fresh database + this repository always produces the identical schema.

To add one: create `db/migrations/0002_short_name.sql` and run `npm run db:migrate`.

## Database schema

`estimates` and `estimate_items` (see [0001_init.sql](db/migrations/0001_init.sql)).

Two deliberate decisions:

- **Money is stored as `BIGINT` in the currency's minor unit** (cents for USD, whole won
  for KRW) alongside an ISO-4217 `currency` column. Integers are exact, so JavaScript
  floating-point drift is impossible, and the model does not hard-code two decimal places.
- **Derived values are never stored.** Subtotal, VAT, cost, profit, margin, and total are
  always recomputed from `quantity`, `unit_price_minor`, and `cost_minor`, so they cannot
  drift out of sync with the rows they came from. `vat_rate` *is* stored, so a past
  estimate stays reproducible after the default rate changes.

## API

| Endpoint            | Purpose                                                            |
| ------------------- | ------------------------------------------------------------------ |
| `GET /api/health`   | Liveness. No database access — used as the Railway health check.    |
| `GET /api/health/db`| Database connectivity. Result cached for 10s; `503` when unreachable.|

Estimate CRUD (`GET/POST/PATCH/DELETE /api/estimates`) is the next step; the router,
pool, and error handling it needs are already in place.

## Production build

```bash
npm run build     # dist/client (React) + dist/server (API)
npm start         # node dist/server/index.js — serves both
```

In production the API also serves `dist/client` and falls back to `index.html` for
client-side routes.

## Deploying to Railway

Railpack detects the Node app, installs dependencies (dev dependencies included), runs
`npm run build`, and starts it with `npm start`. No Dockerfile and no config file are
needed — `railway.json`/`railway.toml` are deprecated and unavailable to new services.

1. Push the repository to GitHub.
2. Railway → **New Project** → **Deploy from GitHub repo**.
3. **Variables**: add `DATABASE_URL` (the Neon string) and `NODE_ENV=production`.
   Do **not** set `PORT` — Railway provides it.
4. **Settings → Networking**: generate a domain.
5. **Settings → Deploy → Health Check Path**: `/api/health`.
6. **Settings → Deploy → Pre-Deploy Command**: `npm run db:migrate:prod`
   (applies pending migrations before each release; the deploy fails if one fails).
7. Deploy, then check `https://<domain>/api/health` and `/api/health/db`.

If project-level configuration should live in the repository later, Railway's current
mechanism is Infrastructure as Code (`railway config init` → `.railway/railway.ts`).

## Security baseline

- Secrets are server-side only; `VITE_*` variables are treated as public.
- Every query is parameterized (`$1, $2, …`) through `server/db/pool.ts` — no string-built SQL.
- Errors return a generic message in production; the detail is logged, never sent.
- JSON bodies are capped at 100 kB.
- CORS is off unless `CORS_ORIGIN` is set, and then it allows only that origin — never `*`.
- Request logs record method, path, and status only — no bodies, query strings, or headers.
- TLS to Neon is enforced with certificate verification.

## Current scope

**Implemented** — the full UI (sidebar, header, summary cards, estimate details, line
items, final summary) with live calculation in the browser; **Estimate History backed by
`sessionStorage`** (save, list, reopen, update in place — see below); the API skeleton
with health and database-health endpoints; the schema and migration tooling; the frontend
API client layer.

**Not implemented yet** — estimate CRUD endpoints and their request validation, durable
server-side persistence, authentication, client records, PDF export, and email.
**Copy Estimate** is a stub.

### Settings (device-scoped)

Three defaults — currency (KRW/USD), default VAT on/off, and default notes — live in
`localStorage` under `quickquote_settings`
([src/lib/settingsStorage.ts](src/lib/settingsStorage.ts)). They are applied when a **new**
estimate is created and are copied onto that estimate, so changing a setting never
rewrites an estimate that is already saved. The two storages stay separate on purpose:
`localStorage` = preferences that outlive the tab, `sessionStorage` = this session's
estimate history.

### Estimate history (session-scoped)

`Save Estimate` writes the current draft to `sessionStorage` under
`quickquote_estimates` via [src/lib/estimateStorage.ts](src/lib/estimateStorage.ts) — the
only module that touches storage. The history survives a page reload and disappears when
the tab closes; nothing is sent to a server. Saving an estimate that was opened from the
history updates that entry in place (same `id` and `createdAt`, new `updatedAt`) instead
of adding a duplicate. **New Estimate** and **Reset** both clear the editor *and* its
identity, so the next save always appends a new entry — neither ever touches the stored
history. Only the input data is stored — totals are always recomputed by
`lib/calculations.ts`. This is a stopgap until the estimates API lands; the stored shape
is the same `Estimate` the API will accept.
