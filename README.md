# AMIRTHAA OS — 2027

Learn. Build. Research. Explore. Become.

A personal 2027 command centre for academics, technical skills, projects, research, German (A1 → B2), international MS/career preparation, personal development, exercise, habits and analytics, styled with a soft pastel-pink editorial palette (blush daylight / midnight plum). Built with React 19, Vite, Tailwind CSS v4, Lucide icons and Recharts. All data is stored locally in your browser's `localStorage`; no backend or API keys are required.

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

## Data & backups

- Everything saves automatically to `localStorage` on this device.
- **Settings & Data → Export JSON backup** downloads a full backup; **Import JSON backup** restores it.
- **Reset to initial sample data** restores the original 2027 setup; **Clear all my entries** empties your logs while keeping your profile.
- Journal entries and reflections are private and local only. No external AI, scholarship or deadline integrations are connected. If you add one later, keep API keys on a server-side proxy and never in frontend code.
