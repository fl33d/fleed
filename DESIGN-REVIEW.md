# Fleed portal design review

## Direction

Fleed is the public project index, not a personal portfolio, product dashboard or app workspace. Its job is to show the actual projects clearly and lead visitors to the products or their source repositories.

The selected direction is a quiet editorial index: cool paper and ink, one neo-grotesk family, strong display typography, a deliberate grid, precise hairline borders and authentic project captures. The project imagery supplies colour; the surrounding interface remains restrained.

## Interaction rules

- Keep project browsing static and selectable. No autoplay carousel, automatic scrolling or attention-seeking animation.
- Use a small set of useful controls: status filters, grid/list view, keyboard search and the real screenshot viewer.
- Keep every project link honest. Live projects link to their current public hostname; projects still in development link to source instead of showing a fake public launch button.
- Preserve the actual app captures. Do not generate mock browser windows or invented interface previews.
- Keep the idea wall available, but visually subordinate to the projects.

## Current project data

- Fleedfolio — live at `folio.fleed.app`.
- StudeeD — live at `study.fleed.app`.
- Code — in development; source is `github.com/fl33d/fleedai`. No public app URL is shown until one is actually deployed.

The old `ai.fleed.app` hostname must not appear in the public portal. The Code card uses the current local-workspace capture, not a claim that Code has shipped.

## Visual references

The direction borrows the discipline of current portfolio indexes: typography carries the hierarchy, project work is shown with real imagery, and controls stay quiet. Awwwards' current portfolio collection spans editorial lists, image-led grids and minimal project indexes. Webflow's 2026 trend analysis similarly describes a shift toward more human, deliberately crafted sites rather than generic patterns. These are references for craft and hierarchy, not templates to copy.

## Responsive and accessibility requirements

- Check 390px, 768px, 1024px and 1440px widths.
- No horizontal overflow.
- Keyboard-operable filters, layout toggle, search and screenshot viewer.
- Correct selected/expanded states on controls.
- Honour reduced-motion and reduced-transparency preferences.
- Keep the original project screenshots crisp and correctly proportioned.
