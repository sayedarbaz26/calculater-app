# HisabMate

A private, Supabase-backed personal finance MVP built with React, TypeScript, Vite, Tailwind CSS, shadcn-style UI primitives, Lucide icons and Recharts.

## Run locally

1. Install Node.js 20+.
2. Copy `.env.example` to `.env` and fill in your Supabase project URL and **anon/publishable** key. Do not put a service-role key in this app.
3. In Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`.
4. In Supabase Authentication settings, enable email/password and set the site URL plus redirect URLs for your local and deployed origins.
5. Run `npm install`, `npm run dev`, and open the local URL Vite prints.
6. Deploy `supabase/functions/delete-account` with the Supabase CLI to enable account deletion. Configure the service-role key only as a Supabase server secret; it is never used in the frontend.

Without Supabase configuration, the app deliberately shows setup guidance and does not pretend to authenticate or save records. Row Level Security is required for every user-owned table. Money is stored as PostgreSQL `numeric(12,2)` and UI calculations use integer paise.

## Checks

- `npm test` — arithmetic and INR formatting tests.
- `npm run build` — strict TypeScript check and production Vite build.
