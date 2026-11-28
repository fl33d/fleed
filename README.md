# Fleed portal

The product showcase for `fleed.app`: an editorial, Craft-inspired collection of projects with a floating glass navigation bar, animated Explore menu, layered interface previews, project-specific descriptions, and responsive pastel showcase cards.

## Projects

- **fleedfolio** — portfolio builder, live at `https://folio.fleed.app`; [source](https://github.com/fl33d/fleedfolio)
- **studeed** — focused learning and practice platform, live at `https://studeed.fleed.workers.dev` (custom hostname: `study.fleed.online`); [source](https://github.com/fl33d/studeed)
- **fleedai** — private, local-first AI workspace; local development only, with `ai.fleed.app` planned but not connected; [source](https://github.com/fl33d/fleedai)
- **fleed** — the project collection and portal itself, in development; [source](https://github.com/fl33d/fleed)

FleedAI is deliberately not presented as publicly accessible. Authentication and protected remote access must be in place before its planned domain is connected.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

The portal is configured as a separate static-assets Worker named `fleed-portal`, attached only to the apex hostname `fleed.app`. It does not modify the existing Fleedfolio Worker or its hostnames.

```bash
./deploy.sh
```

Authenticate Wrangler with Cloudflare when prompted. Verify the production hostname after deployment; a successful local preview is not a live deployment.

## Interface notes

- Floating translucent navigation with hover/focus and click-accessible Explore menu.
- Four responsive editorial project cards with layered app-window mockups and feature summaries.
- Light/dark appearance toggle persisted in the browser.
- Reduced-motion preference respected.
- Uses actual project domains and source links; planned/local services are labelled accurately.
