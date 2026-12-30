# AMIRTHAA OS — 2027

Learn. Build. Research. Explore. Become.

A personal 2027 command centre for academics, technical skills, projects, research, German (A1 → B2), international MS/career preparation, personal development, exercise, habits and analytics, styled with a soft pastel-pink editorial palette (blush daylight / midnight plum). Built with React 19, Vite, Tailwind CSS v4, Lucide icons and Recharts. Data saves locally in your browser's `localStorage`, with optional free Supabase cloud sync to keep laptop and phone updated automatically.

The **Exercise** section includes a workout log, a 7-day movement plan, editable weekly targets, personal records, and real-data charts. Nothing is pre-filled as completed progress.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Quality checks & production build

```bash
npm run lint
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy

Any static host works:

- **Vercel / Netlify / Cloudflare Pages:** connect the repository, use build command `npm run build` and output directory `dist`.
- **GitHub Pages (configured):** pushing to `main` runs `.github/workflows/deploy.yml` and publishes `dist/` to `https://amirthaa1810.github.io/amirthaa-os-2027/`. `base: '/amirthaa-os-2027/'` is set in `vite.config.js`.
- **Local static server:** `npx vite preview --host`.

Navigation uses URL hashes, so refreshing on any page works without server rewrites.

## Data, cloud sync & backups

- Everything saves automatically to `localStorage` on this device.
- **Automatic laptop ↔ phone sync (optional, free):** see **Settings → Cloud Sync** for the guided one-time setup (or the steps below). The in-app tab also has a **Copy setup SQL** button.
- **Settings → Data & Backups → Export JSON backup** downloads a full backup; **Import JSON backup** or **Copy / paste backup text** transfers or restores it.
- **Reset to initial sample data** restores the original 2027 setup; **Clear all my entries** empties your logs while keeping your profile.
- No external AI, scholarship or deadline integrations are connected. If you add one later, keep API keys on a server-side proxy and never in frontend code.

### One-time cloud sync setup (Supabase free tier)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor → New query**, paste `supabase/schema.sql` (or use **Copy setup SQL** in **Settings → Cloud Sync**) and click **Run**. This creates a private `dashboards` table with row-level security so only your signed-in account can read or write your data.
3. In **Project Settings → API**, copy the **Project URL** and **anon public** key into **Settings → Cloud Sync → Step 1** and click **Save sync details**. The anon key is public by design; your password is never stored in the app.
4. In **Authentication → Providers → Email**, turn **Confirm email** off for instant setup (or confirm the verification email).
5. In **Step 2**, create an account with an email and password, then sign in with the **same email and password on your phone**.

After that, edits on either device sync automatically (debounced push on change plus polling every 8 seconds and on tab focus). If both devices are edited offline, the most recent server timestamp wins. The local backup options remain available as a fallback.
