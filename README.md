# Save Voices

An anonymous, trauma-informed reporting and support platform for people in Pakistan to report domestic violence and child abuse. Gemini triages each report by urgency and category, and the case is routed to the right partner organization. High-risk cases are flagged for human review.

Built with Google AI Studio, React + Vite, Express, Gemini and Supabase. Deployed on Netlify.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (add `ENABLE_DEMO=true` for demo staff accounts).
   Without Supabase variables, reports are kept in memory for local testing.
3. `npm run dev`

## Deploy (Netlify + Supabase)

1. In Supabase, open SQL Editor and run `supabase/schema.sql`.
2. Generate secrets: `npx tsx scripts/generate-env.ts "a-long-staff-password"`.
3. Push this repo to GitHub and import it in Netlify (settings come from `netlify.toml`).
4. Add the variables from `.env.example` in Netlify (Site configuration -> Environment variables), then redeploy.
5. Open `/api/health`; it should return `{"ok":true}`.

Anonymous by design: no accounts for reporters, tracking codes are stored only as SHA-256 hashes, and nothing identifying is required.
