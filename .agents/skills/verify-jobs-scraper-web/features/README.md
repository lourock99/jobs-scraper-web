# jobs-scraper-web verification map

Maintained source for verifying jobs-scraper-web routes and API handlers against a local mock Supabase server.

## Baseline preconditions

- Mock Supabase running on `http://127.0.0.1:54329` via `node scripts/verify-jobs-scraper-web.mjs mock-supabase --port 54329`.
- Next.js running on `http://127.0.0.1:3106` pointed at the mock URL.
- `doctor` exits `0`.

## Driving conventions

- Drive through `node scripts/verify-jobs-scraper-web.mjs run <journey.json>`.
- Keep proof artifacts under `/tmp/verify-evidence/jobs-scraper-web/`.

## Feature entry contract

Each feature file starts with an H1 title and summary paragraph, followed by four H2 sections: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify-jobs-scraper-web.mjs` (starting with `Preconditions:`), and `Gotchas`.

## Features

- [Dashboard overview](./dashboard-overview.md) covers `/` counts and provider cards.
- [Jobs lists and detail](./jobs-lists-and-detail.md) covers `/jobs/new`, `/jobs/top-matches`, `/jobs/applied`, and `/jobs/[job_id]`.
- [Profile and resumes](./profile-and-resumes.md) covers `/profile` and customized resume routes.
- [PDF generation API](./pdf-generation-api.md) covers server-side `pdfkit` execution at `/api/generate-resume`.
