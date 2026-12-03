# Validation

## Browser review

The Playwright review checks 390px, 768px, 1024px and 1440px widths for:

- Projects-only entry point and exactly three project rows.
- Typographic dock labels exactly Fleed, studeed and Code; no logo tiles.
- No image elements or old gallery screenshot paths in homepage or interaction script.
- Three distinct abstract placeholder compositions.
- No horizontal overflow.
- Project detail dialog opening and Escape dismissal.
- Correct live destinations for Fleedfolio and studeed; Code remains source-only and marked in development.
- Dock selection and keyboard navigation.
- Hidden board reveal, note editing, browser-local persistence, pan, zoom, drawing and erasing.
- No uncaught browser JavaScript errors.

Screenshots and a results summary are written to visual-review/.

## Release

The production workflow deploys on pushes to main when CLOUDFLARE_API_TOKEN is configured. A green browser review alone does not mean the site is live. Confirm the deploy workflow and check the public page after release.
