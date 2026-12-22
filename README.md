# WriteWise

[Open the live WriteWise site](https://ielts-writing-alpha.vercel.app/)

The production site currently uses Vercel's verified project domain. Production releases are deployed from a reviewed Git commit. Automatic Git deployments require a GitHub login connection in Vercel.

Standalone Vite build of the existing WriteWise MagicPath project. The frontend uses the existing Supabase project for public study content and Edge Functions. Essays, personal generated questions and their visible history are stored in the visitor's browser.

## Build and review

Use Node.js 22.12+ on the Node 22 release line, or Node 24.

```sh
npm ci
npm run typecheck
npm run build
npm run preview
```

## Deploy

Import this folder as a Vite project on Vercel. The output directory is `dist`. Optionally set `WRITEWISE_PUBLIC_URL` in the production environment to the verified HTTPS homepage, then rebuild. This sets the canonical URL, enables indexing and creates a sitemap for the homepage. Preview builds stay marked noindex. The site's learning sections currently use client-side state, so the sitemap contains only the homepage.

The frontend already has the existing Supabase URL and publishable key. Keep the DeepSeek API key and privileged database keys in Supabase Edge Function Secrets. This archive contains frontend code only. The existing Supabase tables, data and function deployments are separate.
