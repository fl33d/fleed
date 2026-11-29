# Fleed

The project showcase for fleed.app.

A quiet, product-led gallery for the three current projects:

- **Fleedfolio** — portfolio builder, live at [folio.fleed.app](https://folio.fleed.app); [source](https://github.com/fl33d/fleedfolio)
- **Studeed** — learning platform, live at [study.fleed.app](https://study.fleed.app); [source](https://github.com/fl33d/studeed)
- **FleedAI** — private, local-first AI workspace at [ai.fleed.app](https://ai.fleed.app) (Cloudflare Access protected); [source](https://github.com/fl33d/fleedai)

The public gallery uses captures of the actual live products and a FleedAI interface preview. FleedAI is marked as private and is not presented as a public service.

## Interaction

- Select a project to change the featured screenshot, description and links.
- Browse the moving preview rail; it eases to a stop on hover or keyboard focus.
- Open a screenshot in the large viewer and move between project captures.
- Search projects with / or Ctrl/Cmd + K.
- The footer's small **leave a thought** link opens the public idea wall.

## Public idea wall

Ideas are public GitHub issues on this repository with the idea-wall label. Visitors can read without signing in. Posting opens the repository's idea template and requires a GitHub account. The repository owner can moderate, close or remove posts in GitHub.

## Languages and technologies

- **TypeScript** — typed project data, gallery interactions, search, preview controls and GitHub idea-wall integration.
- **JavaScript** — compiled browser output served from the static assets directory.
- **HTML and CSS** — page structure, responsive layout and visual presentation.
- **Cloudflare Workers and Wrangler** — static asset hosting and local preview.

## Local development

Requires Node.js 22 or newer.

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

The TypeScript source lives in `src/portal-enhancements.ts`. The build compiles it to `public/portal-enhancements.js`, which remains the existing browser entry point. The current local preview is available at http://localhost:8787.

## Cloudflare

The site is configured as a separate static-assets Worker named fleed-portal for the apex hostname fleed.app. It does not replace the existing Fleedfolio Worker.

Authenticate Wrangler before deploying:

    ./deploy.sh

The redesigned source on `main` is newer than the live `fleed.app` page checked on 29 November 2026. The live page still serves the older “Fleed — Project overview” build; deploy the current source after review.
