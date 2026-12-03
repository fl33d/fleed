# Fleed

The public project index for https://fleed.app.

The homepage opens directly on Projects. A typographic dock switches between Fleed, studeed and Code. Project previews currently use original abstract placeholder artwork rather than outdated product screenshots.

## Projects

- **Fleedfolio** — portfolio editor, live at https://folio.fleed.app; source: https://github.com/fl33d/fleedfolio
- **studeed** — browser-based learning platform, live at https://study.fleed.app; source: https://github.com/fl33d/studeed
- **Code** — AI-assisted development environment, currently in development; source: https://github.com/fl33d/fleedai

Code is not presented as a hosted service while it is still in development. Its detail view links to source only.

## Interaction

- Select a project to reveal its detail surface and original abstract placeholder artwork.
- Hover a project to reveal a softly layered composition with pointer-responsive depth.
- Use the floating text dock — Fleed, studeed, Code — to move between projects. The selection surface slides under the active name and responds subtly to pointer proximity.
- The dock supports keyboard focus and left/right arrow navigation.
- Click the Projects heading five times to reveal the hidden infinite idea board. Alt+Shift+B is its keyboard alternative.
- Pan the board by dragging empty space, zoom with the wheel or trackpad, double-click to add a note, drag the small grip to move a note, and use the pen tool to draw.
- Board notes and strokes are saved in local browser storage. They are not uploaded or shared.

No obsolete screenshots are loaded by the homepage. There is no search box, command palette, filter bar, metrics strip, technology section or extra marketing copy.

## Local development

Run npm install, then npm run dev.

The local preview is available at http://localhost:8787.

## Cloudflare

The site is a separate static-assets Worker named fleed-portal for the apex hostname fleed.app. It does not replace the Fleedfolio or studeed Workers.

The production workflow deploys on pushes to main when the CLOUDFLARE_API_TOKEN repository secret is configured. Confirm the workflow result and verify https://fleed.app before describing changes as live.
