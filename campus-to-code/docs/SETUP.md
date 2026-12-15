# Setup

## Run locally

```bash
cd campus-to-code/web
npm ci
npm run dev        # http://localhost:4190
```

`npm run dev` and `npm run build` regenerate `src/generated/content-index.json` from `content/*.json` first.

## Check content before committing

```bash
cd campus-to-code
node content/check.mjs            # schema, counts, MCQs, links, roadmap references
python3 content/check_problems.py # every reference solution against every test
node verify.js                    # classic edition sync and activity merge
npm --prefix web run build
```

## Supabase (free tier)

The project is already created and its public (publishable) URL and key are in `web/src/lib/cloud.js`. Those are safe to ship: row-level security protects every table.

The database is configured by three SQL files, applied by `.github/workflows/supabase.yml` whenever one of them changes (or by running the workflow by hand from the Actions tab):

| File | Creates |
|---|---|
| `supabase.sql` | `study_progress` (one row per user), RLS, realtime |
| `news.sql` | `tech_editions`, RSS refresh function and a pg_cron job every 15 minutes |
| `leaderboard.sql` | `leaderboard` (opt-in), invite-code groups, RLS, realtime |

The workflow needs one repository secret, **`SUPABASE_DB_URL`**: the Postgres connection string from Supabase → Connect → Session pooler, with the password filled in. Never commit it; the repository is public.

To use your own Supabase project instead:

1. Create a free project at supabase.com.
2. Authentication → Sign In / Providers: keep Email enabled. Under URL Configuration add your site URL (for example `https://<user>.github.io/<repo>/`).
3. Database → Extensions: enable `pg_cron` and `pg_net` (used by the news job).
4. Put your project URL and publishable key in `web/src/lib/cloud.js`.
5. Add the `SUPABASE_DB_URL` secret in GitHub → Settings → Secrets and variables → Actions, then run the "Supabase backend" workflow.

## Deploy to GitHub Pages

`.github/workflows/pages.yml` builds `campus-to-code/web` and publishes `web/dist` on every push to `main`.

One-time: GitHub → Settings → Pages → Source: **GitHub Actions**.

The build uses a relative base (`./`) and hash routes, so it works at a domain root, under `/repo/`, and on Vercel (`web/vercel.json`) without changes.

## Install on a phone

Open the site in Chrome (Android) or Safari (iPhone) → Share / menu → **Add to Home Screen**. Study modules work offline after the first load; open a problem set once online to use it offline.
