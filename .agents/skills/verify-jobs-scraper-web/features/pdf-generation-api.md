# PDF generation API

The server-side API route generates resume PDFs with `pdfkit` without bundling `pdfkit` or `canvas` into Client Components.

## Sub-features

- `pdf-route-boundary` validates requests and generates PDFs inside `src/app/api/generate-resume/route.ts`.

## How to get to it (user POV)

- Click resume download/generate actions in the UI, or `POST /api/generate-resume`.

## Driving it with verify-jobs-scraper-web.mjs

Preconditions:

- Mock Supabase and Next.js running on `http://127.0.0.1:3106`.
- `doctor` exits `0`.

- **Verify route boundary.** Run `node scripts/verify-jobs-scraper-web.mjs verify-pdf-route --url http://127.0.0.1:3106 --out /tmp/verify-evidence/jobs-scraper-web/pdf-route.json` and confirm no 500 server crash on invalid/empty input.

## Gotchas

- Preserve `next.config.ts` `canvas` aliases and `pdfkit` in `serverExternalPackages`.
