# Quill: AI Content Studio

An AI writing app built around the Week 4 assignment of the Zynvex Full Stack internship outline. Signed-in users generate content with Google Gemini, upload reference files and keep their drafts.

## Features

- **Accounts** with Supabase Auth, and studio pages protected on the server.
- **Streaming generation** through the Vercel AI SDK, with a choice of format, tone and length, plus stop and retry.
- **Private file uploads** to Supabase Storage, with per-user policies and signed links.
- **Reference files:** a draft can be based on an uploaded text file.
- **Saved drafts and history**, protected by row level security.
- **Health check** at `/api/health` for configuration, Supabase and Gemini.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Auth, Storage, PostgreSQL) · Vercel AI SDK · Google Gemini · Zod

## Run locally

1. Copy `.env.example` to `.env` and fill in the Supabase URL, publishable key and Gemini API key.
2. Run the files in `supabase/migrations` in the Supabase SQL editor, in order.
3. In Supabase Auth, add `http://localhost:3000/auth/callback` as a redirect URL.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
```

See [docs/production-checklist.md](docs/production-checklist.md) before deploying.

## Structure

```
src/app            landing, sign-in, studio pages and API routes
src/components     writer, uploader, navigation and forms
src/lib            Supabase clients, prompt templates, env validation
supabase           SQL for the storage bucket and drafts table
```
