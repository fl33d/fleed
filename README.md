# Fleed

Fleed.app is the front door to the Fleed ecosystem — a small product portal, not a personal portfolio or case-study archive.

The first screen opens on Projects. One product is presented at a time, and the text dock switches between Fleed, studeed and Code. The main action takes visitors directly into the selected product.

## Ecosystem

- **Fleedfolio** — portfolio builder, live at https://folio.fleed.app
- **studeed** — learning platform, live at https://study.fleed.app
- **Code** — AI development environment, in development; source at https://github.com/fl33d/fleedai

## Visuals

The three project scenes are original CSS placeholder artwork. They are intentionally not presented as screenshots of the current applications. Replace them with current product captures when those are ready. The old gallery screenshots are not loaded by the page or interaction script.

## Interaction

- The stage always shows the selected project and its direct launch action.
- The dock is the only project selector. It uses the names Fleed, studeed and Code, without icon tiles or faux logos.
- The dock supports pointer use, focus and left/right plus Home/End keyboard navigation.
- The stage artwork responds subtly to pointer movement on fine-pointer devices.
- Click the Projects heading five times to reveal the hidden infinite idea board. Alt+Shift+B is its keyboard alternative.
- The board supports panning, trackpad/mouse-wheel zoom, editable notes, freehand drawing and local browser persistence. It does not upload or share board content.

There is no second project list, case-study dialog, search box, command palette, filter bar, metrics strip, technology section or extra marketing copy.

## Local development

Run npm install, then npm run dev.

The local preview is available at http://localhost:8787.

## Cloudflare

The site is a separate static-assets Worker named fleed-portal for fleed.app. It does not replace the Fleedfolio or studeed Workers. The production workflow deploys on pushes to main when the CLOUDFLARE_API_TOKEN repository secret is configured.
