# jobs-scraper-web

Next.js 16 / React 19 / TypeScript / Tailwind v4 frontend for viewing and managing AI-scored job applications and tailored resumes. Pairs with the `job-scraper` Python backend (which owns the Supabase schema).

## Commands

```bash
npm run lint     # primary automated gate (no test suite configured)
npm run build    # verify production Next.js build
npm run dev      # local development server
```

## Reference Docs

- Principles: `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md`

## Non-Obvious Invariants

- **Query & route boundaries:** Put all Supabase queries in `src/lib/supabase/queries.ts`. Keep API routes thin (validate input -> call query helper -> return `NextResponse.json`). Never run schema migrations from this repo.
- **Types & component naming:** Keep domain types and canonical enums (`JobStatus`, `LegitimacyTier`) exclusively in `src/types.ts`. Suffix Client Components with `Client.tsx` (no suffix for Server Components).
- **PDF & bundler config:** Preserve `next.config.ts` `canvas` aliases (`false` for webpack, `empty-module.js` for Turbopack) and `pdfkit` in `serverExternalPackages`. Keep PDF generation strictly in API routes, never Client Components.
- **Localhost / no-auth boundary:** `utils/supabase/server.ts` intentionally uses `SUPABASE_SERVICE_ROLE_KEY` with no user auth layer. Never prefix it with `NEXT_PUBLIC_` and never deploy publicly without adding auth + RLS first.
