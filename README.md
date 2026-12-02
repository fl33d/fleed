# Fleed

The public project index for [fleed.app](https://fleed.app).

A concise, editorial catalogue of the software projects being built across Fleed. The page uses real product captures, direct project links and a compact technologies index.

## Projects

- **Fleedfolio** — portfolio editor, live at [folio.fleed.app](https://folio.fleed.app); [source](https://github.com/fl33d/fleedfolio)
- **StudeeD** — browser-based learning platform, live at [study.fleed.app](https://study.fleed.app); [source](https://github.com/fl33d/studeed)
- **Code** — AI-assisted development environment, currently in development; [source](https://github.com/fl33d/fleedai)

Code is not presented as a public hosted service while it is still in development. Its current capture is from the local project workspace; there is no public app link yet.

## Interaction

- Filter projects by All, Live, Local or Other.
- Switch between grid and list layouts.
- Open authentic product captures in the screenshot viewer.
- Search by project name, description, status or technology with / or Ctrl/Cmd + K.
- Browse the public idea wall; posting opens the repository's GitHub issue template and requires a GitHub account.

## Design

The portal is an editorial project index, not a dashboard or the Fleedfolio editor. It uses a cool ink-and-paper palette, strong typography, deliberate alignment, fine borders and real product screenshots. Project navigation is static and selectable; there is no autoplay carousel or decorative motion.

## Local development

Run `npm install`, then `npm run dev`.

The local preview is available at http://localhost:8787.

## Cloudflare

The site is configured as a separate static-assets Worker named `fleed-portal` for the apex hostname `fleed.app`. It does not replace the Fleedfolio or StudeeD Workers.

Authenticate Wrangler before deploying:

```sh
./deploy.sh
```

A branch or merged source change is not a production deployment. The production workflow deploys on pushes to `main` when the `CLOUDFLARE_API_TOKEN` repository secret is configured; otherwise its credential check skips deployment.
