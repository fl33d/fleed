# Fleed portal — design review

## Why the previous direction was rejected

The previous design treated Fleed like a marketing launch page. The oversized editorial headline, repeated positioning statements, decorative orbit, invented interface previews and long scrolling sections competed with the actual purpose: finding and opening projects. It also used a visual language too far from the Cloudflare product references discussed in the design reviews.

## Draft A — light workspace

- White application canvas with a restrained grey navigation rail.
- Compact top bar with a three-line navigation control, workspace label, search and theme control.
- Overview heading and factual deployment summary.
- Project rows show type, status, domain/environment, stack and direct actions.
- Strongest match for the Cloudflare dashboard reference: clear hierarchy, thin borders, compact controls and neutral surfaces.

## Draft B — dark workspace

- Same product-console information architecture in a dark palette.
- Stronger contrast and a more technical atmosphere.
- Useful as an alternate appearance, but denser and less immediately readable as the default portal.

## Final selection

The final uses Draft A's information architecture and light default theme. A user-controlled dark theme is included, so the darker option remains available without making it the default. The final removes marketing slogans, oversized hero copy, ornamental graphics, decorative project mockups, duplicate links and forced branding.

## Content accuracy

- `fleedfolio`: marked live at `folio.fleed.app`; direct source link to `fl33d/fleedfolio`.
- `studeed`: marked live at `study.fleed.online`; direct source link to `fl33d/studeed`.
- `fleedai`: marked in development and local-only; no public app link is exposed. Source link to `fl33d/fleedai`.
- Summary counts are derived from the three listed projects and their current statuses.

## Interaction checks

- Search by project name, type, stack or domain.
- Filter all/live/in development.
- Collapse sidebar on desktop and open it as a drawer on mobile.
- Theme toggle persists locally.
- `/` focuses project search; Escape closes the mobile drawer.
- Tested at 320, 390, 560, 820, 1024, 1280, 1440 and 1920 px widths with no horizontal overflow.
- Reduced-motion preference is respected.

## Deployment boundary

The package defines a separate Cloudflare Worker named `fleed-portal` and attaches only the apex custom domain `fleed.app`. It does not edit the existing Worker named `fleed` serving fleedfolio or its `folio.fleed.app` custom domain. A successful deployment still needs an authenticated Wrangler session on the user's machine.


## Interaction refinement

The final workspace now includes:
- Project details in an accessible side-sheet with Overview, Preview, Stack & links, and Activity tabs.
- Real embedded previews for the current public portfolio Worker and the studeed Worker fallback; fleedai is explicitly local-only and is never represented as a public service.
- Pinned projects persisted in local storage, with a Saved section and Pinned filter.
- Search, status filters, list/grid layouts, and sorting.
- Command palette with keyboard navigation and quick navigation / project actions.
- GitHub commit activity fetched on demand from the four public repositories, cached locally for 15 minutes, with graceful failure handling.
- Keyboard shortcuts and reduced-motion-compatible existing design.

No pretend uptime monitor or false public fleedai link was added.
