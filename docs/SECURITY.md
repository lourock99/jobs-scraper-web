# Security Principles: jobs-scraper-web

## Public Fork Hygiene

- This repository is a **public fork**. Never commit `.env.local`, Supabase credentials, personal resumes, exported PDFs, application notes, or references to private repositories/hosts.

## Localhost-Only & No-Auth Boundary

- `utils/supabase/server.ts` intentionally uses `SUPABASE_SERVICE_ROLE_KEY` for server-side database access without Row Level Security (RLS) or user authentication.
- **Do not deploy this app to a public URL** without first implementing authentication, authorization, and proper RLS policies (switching user-facing access off the service role key).
- Run on localhost only for personal use.

## Secret & Server Boundaries

- **Never expose the service role key:** Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side. Never add a `NEXT_PUBLIC_` prefix (Next.js inlines `NEXT_PUBLIC_*` variables into client bundles).
- **Thin validated API routes:** Validate request inputs in API routes before calling helpers in `src/lib/supabase/queries.ts`.
- **Server-only PDF generation:** Keep `pdfkit` declared in `serverExternalPackages` and execute PDF generation strictly inside server API routes, never in Client Components.

## Untrusted Scraped Content

- Job descriptions and external links originate from scraped third-party sites. Render Markdown safely via `react-markdown` without enabling raw HTML passthrough, validate external link schemes (`http:`/`https:` only), and avoid DOM XSS sinks.
