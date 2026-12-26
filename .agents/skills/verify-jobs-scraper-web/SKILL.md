---
name: verify-jobs-scraper-web
description: "Drive and verify jobs-scraper-web (Next.js dashboard on 127.0.0.1:3106) against a local mock Supabase PostgREST server. Use before shipping UI, query, or API route changes."
disable-model-invocation: true
---

# Verify jobs-scraper-web

Runs the real Next.js frontend in headless Chromium against a loopback mock Supabase server so real Supabase tables and `SUPABASE_SERVICE_ROLE_KEY` secrets are never touched.

## Launch

Start the mock Supabase server and Next.js frontend on isolated loopback ports:

```bash
node scripts/verify-jobs-scraper-web.mjs mock-supabase --port 54329 > /tmp/jsw-mock.log 2>&1 &
export MOCK_PID=$!

NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329 \
NEXT_PUBLIC_SUPABASE_ANON_KEY=verify-anon-key \
SUPABASE_SERVICE_ROLE_KEY=verify-service-key \
npx next dev -H 127.0.0.1 -p 3106 > /tmp/jsw-next.log 2>&1 &
export NEXT_PID=$!
```

Ready means `node scripts/verify-jobs-scraper-web.mjs doctor --url http://127.0.0.1:3106 --mock-url http://127.0.0.1:54329` exits `0`.

## Doctor

Read-only check verifying the mock server plus `/`, `/jobs/new`, `/jobs/top-matches`, and `/profile`:

```bash
node scripts/verify-jobs-scraper-web.mjs doctor \
  --url http://127.0.0.1:3106 \
  --mock-url http://127.0.0.1:54329
```

## Drive

Run Playwright journeys and the PDF route boundary check:

```bash
node scripts/verify-jobs-scraper-web.mjs run /tmp/jsw-journey.json \
  --url http://127.0.0.1:3106 \
  --evidence-dir /tmp/verify-evidence/jobs-scraper-web
node scripts/verify-jobs-scraper-web.mjs verify-pdf-route \
  --url http://127.0.0.1:3106 \
  --out /tmp/verify-evidence/jobs-scraper-web/pdf-route.json
```

See `./features/README.md` for per-feature journeys.

## Evidence

Save proof artifacts under `/tmp/verify-evidence/jobs-scraper-web/`:
- `.aria.txt` snapshots, `.png` screenshots, `pdf-route.json`, and `transcript.json`.

## Cleanup

Stop only the exact PIDs you started and remove scratch logs/journeys. Keep `/tmp/verify-evidence/jobs-scraper-web/` intact:

```bash
kill "${NEXT_PID}" "${MOCK_PID}" 2>/dev/null || true
rm -f /tmp/jsw-mock.log /tmp/jsw-next.log /tmp/jsw-journey.json
ls -la /tmp/verify-evidence/jobs-scraper-web
```

## Helpers

- `scripts/verify-jobs-scraper-web.mjs` (executable): `mock-supabase`, `doctor`, `verify-pdf-route`, `run`.
- `scripts/test-verify-jobs-scraper-web.mjs`: unit tests (`node --test scripts/test-verify-jobs-scraper-web.mjs`).

## Feature Map

See [features/README.md](./features/README.md) for the maintained user-facing feature journeys.
