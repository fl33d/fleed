# fleed

fleed.app is the editorial home of the fleed ecosystem. It introduces three independent products through a shared visual system and their own interface previews.

## products

- **fleed** — portfolio and website creation. Live at https://folio.fleed.app/
- **studeed** — gcse practice, worked explanations and flashcards. Live at https://study.fleed.app/
- **code** — a local-first, multi-model software-development workflow. The current project source is https://github.com/fl33d/fleedai; a public launch URL is not advertised here.

## portal

The portal uses a continuous editorial layout rather than a one-at-a-time product switcher:

- an introductory hero and project index;
- three distinct product sections, each with descriptive context and an interface preview;
- a persistent text-only product dock that scrolls to each section;
- a restrained reading-progress indicator and scroll reveals.

The product previews are authored HTML/CSS examples, not live captures or controls for the production products. They are labelled as interface previews. The fleed preview demonstrates page, style, typography, palette and layout states. The studeed preview demonstrates subject selection, hints and question progression. The code preview communicates the local-first task workflow.

The page uses no generated imagery. The decorative elements and previews are built with HTML and CSS.

## interaction and accessibility

- Product dock links scroll to the relevant section and update their active state.
- The dock supports arrow keys, Home and End.
- Product-preview controls use buttons and expose their current state.
- The hidden idea board remains available after clicking the projects heading five times or using Alt+Shift+B. Notes and drawings are stored in this browser only.
- A skip link, visible keyboard focus and reduced-motion support are included.

All visible portal copy is lowercase.

## local development

Run `npm install`, then `npm run dev`.

The local preview is available at http://localhost:8787.

## cloudflare

The site is a static-assets Worker named `fleed-portal` for https://fleed.app/. It does not replace the Fleedfolio or StudeeD Workers. Production deployment runs on pushes to `main` when the `CLOUDFLARE_API_TOKEN` repository secret is configured.
