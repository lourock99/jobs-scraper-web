# Dashboard overview

The dashboard summarizes job, score, and provider counts retrieved through `src/lib/supabase/queries.ts`.

## Sub-features

- `dashboard-counts` displays active, applied, top-scored, and provider totals at `/`.

## How to get to it (user POV)

- Open `/` in the browser.

## Driving it with verify-jobs-scraper-web.mjs

Preconditions:

- Mock Supabase and Next.js running on `http://127.0.0.1:3106`.
- `doctor` exits `0`.

- **Load dashboard.** `goto` `/`, capture `snapshot` and `screenshot` named `01-dashboard`.
- **Confirm zero errors.** Require `pageErrors === 0`.

## Gotchas

- Never point automated verification at a live production Supabase database.
- `utils/supabase/server.ts` uses `SUPABASE_SERVICE_ROLE_KEY` with no auth/RLS layer (localhost only).
