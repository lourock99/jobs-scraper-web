# Feature map

This reference lists verified pages, API routes, Supabase modules, and repository boundaries in `jobs-scraper-web` at base commit `67f2d4f`.

## Repository boundary

`jobs-scraper-web` is a web-only Next.js `16.1.6` frontend (`react` `19.2.4`, `typescript` `5.9.3`, `tailwindcss` `4.1.5`). It reads and writes an existing Supabase project populated by an external backend (`job-scraper`). This repository contains no scraper, scorer, resume parser, workflow automation, or SQL schema migrations.

## App pages

All page routes live under `src/app/`.

| Route | File | Purpose |
|---|---|---|
| `/` | `src/app/page.tsx` | Dashboard overview with job, score, and provider counts |
| `/jobs/new` | `src/app/jobs/new/page.tsx` | New and active job listings |
| `/jobs/top-matches` | `src/app/jobs/top-matches/page.tsx` | Filtered and sorted high-scoring job matches |
| `/jobs/applied` | `src/app/jobs/applied/page.tsx` | Applied, responded, interview, and offer job tracking |
| `/jobs/[job_id]` | `src/app/jobs/[job_id]/page.tsx` | Single job detail view and status controls |
| `/jobs/[job_id]/report` | `src/app/jobs/[job_id]/report/page.tsx` | Evaluation report and legitimacy tier view |
| `/jobs/[job_id]/resumes/[id]` | `src/app/jobs/[job_id]/resumes/[id]/page.tsx` | Customized resume PDF preview |
| `/jobs/[job_id]/resumes/[id]/edit` | `src/app/jobs/[job_id]/resumes/[id]/edit/page.tsx` | Customized resume editor |
| `/profile` | `src/app/profile/page.tsx` | Base resume view and editor |
| `/error` | `src/app/error/page.tsx` | Error page |

## API routes

All route handlers live under `src/app/api/`.

| Endpoint | Methods | File | Purpose |
|---|---|---|---|
| `/api/base-resume` | `PATCH` | `src/app/api/base-resume/route.ts` | Updates `base_resume.resume_data` |
| `/api/customized_resumes/[id]` | `PATCH`, `POST` | `src/app/api/customized_resumes/[id]/route.ts` | Updates customized resume rows or uploads PDF files |
| `/api/customized_resumes/[id]/signed-url` | `GET` | `src/app/api/customized_resumes/[id]/signed-url/route.ts` | Generates a signed download URL for `personalized_resumes` |
| `/api/generate-resume` | `POST` | `src/app/api/generate-resume/route.ts` | Generates a PDF server-side with `pdfkit` |
| `/api/jobs/[job_id]` | `PATCH` | `src/app/api/jobs/[job_id]/route.ts` | Updates a job row |

## Supabase modules and types

- `src/utils/supabase/client.ts` exports `createClient`, reading `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `src/utils/supabase/server.ts` exports `createSupabaseServerClient`, reading `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- `src/lib/supabase/queries.ts` holds all database and storage queries, including `getTopScoredJobs`, `getTopScoredJobsCount`, `getNewJobs`, `getAllActiveJobsCount`, `getAppliedJobs`, `getAppliedJobsCount`, `getAppliedJobsCountByDate`, `getJobById`, `updateJobById`, `getCustomizedResumeById`, `updateCustomizedResumeById`, `uploadPersonalizedResume`, `getUserProfileByEmail`, `updateBaseResume`, `getJobReport`, and status/provider count helpers (`getLinkedInJobsCount`, `getJSearchJobsCount`, `getUSAJobsJobsCount`, `getGreenhouseJobsCount`, `getAshbyJobsCount`, `getLeverJobsCount`, `getCareersFutureJobsCount`, `getPendingEvalJobsCount`, `getEvaluatedJobsCount`, `getWithReportCount`, `getPreFilteredCount`, `getExpiredJobsCount`, `getPendingScoreJobsCount`, `getScoredJobsCount`, `getCustomResumeJobsCount`, `getNoCustomResumeJobsCount`, `getScoredWithOriginalResumeCount`, and `getScoredWithCustomResumeCount`).
- `src/lib/supabase/storage.ts` exports `getSignedUrl`, defaulting to bucket `personalized_resumes` and `expiresIn` of `3600` seconds.
- `src/types.ts` defines canonical enums and interfaces (`JobStatus`, `LegitimacyTier`, `Job`, `Resume`).

## Localhost, PDF, and bundler boundaries

- `src/utils/supabase/server.ts` uses `SUPABASE_SERVICE_ROLE_KEY`, bypassing Supabase Row Level Security with no user authentication layer. Run this app on localhost only and keep `SUPABASE_SERVICE_ROLE_KEY` server-side without a `NEXT_PUBLIC_` prefix.
- `next.config.ts` aliases `canvas` to `false` in webpack and `./src/lib/empty-module.js` in Turbopack, and lists `pdfkit` in `serverExternalPackages`.
- PDF generation runs exclusively inside `/api/generate-resume`, never in Client Components.
