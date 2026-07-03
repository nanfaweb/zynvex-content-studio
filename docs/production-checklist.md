# Production readiness checklist

Run through this before every deploy. `GET /api/health` automates the checks marked ⚙.

## Configuration
- [ ] ⚙ `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` set in Vercel (Production and Preview)
- [ ] ⚙ `GOOGLE_GENERATIVE_AI_API_KEY` set in Vercel. It is server-only and never prefixed with `NEXT_PUBLIC_`
- [ ] ⚙ No `sb_secret_` / service-role key anywhere in the app. Every request runs as the signed-in user
- [ ] `.env` and `.env.local` are git-ignored; only `.env.example` is committed

## Supabase
- [ ] Auth → URL Configuration: Site URL is the production domain; `https://<domain>/auth/callback` is in Redirect URLs
- [ ] ⚙ Auth, REST and Storage endpoints reachable (`/api/health`)
- [ ] Row level security enabled on every table in `public` (`generations`)
- [ ] Storage bucket `assets` is private; policies scope objects to `<user id>/…`
- [ ] Security and performance advisors show no errors

## Database connections
- [ ] The app talks to Supabase over HTTPS (supabase-js) only, so there is no connection pool to exhaust on serverless
- [ ] Queries filter on indexed columns (`generations.user_id, created_at`)

## Performance
- [ ] `next build` passes with no type or lint errors
- [ ] Static pages prerendered; studio pages stream behind Suspense
- [ ] Generation route `maxDuration` fits the Vercel plan (60s)
- [ ] Lighthouse on `/`: Performance ≥ 90, Accessibility ≥ 95

## Security
- [ ] Security headers present (`nosniff`, `X-Frame-Options: DENY`, HSTS, Referrer-Policy)
- [ ] Model output rendered through react-markdown, so raw HTML is never injected
- [ ] Redirect targets (`next=`) restricted to same-origin paths
- [ ] Upload type and size validated client-side and enforced by the bucket (5 MB, allow-listed MIME types)

## After deploy
- [ ] Sign up, confirm the email, sign in
- [ ] Upload a `.md` file, generate with it as context, save the draft
- [ ] A second account cannot see the first account's files or drafts
