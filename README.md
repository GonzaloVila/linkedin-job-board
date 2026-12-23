# linkedin-job-board

Personal Next.js dashboard for the job openings collected by **[linkedin-bot](https://github.com/GonzaloVila/linkedin-bot)**. Both share the same Neon database.

You review the openings, open the original posting and apply yourself. The app never contacts anyone.

## Features

- Status tabs (pending, new, favorite, applied, interview, rejected, dismissed, all), search, sorting by date or score, and filters by country/language, minimum score and category.
- `/empresas` company directory and `/config` for LinkedIn searches and categories (nothing is deleted, only switched off).
- `/corridas` shows the bot's last runs per source; the list warns when a source fails three runs in a row or no run arrives in 12 hours. Sources can be switched off in `/config`.
- One AI call per job lists its requirements and whether the profile meets each one; the 0–100 score is computed in `src/lib/evaluation.ts`, and is left empty when the posting doesn't say enough.
- Editable private profile at `/perfil` (table `profile`, created by the bot's migrations). Until it is filled in, `src/lib/cv.md` and `CV_GENERAL` are used.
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
