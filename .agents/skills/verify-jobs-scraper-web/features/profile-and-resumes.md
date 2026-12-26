# Profile and resumes

Profile and resume routes view or update `base_resume.resume_data` and manage customized resume previews and edits.

## Sub-features

- `profile-view` loads `/profile` and updates via `PATCH /api/base-resume`.
- `resume-preview-edit` serves `/jobs/[job_id]/resumes/[id]` and `/edit`.

## How to get to it (user POV)

- Visit `/profile` from the navigation bar.

## Driving it with verify-jobs-scraper-web.mjs

Preconditions:

- Mock Supabase and Next.js running on `http://127.0.0.1:3106`.
- `doctor` exits `0`.

- **Load profile.** `goto` `/profile`, capture `snapshot` and `screenshot` named `05-profile`.

## Gotchas

- Storage helpers in `src/lib/supabase/storage.ts` default to bucket `personalized_resumes`.
