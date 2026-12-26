# Jobs lists and detail

Job tracking pages list new, top-scored, and applied roles and open single-job detail and evaluation report views.

## Sub-features

- `jobs-lists` serves `/jobs/new`, `/jobs/top-matches`, and `/jobs/applied`.
- `job-detail-report` serves `/jobs/[job_id]` and `/jobs/[job_id]/report`.

## How to get to it (user POV)

- Click navigation links from `/` to `/jobs/new`, `/jobs/top-matches`, or `/jobs/applied`.

## Driving it with verify-jobs-scraper-web.mjs

Preconditions:

- Mock Supabase and Next.js running on `http://127.0.0.1:3106`.
- `doctor` exits `0`.

- **Visit lists.** `goto` `/jobs/new`, capture `02-jobs-new`; `goto` `/jobs/top-matches`, capture `03-top-matches`; `goto` `/jobs/applied`, capture `04-applied`.

## Gotchas

- Canonical enums (`JobStatus`, `LegitimacyTier`) live in `src/types.ts`.
- Never run Supabase schema migrations from this frontend-only repo.
