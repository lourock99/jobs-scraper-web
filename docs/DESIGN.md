# Design Principles: jobs-scraper-web

## Visual Identity & Live Tokens (`src/app/globals.css`)

Clean, calm productivity UI built with Tailwind v4, `@tailwindcss/forms`, `@tailwindcss/typography`, and `lucide-react`:

- **Navy brand scale (`@theme`):** `navy-50` (`#f0f4fa`), `navy-100` (`#d9e2f2`), `navy-200` (`#b8c9e6`), `navy-300` (`#93a9d9`), `navy-400` (`#7b8fcc`), `navy-500` (`#5e6ebf`), `navy-600` (`#4051b0`), `navy-700` (`#2e3c8a`), `navy-800` (`#1f2a64`), `navy-900` (`#131a40`).
- **Elevation & motion:** Subtle `shadow-xl` on overlays/popovers and `slide-up` (`0.3s ease-out`) transitions where helpful without distracting from reading density.

## UX & Layout Principles

- **Scannable job lists:** Surface role title, company, score, `JobStatus`, and `LegitimacyTier` badges with clear text labels and strong contrast (never rely on color alone).
- **Comfortable reading ergonomics:** Use `@tailwindcss/typography` for long job descriptions and tailored Markdown resumes; keep side-by-side detail and PDF preview panels balanced on desktop and stacked cleanly on narrow viewports.
- **Accessible forms:** Pair form controls (`@tailwindcss/forms`) with explicit labels, visible focus rings, and clear inline feedback for edits and PDF export errors.
- **Server/Client boundary:** Suffix interactive Client Components with `Client.tsx` and keep data-fetching views lean.
