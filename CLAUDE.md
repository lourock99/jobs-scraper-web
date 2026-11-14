# jobs-scraper-web

Address the user as "The Dragon". Use it naturally, not in every sentence.


Next.js frontend for tracking and managing AI-scored job applications. Pairs with the external [job-scraper](https://github.com/anandanair/job-scraper) Python backend that scrapes, scores, and generates resumes.

## Tech Stack

- Next.js ^16 (App Router), React ^19, TypeScript ^5.9
- Tailwind CSS v4 (PostCSS plugin — `@tailwindcss/postcss`, not the classic config)
- Supabase (`@supabase/ssr` ^0.9 + `@supabase/supabase-js` ^2.99)
- PDFKit (server-side PDF generation in API routes)
- react-pdf / react-markdown for client-side rendering

## Commands

```bash
npm run dev       # Dev server — http://localhost:3000
npm run build     # Production build
npm run lint      # ESLint via next lint (no separate test suite)
```

No test suite is configured. Lint is the only automated quality gate.

## Key Directory Structure

```
src/
  app/
    api/              # Route handlers (Server-side: Supabase queries, PDF gen)
    jobs/             # Job listing pages (new, applied, top-matches, [job_id]/...)
    profile/          # User profile page
    page.tsx          # Dashboard homepage with stats
    layout.tsx        # Root layout + Navbar
  components/
    jobs/             # Job list, detail, filter, sort, pagination components
    resume/           # Resume edit form + UI components
    CustomPdfViewer.tsx
    Navbar.tsx
  lib/
    supabase/
      queries.ts      # All Supabase RPC + table query functions
      storage.ts      # Supabase Storage helpers
    empty-module.js   # canvas alias shim for react-pdf webpack compat
  utils/supabase/
    server.ts         # createSupabaseServerClient (uses SERVICE_ROLE_KEY)
    client.ts         # Browser-side Supabase client
  types.ts            # All shared TypeScript types (Job, Resume, etc.)
```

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
