# Fleed

The project showcase for fleed.app.

A quiet, product-led gallery for the three current projects:

- **Fleedfolio** — portfolio builder, live at [folio.fleed.app](https://folio.fleed.app); [source](https://github.com/fl33d/fleedfolio)
- **Studeed** — learning platform, live at [study.fleed.app](https://study.fleed.app); [source](https://github.com/fl33d/studeed)
- **FleedAI** — private, local-first AI workspace at [ai.fleed.app](https://ai.fleed.app) (Cloudflare Access protected); [source](https://github.com/fl33d/fleedai)

The public gallery uses captures of the actual live products and local FleedAI interface. FleedAI is labelled as local and is not presented as a public service.

## Interaction

- Select a project to change the featured screenshot, description and links.
- Browse the moving preview rail; it eases to a stop on hover or keyboard focus.
- Open a screenshot in the large viewer and move between project captures.
- Search projects with / or Ctrl/Cmd + K.
- The footer's small **leave a thought** link opens the public idea wall.

## Public idea wall

Ideas are public GitHub issues on this repository with the idea-wall label. Visitors can read without signing in. Posting opens the repository's idea template and requires a GitHub account. The repository owner can moderate, close or remove posts in GitHub.

## Local development

Run npm install, then npm run dev.

The current local preview is available at http://localhost:8787.

## Cloudflare

The site is configured as a separate static-assets Worker named fleed-portal for the apex hostname fleed.app. It does not replace the existing Fleedfolio Worker.

Authenticate Wrangler before deploying:

    ./deploy.sh

The redesigned source on `main` is newer than the live `fleed.app` page checked on 29 November 2026. The live page still serves the older “Fleed — Project overview” build; deploy the current source after review.

## Design direction

The shared visual principles, three reviewed layout directions, and product-specific guardrails are recorded in [docs/HAMOOD-SIGNATURE-REVIEW-2026-11-29.md](docs/HAMOOD-SIGNATURE-REVIEW-2026-11-29.md). This review branch is not the production deployment.
