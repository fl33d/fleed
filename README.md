# Fleed portal

A compact project workspace for `fleed.app`. This is deliberately a product interface rather than a marketing landing page: compact top bar, workspace sidebar, factual project counts, a searchable project list, deployment states and direct source links.

## Projects shown

- **fleedfolio** — live at `https://folio.fleed.app`; source: `https://github.com/fl33d/fleedfolio`
- **studeed** — live at `https://study.fleed.online`; source: `https://github.com/fl33d/studeed`
- **fleedai** — local development only; source: `https://github.com/fl33d/fleedai`

fleedai is not exposed publicly. Its public domain can be added once the application is ready and protected by Cloudflare Access.

## Preview the alternatives

- `draft-a.html`: light workspace, closest to the Cloudflare dashboard language.
- `draft-b.html`: dark workspace alternative.
- `public/index.html`: selected final, light by default with a working dark-mode toggle.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Cloudflare Workers

This is a separate static-assets Worker named `fleed-portal`. It attaches only the apex hostname `fleed.app` through a Custom Domain. It does not change `folio.fleed.app`, `fleed.online`, or the existing Worker named `fleed`.

```bash
./deploy.sh
```

Wrangler will ask you to authenticate with Cloudflare if needed. The configuration targets the Fleed Cloudflare account. Cloudflare creates the root-domain DNS record and TLS certificate when the Custom Domain is attached.

To create the GitHub repository afterwards, authenticate `gh` and run:

```bash
gh repo create fl33d/fleed --public --source=. --remote=origin --push
```

## Notes

- No external font or image dependencies are required.
- Search, status filters, sidebar collapse, mobile menu and theme switching are client-side.
- Respects `prefers-reduced-motion`.
- Verify the actual Cloudflare deployment after running the deploy script; a successful local preview is not a live deployment.


## Workspace interactions

The selected light workspace includes a project detail panel with captured interface previews for the deployed projects, project-specific stack and feature notes, and a local-only fleedai preview state. It also includes saved projects, list/grid layouts, status filters, sorting, a keyboard command menu (Command/Ctrl+K), and a GitHub activity feed cached in the browser for 15 minutes.

Keyboard shortcuts:
- Command/Ctrl + K: open the command menu
- /: focus project search
- ?: open the command menu
- Esc: close dialogs and overlays

Project status is intentionally not presented as real-time uptime monitoring. fleedai is marked local-only; its planned ai.fleed.app address is not shown as active.
