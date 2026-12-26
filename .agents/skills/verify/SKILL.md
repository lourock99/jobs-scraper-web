---
name: verify
description: "Verify changes to the Next.js job applications dashboard via lint, type-check, and production build. Use before shipping UI, query, or API route changes, not for docs alone."
user-invocable: true
---

Run everything from the repository root.

1. Run checks:
   - Lint: `npm run lint`
   - Type check (if `tsconfig.json` is present): `npx tsc --noEmit`
   - Production build: `npm run build`
2. Check edge cases and guardrails:
   - Empty or missing job fields and invalid status filter query parameters.
   - PDF export API route error responses (confirm `pdfkit` and `canvas` are never bundled into Client Components).
   - Keep all Supabase queries in `src/lib/supabase/queries.ts`, canonical enums in `src/types.ts`, and Client Components suffixed with `Client.tsx`.
   - Preserve `next.config.ts` `canvas` aliases (webpack and Turbopack) and `pdfkit` in `serverExternalPackages`.
   - Guardrails: never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`, never run schema migrations from this repo, and never deploy publicly without adding authentication and RLS.
3. Report exactly what you ran and what it showed, including full compiler, lint, or build errors on failure.

For scripted live verification against a local mock Supabase server, see `.agents/skills/verify-jobs-scraper-web/SKILL.md`.
