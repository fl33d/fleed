# Fleed

The public project portal for fleed.app.

Fleed brings together a small collection of independent products:

- **Fleedfolio** — portfolio builder and publishing product, live at [folio.fleed.app](https://folio.fleed.app); [source](https://github.com/fl33d/fleedfolio)
- **StudeeD** — separate learning project, live at [studeed.fleed.workers.dev](https://studeed.fleed.workers.dev); [source](https://github.com/fl33d/studeed)
- **FleedAI** — local-first AI workspace; [source](https://github.com/fl33d/fleedai). It is labelled local-only and is not presented as a public service.

The portal uses real captures of the live products and the local FleedAI interface. It does not combine the products into one application.

## Interaction

- Choose a featured project to update its screenshot, description and links.
- Browse the continuously moving preview rail; it eases to a stop on hover or keyboard focus and respects reduced-motion preferences.
- Open a screenshot in the viewer and move between project captures.
- Explore the project collection in three views: visual cards, compact index or a simple relationship map.
- Filter the collection by availability or technology. All views use the same project records.
- Search by project name, description, product domain or technology with / or Ctrl/Cmd + K.
- The footer's **leave a thought** link opens the public idea wall.

## Public idea wall

Ideas are public GitHub issues on this repository with the idea-wall label. Visitors can read without signing in. Posting opens the repository's idea template and requires a GitHub account. The repository owner can moderate, close or remove posts in GitHub.

## Design notes

The design research, six prior concept studies, six specialist critique perspectives and ten-point review are recorded in:

- [Design research](DESIGN-RESEARCH.md)
- [Design directions](DESIGN-DIRECTIONS.md)
- [Design review](DESIGN-REVIEW.md)

## Local development

Run `npm install`, then `npm run dev`.

The local preview used during development is available at `http://localhost:8787`.

## Cloudflare

The site is configured as a separate static-assets Worker named `fleed-portal` for the apex hostname `fleed.app`. It does not replace the existing Fleedfolio Worker.

Authenticate Wrangler before deploying:

```sh
./deploy.sh
```

The current redesign branch has **not** been merged or deployed to `fleed.app`.
