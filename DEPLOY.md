# Deploying the Aegis Frontend Website

This site is a 100% static frontend bundle built with Vite, React, TypeScript, and Tailwind CSS.
It requires no backend server, database, or environment variables, and can be deployed in under two minutes on any static host.

## Local Development & Verification

```bash
npm install
npm run dev
```

To create a production bundle in `dist/`:

```bash
npm run build
npm run preview
```

## Deploy in Minutes

### 1. Vercel (Recommended)

1. Push this repository to GitHub, or install the Vercel CLI (`npm i -g vercel`).
2. Run `vercel --prod` from the project root, or import the repo in the Vercel dashboard.
3. Vercel automatically reads [vercel.json](./vercel.json), runs `npm run build`, and serves `dist/`.

### 2. Netlify

1. Run `npm i -g netlify-cli` and execute `netlify deploy --prod`, or connect the repo in Netlify.
2. Netlify reads [netlify.toml](./netlify.toml), builds with `npm run build`, and publishes `dist/`.

### 3. Cloudflare Pages

1. Connect the repository in Cloudflare Pages.
2. Set **Build command** to `npm run build` and **Build output directory** to `dist`.

### 4. GitHub Pages

1. Push to the `main` branch and enable **Settings -> Pages -> Source: GitHub Actions**.
2. The included [deploy.yml](./.github/workflows/deploy.yml) workflow builds and publishes `dist/` automatically.
3. Because `base: './'` is set in [vite.config.ts](./vite.config.ts), all assets work cleanly under both custom domains and repository subpaths.
