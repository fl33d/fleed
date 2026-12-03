# fleed portal — validation

## automated browser review

The Playwright workflow runs against the actual static portal and checks:

- all three product sections and their real destinations;
- lowercase visible copy and removal of the old category/status descriptors;
- persistent product navigation and active-section state;
- fleed preview page, style, typography, palette and layout controls;
- studeed subject selection, hint reveal and question progression;
- code file selection and workflow-panel behaviour;
- the hidden idea board, note creation and browser-local persistence;
- horizontal overflow at 390px, 768px, 1024px and 1440px;
- alignment of the StudeeD heading/preview and workspace columns;
- reduced-motion behaviour and browser console/request errors.

Full-page screenshots and a machine-readable summary are written to `visual-review/` and uploaded as the `fleed-index-browser-review` workflow artifact.

## manual review still required

A successful automated run is not a substitute for examining screenshots. Before merge, inspect each viewport, confirm that no preview is clipped or visually cramped, and check that the page remains clear when motion is reduced.

## release

The browser-review workflow runs on pull requests and pushes to `main`. Production deployment runs on pushes to `main` when the `CLOUDFLARE_API_TOKEN` repository secret is configured. A pull request does not deploy to production.
