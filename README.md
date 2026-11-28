# Fleed portal

The public-facing showcase for fleed.app: a responsive product collection with project-specific visuals, live launch links, availability labels, search, status filters and project detail dialogs.

## Projects
- **fleedfolio** — portfolio builder, live at https://folio.fleed.app; [source](https://github.com/fl33d/fleedfolio)
- **studeed** — focused learning and practice platform, live at https://studeed.fleed.workers.dev (custom hostname: study.fleed.online); [source](https://github.com/fl33d/studeed)
- **fleedai** — private, local-first AI workspace; local development only, with ai.fleed.app planned but not connected; [source](https://github.com/fl33d/fleedai)
- **fleed** — the ecosystem portal itself, in development; [source](https://github.com/fl33d/fleed)

FleedAI is not presented as publicly accessible. Authentication and protected remote access must be in place before its planned public hostname is connected.

## Run locally
npm install && npm run dev

## Deploy
The portal is configured as a separate static-assets Worker named fleed-portal, attached only to fleed.app. It does not modify the existing Fleedfolio Worker or its hostnames. Run ./deploy.sh after authenticating Wrangler with Cloudflare.
