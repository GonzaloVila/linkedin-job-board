# linkedin-job-board

Personal Next.js dashboard for the job openings collected by **[linkedin-bot](https://github.com/GonzaloVila/linkedin-bot)**. Both share the same Neon database.

You review the openings, open the original posting and apply yourself. The app never contacts anyone.

## Features

- Status tabs (pending, interested, applied, dismissed, all), language/country filter and search.
- AI analysis and 0–100 match score against `src/lib/cv.md`.
- Cover letter and likely form answers, generated on request, to copy into the application.
- CV download (`public/resume.pdf`).
- Single-password login.
- `POST /api/process-new`: linkedin-bot calls it so new jobs get analyzed automatically (header `x-webhook-secret`).

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Database: `jobs_seen` is created by linkedin-bot (`npm run db:migrate`). Then run the files in `migrations/` once, in order, in the Neon SQL editor. Some columns added by 003 are no longer used and are left in place.

Checks: `npm run typecheck`, `npm test`, `npm run build`.

## Deploy

Import the repo in Vercel and set `DATABASE_URL`, `DASHBOARD_PASSWORD`, `GROQ_API_KEY` and `BOT_WEBHOOK_SECRET`.
