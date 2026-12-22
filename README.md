# fleed

`fleed.app` is the project index for the fleed ecosystem. It presents one project at a time and links directly to its site and source.

## Projects

- **fleedfolio** — portfolio editor and CV builder. [Open](https://folio.fleed.app/) · [Source](https://github.com/fl33d/fleedfolio)
- **studeed** — GCSE study app for practice, worked solutions and flashcards. [Open](https://study.fleed.app/) · [Source](https://github.com/fl33d/studeed)
- **pergus** — private coding workspace for coordinating models and agents. In development; access remains private. [Source](https://github.com/fl33d/pergus)

## Page behaviour

- The Projects view shows one selected project and its direct launch link.
- The dock is the only project selector.
- The page artwork is CSS illustration, not a screenshot of the product.
- A hidden idea board opens after clicking the Projects heading five times. `Alt+Shift+B` is the keyboard alternative.
- The idea board supports panning, zooming, notes and freehand drawing. Its content stays in the browser.

There is no second project list, case-study dialog, search box, command palette, filter bar, metrics strip or technology section.

## Local development

```bash
npm install
npm run dev
```

The local preview is available at http://localhost:8787.

## Deployment

The site is a static-assets Cloudflare Worker named `fleed-portal`. It is separate from the fleedfolio and studeed Workers. The production workflow deploys pushes to `main` when the Cloudflare deployment secret is configured.

`fleed.app` is the approved visual reference for the other projects. This repository's current page is the reference; do not redesign it as part of ecosystem alignment work.
