# jobs-scraper-web

Companion Next.js frontend to the `job-scraper` Python backend (which owns the Supabase schema; never run schema migrations from this repo).

- Principles and feature map: `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md`, `docs/FEATURE-MAP.md`.

## Non-Obvious Invariants
- **Queries & types:** Put all Supabase queries in `src/lib/supabase/queries.ts` and canonical enums/types (`JobStatus`, `LegitimacyTier`) in `src/types.ts`. Suffix Client Components with `Client.tsx`.
- **PDF bundler config:** Keep `next.config.ts` `canvas` aliases (`false` for webpack, `empty-module.js` for Turbopack) and `pdfkit` in `serverExternalPackages`. Run PDF generation strictly in API routes, never Client Components.
- **Localhost / no-auth boundary:** `utils/supabase/server.ts` uses `SUPABASE_SERVICE_ROLE_KEY` with no user auth or RLS layer. Never prefix it with `NEXT_PUBLIC_` and never deploy publicly without adding auth + RLS first.
