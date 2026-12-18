# NEXUS

A bilingual English/Mongolian learning companion for students aged 13–18, built with React, TypeScript, Vite, Tailwind CSS, and Lucide.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

Without Supabase environment variables, NEXUS remains in public/anonymous learning mode and existing browser data is preserved. To enable accounts:

1. Create a Supabase project.
2. Run `supabase/migrations/202611250001_initial_nexus_auth.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Restart `npm run dev`.

Never place a Supabase service-role key in `.env.local` or any frontend file.
