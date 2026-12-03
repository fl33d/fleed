# Validation

## Browser review

The Playwright review checks 390px, 768px, 1024px and 1440px widths for:

- Projects-only portal entry point with one selected product stage.
- Stage art visible at rest.
- Text-only dock labels exactly Fleed, studeed and Code.
- No duplicated project list, case-study dialog, old gallery screenshot paths or old image elements.
- Direct Fleedfolio and studeed destinations; Code remains source-only and marked in development.
- Dock active state and click, arrow, Home and End keyboard navigation.
- No horizontal overflow and a usable stage at all tested widths.
- Hidden board reveal, note editing, local persistence, pan, zoom, drawing, erasing and no uncaught browser JavaScript errors.

Screenshots and a results summary are written to visual-review/.

## Release

A passing browser run validates mechanics and responsive behavior, not taste. Review the actual screenshots and the design/UX council notes before merging. Production deployment only runs after a push to main when CLOUDFLARE_API_TOKEN is configured.
