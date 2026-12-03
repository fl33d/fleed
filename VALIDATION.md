# fleed portal — validation

## browser review

the playwright review covers 390px, 768px, 1024px and 1440px viewports and checks:

- lowercase portal title, product names, dock labels and launch actions.
- no category or development-status labels.
- no generated image elements or references to old gallery screenshots.
- one active product preview and two peripheral, blurred preview layers.
- product switching through the dock and previous/next controls.
- dock arrow-key navigation and active-state updates.
- fleed preview page, style, typography, palette and layout controls.
- studeed preview subject and workspace controls, hint reveal and question cycling.
- code preview file selection and assistant-panel toggle.
- pointer parallax, layered glass blur and ambient motion.
- no horizontal overflow and no off-screen dock at supported viewport sizes.
- hidden infinite idea board, local note persistence, panning, zooming, drawing and erasing.
- no uncaught browser javascript errors.

screenshots and a test summary are written to visual-review/.

## release

the browser review validates interaction mechanics and responsive constraints. it does not replace visual review. inspect the screenshots from the workflow artifacts before merging.

production deployment runs on a push to main when the cloudflare deployment credential is configured.
