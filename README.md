# Household Pet Weight Tracker

A shared household dashboard for tracking pet weight changes over time.

The app supports:

- adding more pets over time
- pet names and avatar photos
- a household-wide trend chart
- per-pet detail trends and record history
- quick shared recording without login

## Stack

- React + Vite + TypeScript
- Supabase for database and avatar storage
- Recharts for trend charts
- React Hook Form + Zod for forms and validation

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template:

```bash
cp .env.example .env
```

3. Fill in your Supabase values in `.env`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_SUPABASE_BUCKET=pet-avatars
```

4. Start the app:

```bash
npm run dev
```

## Supabase setup

Create a Supabase project, then run the SQL in [supabase/schema.sql](/Users/bytedance/Documents/codex_projects/personal_tools/supabase/schema.sql).

That script creates:

- `pets`
- `weight_records`
- the public `pet-avatars` storage bucket
- anonymous read and write policies for the shared-link workflow

Important:

- `VITE_SUPABASE_BUCKET` must stay set to `pet-avatars`
- this project is intentionally configured for public shared use
- anyone with the link can read and write data, so treat the URL as a family-only link

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run test:run
npm run lint
```

## Deploy

Recommended deployment:

1. Push the app to GitHub
2. Import the project into Vercel
3. Add the same `VITE_SUPABASE_*` environment variables in Vercel
4. Deploy

After deployment, everyone in the household can use the same URL.

## Verification

The project is set up with:

- `vitest` for component and data-flow tests
- `tsc --noEmit` for type-checking

Before shipping changes, run:

```bash
npm run test:run
npm run lint
npm run build
```

## Current notes

- The dashboard is optimized for a lightweight shared-link workflow rather than account-based security.
- Recharts emits width warnings in jsdom-based tests, but the tested flows still pass.
- `App.test.tsx` currently logs a React `act(...)` warning because the live dashboard hook updates after initial render.
