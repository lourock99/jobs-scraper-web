# jobs-scraper-web

Next.js frontend for tracking and managing AI-scored job applications. Pairs with the external [job-scraper](https://github.com/anandanair/job-scraper) Python backend that scrapes, scores, and generates resumes.

No test suite is configured. Lint is the only automated quality gate.

## Environment Variables

Required in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

The server client (`utils/supabase/server.ts`) uses the service role key — this is intentional for server-side DB access without RLS. It is deliberately NOT prefixed `NEXT_PUBLIC_` (that prefix inlines the value into the client bundle); never add the prefix back.

## Project-Specific Conventions

- All Supabase queries go in `src/lib/supabase/queries.ts`. API routes call these helpers; they do not inline queries.
- API routes are thin: validate input, call a query helper, return `NextResponse.json(...)`.
- Domain types live exclusively in `src/types.ts`. Do not define types inline in components.
- `JobStatus` and `LegitimacyTier` are the canonical job state enums — reference them from `types.ts`.
- Client components are suffixed `Client.tsx` (e.g., `JobDetailsClient.tsx`, `ResumeEditClient.tsx`). Server components have no suffix.

## Known Gotchas

- **canvas alias**: `next.config.ts` aliases `canvas` to `false` (webpack) and `empty-module.js` (Turbopack) to prevent react-pdf from crashing server-side. Do not remove these.
- **pdfkit is a server external package**: declared in `next.config.ts` as `serverExternalPackages`. PDF generation must stay in API routes, never in Client Components.
- **No auth layer**: the app uses the Supabase service role key for all DB access — there is no user authentication. All pages are publicly accessible on localhost.
- **Backend dependency**: the Supabase schema is owned by the job-scraper Python backend. Never run schema migrations from this repo.
