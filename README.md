# Fleed portal

The project gallery for `fleed.app`. A restrained, Cloudflare-inspired interface with a glass navigation bar, a continuously moving preview rail, and project cards linked to the actual products and repositories.

## Projects

- **fleedfolio** — portfolio builder, live at `https://folio.fleed.app`; [source](https://github.com/fl33d/fleedfolio)
- **studeed** — learning and practice platform, live at `https://studeed.fleed.workers.dev`; [source](https://github.com/fl33d/studeed)
- **fleedai** — local-first AI workspace, currently local-only; [source](https://github.com/fl33d/fleedai)
- **fleed** — this project gallery; [source](https://github.com/fl33d/fleed)

The preview rail includes genuine screenshots from the live Folio and Studeed apps, the local FleedAI interface, and the `fleedfolio-reimagined.html` prototype. Prototype captures are labelled separately from the live product capture. FleedAI's planned `ai.fleed.app` hostname is not connected or presented as live.

## Local development

```bash
npm install
npm run dev
```

## Cloudflare deployment

The portal is configured as a separate static-assets Worker named `fleed-portal` attached only to the apex hostname `fleed.app`. It does not modify the existing Fleedfolio Worker or its hostnames.

```bash
./deploy.sh
```

Authenticate Wrangler with Cloudflare before deploying. A local preview is not a production deployment.
