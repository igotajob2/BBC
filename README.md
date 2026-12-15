# BBC — News Site

**BBC — British Broadcasting Corporation.** A news portal built with Vite, React, TypeScript, Tailwind CSS, shadcn-ui, and Supabase. It includes a public-facing site (top stories, categories, live news, articles, newspapers, opinion, albums, elections) and an admin area for managing content.

## Design system

The interface is an editorial black / white / gold system:

- **Palette:** near-black and near-white surfaces with a single gold signal (`--gold`). No other brand colours are used.
- **Type:** Playfair Display for editorial headlines, Source Sans 3 for reading copy, IBM Plex Mono for utility labels and navigation.
- **Shape:** hairline rules, square corners, framed panels, and generous negative space.
- **Motion:** one entrance per container, a drawn gold rule, an inverted live ticker, gold-hover rules, and a keyed page transition. All motion collapses under `prefers-reduced-motion`.

The palette is locked in `src/index.css`; design settings stored in Supabase can change typography and content copy but cannot reintroduce an older colour scheme.

## Run locally

Requires Node.js 18+ and npm.

```bash
npm install
cp .env.example .env    # then fill in your Supabase values
npm run dev             # http://localhost:8080
```

Other commands:

```bash
npm run build     # production build
npm run preview   # preview the production build
npm run lint      # lint the codebase
```

## Live site (GitHub Pages)

The site is deployed automatically to:

**https://igotajob2.github.io/BBC/**

Deployment is handled by `.github/workflows/deploy.yml`. Every push to `main` builds the app with the `/BBC/` base path and publishes it to GitHub Pages. You can also trigger it manually from the Actions tab ("Deploy to GitHub Pages" → "Run workflow").

### One-time setup in GitHub

1. **Set Pages source to GitHub Actions.** In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then save. (A push alone cannot change this setting — the first workflow run failed solely because of this.) After changing it, re-run the failed workflow from the Actions tab.
2. **Add the Supabase secrets.** Go to **Settings → Secrets and variables → Actions → New repository secret** and add these three, using the values from your local `.env`:
   - `VITE_SUPABASE_PROJECT_ID`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

   They are injected at build time because Vite bakes `import.meta.env.*` values into the bundle. Without them the site loads but cannot fetch articles or data from Supabase.
3. Make sure `main` is the default branch (**Settings → Branches**). If the repo's default branch is `master`, either rename it to `main` or change the workflow trigger in `deploy.yml` to match.

After that, every push to `main` goes live automatically. `.env` is git-ignored; `.env.example` documents the required variables.

## Project structure

- `src/pages` — public and admin routes
- `src/components` — UI components (shadcn-ui plus site-specific ones)
- `src/hooks` — auth, theme, and site-settings hooks
- `src/integrations` — Supabase client
- `public` — static assets
- `.github/workflows/deploy.yml` — GitHub Pages deployment
