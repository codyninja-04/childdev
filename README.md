# ChildDev 🐣

Gentle developmental milestone tracking for Singapore parents, from birth to six years.

Parents log the firsts (first steps, first words, first drawings), see how their child is tracking against WHO and KKH guidelines, keep the Health Screening Schedule on time, and ask Claude about early childhood development with local context. Grandparents get a view-only link so the whole family can follow along.

ChildDev is a memory keeper and a guide, **not a diagnostic tool**. It helps parents understand typical development and know when to consult a pediatrician.

## Features

- **Milestones across 8 domains** — gross motor, fine motor, language, social and emotional, cognitive, self care, vision and hearing. Each milestone shows what it looks like, how to encourage it, and gentle guidance on when to ask a doctor. Status is computed against the child's exact age (with corrected age for premature babies).
- **Journal** — freeform notes and photos, a keepsake as much as a record.
- **Growth** — weight, height and head circumference with simple trend charts.
- **Health Screening Schedule** — Singapore's recommended checks laid out from day one, with reminder emails as each visit approaches.
- **Ask** — a calm, streaming Q&A powered by Claude, grounded in WHO, KKH, HPB and ICDS guidance, that never diagnoses or alarms.
- **Family sharing** — a view-only public link for grandparents, and an invite code for co-parents and caregivers who want to sign in and contribute.

## Tech stack

- Next.js 14 (App Router, PWA) with TypeScript strict
- Supabase (Postgres, Auth with Google OAuth, Storage) with row level security
- Claude API for the development Q&A
- Resend for screening reminder emails, run on a Vercel cron
- Tailwind CSS
- Deployed on Vercel

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment file and fill it in:

   ```bash
   cp .env.local.example .env.local
   ```

   You need a Supabase project, an Anthropic API key, and optionally a Resend key for reminders.

3. Set up the database. In the Supabase SQL editor, run the migrations in order:

   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_milestones.sql`

4. Create a **public** Storage bucket named `child-media` for milestone and journal photos.

5. Enable **Google** as an auth provider in Supabase, and add `http://localhost:3000/auth/callback` (and your production URL) to the allowed redirect URLs.

6. Run the app:

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run typecheck` — TypeScript, no emit
- `npm run lint` — Next.js lint

## Data model

The schema lives in `supabase/migrations/001_initial_schema.sql`. Access is controlled entirely by row level security: a parent only ever sees children they are linked to through `child_access`. A trigger gives the creating parent access and lays out their Health Screening Schedule automatically. The public family feed and the reminder cron are the only paths that use the service role, and both are narrowly scoped.

## A note on safety

ChildDev is for information and memory keeping. It is not a medical device and does not provide diagnoses. For concerns about a child's development, please see a pediatrician, your polyclinic, or KK Women's and Children's Hospital.
