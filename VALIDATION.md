# Validation

## Browser review

The Playwright suite checks 390px, 768px, 1024px and 1440px widths for:

- Projects-only portal entry with three direct product links.
- Dock labels exactly Fleed, studeed and Code.
- Fleedfolio and studeed target their current public apps; Code points to its source repository until deployment.
- No old screenshot assets, image placeholders, project-detail modal, portfolio copy, filters or command palette.
- Shared ecosystem stage is visible at desktop and mobile sizes.
- Pointer hover and keyboard focus reconfigure the shared stage.
- Stage responds to pointer position without relying on motion for navigation.
- No horizontal overflow.
- Link targets and focus states, and dock targets at least 44px high.
- Hidden idea board reveal, editing, browser-local persistence, pan, zoom, drawing and erasing.
- No uncaught browser JavaScript errors.

Screenshots and a results summary are written to visual-review/.

## Release

The production workflow deploys on pushes to main when CLOUDFLARE_API_TOKEN is configured. A green browser review alone does not mean the site is live. Confirm the deployment workflow and verify the public page after release.
