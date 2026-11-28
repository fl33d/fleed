# Validation

## Static checks

- node --check public/portal-enhancements.js — passed.
- git diff --check — passed.
- All local static assets returned HTTP 200 from the preview server:
  - /
  - /portal-enhancements.css
  - /portal-enhancements.js
  - /previews/fleedfolio.jpg
  - /previews/studeed.jpg
  - /previews/fleedai.jpg
  - /previews/fleed.jpg

## Visual checks

- Firefox headless desktop render at 1440 × 1000.
- Firefox headless mobile render at 390 × 844.
- Actual project screenshots load in project rows at both sizes.
- Mobile filters, list/grid controls and project cards fit within the captured viewport after the mobile toolbar adjustment.

## Implemented UI/UX

- Search by project name, description, domain and technology.
- Status filters: All, Deployed, Building, Local and Pinned.
- Sort by default order, name or status.
- List/grid layout switch.
- Persistent saved projects using browser local storage.
- Keyboard command menu (Ctrl/Cmd + K) with arrow-key navigation.
- / focuses project search; ? opens the command menu.
- Project detail panel with Overview, Preview, Stack & links and Activity tabs.
- Captured interface previews for fleedfolio, studeed, fleedai and fleed; deployed projects have separate live-site links.
- Explicit local-only state for fleedai; the row has no public-looking Open link, and the detail preview warns that localhost refers to each visitor’s own device.
- GitHub repository activity feed fetched on demand and cached locally for 15 minutes.
- Light/dark theme, responsive sidebar and reduced-motion support.

## Not yet verified

The UI controls were visually checked, but there is no automated end-to-end browser test suite in this static project yet. The actual production Worker deployment was not performed in this update. Wrangler still requires an authenticated Cloudflare session before fleed.app can be published.
