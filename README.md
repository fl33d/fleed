# Fleed

The public project index for https://fleed.app.

The homepage is intentionally quiet: Projects, then the work. Project details open in place, while the floating dock provides a quick way to move between projects.

## Projects

- **Fleedfolio** — portfolio editor, live at https://folio.fleed.app; source: https://github.com/fl33d/fleedfolio
- **StudeeD** — browser-based learning platform, live at https://study.fleed.app; source: https://github.com/fl33d/studeed
- **Code** — AI-assisted development environment, currently in development; source: https://github.com/fl33d/fleedai

Code is not presented as a hosted service while it is still in development. Its detail view links to source only.

## Interaction

- Select a project to reveal its details and authentic product capture.
- Hover a project to reveal a softly layered preview on pointer devices.
- Use the floating dock to move between projects.
- Click the Projects heading five times to reveal the hidden infinite idea board. Alt+Shift+B is its keyboard alternative.
- Pan the board by dragging empty space, zoom with the wheel or trackpad, double-click to add a note, drag the small grip to move a note, and use the pen tool to draw.
- Board notes and strokes are saved in local browser storage. They are not uploaded or shared.

There is no search box, command palette, filter bar, metrics strip, technology section, or extra marketing copy.

## Local development

Run npm install, then npm run dev.

The local preview is available at http://localhost:8787.

## Cloudflare

The site is a separate static-assets Worker named fleed-portal for the apex hostname fleed.app. It does not replace the Fleedfolio or StudeeD Workers.

The production workflow deploys on pushes to main when the CLOUDFLARE_API_TOKEN repository secret is configured. Confirm the workflow result and verify https://fleed.app before describing changes as live.
