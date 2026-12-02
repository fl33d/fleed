# Validation

## Automated browser review

The browser review covers the page at 390px, 768px, 1024px and 1440px, including:

- Project grid and authentic screenshot visibility.
- Live, local and other filters.
- Grid/list layout switching and selected control state.
- Fleedfolio and StudeeD public links.
- Code's in-development state and source-only destination.
- Screenshot viewer navigation and Escape dismissal.
- Keyboard search and focus placement.
- Technologies navigation and mobile menu operation.
- No horizontal overflow or uncaught browser errors.

The test writes screenshots and a results file to `visual-review/`.

## Static checks

- `node --check public/portal-enhancements.js`
- `git diff --check`
- Local static responses for `/`, `/portal-enhancements.css`, `/portal-enhancements.js` and the three project captures.

## Release boundary

A passing pull-request review does not deploy the site. Production deployment runs on pushes to `main` when the `CLOUDFLARE_API_TOKEN` repository secret is configured. Confirm the workflow result and verify `https://fleed.app` before describing the design as live.
