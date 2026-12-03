# Fleed

Fleed.app is the entry point to the Fleed ecosystem — not a personal portfolio or agency showcase.

The homepage starts with Projects and direct entry points into the products. A shared visual stage gives the ecosystem a connected identity; the stage shifts between three temporary abstract visual languages as a project receives pointer or keyboard focus. The floating text dock is a compact app launcher.

## Ecosystem

- **Fleedfolio** — portfolio builder, live at https://folio.fleed.app; source: https://github.com/fl33d/fleedfolio
- **studeed** — learning platform, live at https://study.fleed.app; source: https://github.com/fl33d/studeed
- **Code** — AI development environment, in development; source: https://github.com/fl33d/fleedai

Code currently opens its source repository because its public application is not yet deployed. Do not invent or imply a live Code URL.

## Interaction

- Project names are direct links. The destination opens in a new tab so the Fleed portal remains available as the app switcher.
- The dock labels are **Fleed**, **studeed**, and **Code**. They are text links, not logos or icon tiles.
- Hovering or keyboard-focusing a project changes the shared artwork stage. Leaving the ecosystem surface returns it to the combined state.
- The stage responds subtly to pointer movement. It has no autoplay or perpetual motion.
- Click the Projects heading five times to reveal the hidden infinite idea board. Alt+Shift+B is its keyboard alternative.
- The board supports panning, wheel/trackpad zoom, editable notes, note dragging and freehand drawing. Notes and strokes are stored in local browser storage only; they are not uploaded.

The homepage uses original CSS placeholder artwork, not old or misleading product screenshots. Replace these compositions with fresh, current product material when suitable captures are available.

There is no search box, command palette, filter bar, metrics strip, technology section, portfolio case-study modal or marketing-copy section.

## Local development

Run npm install, then npm run dev. The local preview is available at http://localhost:8787.

## Cloudflare

The portal is a separate static-assets Worker for the apex hostname fleed.app. It does not replace the Fleedfolio or studeed Workers.

The production workflow deploys on pushes to main when the CLOUDFLARE_API_TOKEN repository secret is configured. Confirm the workflow result and verify https://fleed.app before describing changes as live.
