# Validation

## Static checks completed

- `node --check public/portal-enhancements.js` — passed.
- `node --check public/project-library.js` — passed after the shared-project-data refactor.
- Static HTML ID scan — 47 element IDs, no duplicates.
- Preview-server checks — both CSS files, both JavaScript files and all three product screenshot assets returned HTTP 200.
- Product and repository links were checked directly:
  - `https://folio.fleed.app/` — HTTP 200.
  - `https://studeed.fleed.workers.dev/` — HTTP 200.
  - Fleedfolio, StudeeD and FleedAI GitHub repositories — HTTP 200.

## Visual checks completed

Firefox headless renders were reviewed at desktop and mobile widths. The checks used the real product captures, not placeholder screenshots.

- Desktop render at 1440px width.
- Mobile render at 390px width.
- Featured project, moving preview rail, toolbar, bento cards and compact layout inspected at both sizes.
- Mobile cards stack cleanly and the collection remains browsable.

## Interaction smoke tests completed

A headless browser smoke test exercised the real controls:

- Three project cards and three relationship nodes render from the shared project records.
- Python technology filter isolates FleedAI.
- Compact index mode shows all three projects.
- Relationship view opens successfully.
- Live filter in relationship view shows Fleedfolio and StudeeD.
- Selecting the FleedAI relationship node updates the featured project.
- FleedAI's duplicate source action is hidden; its remaining action is clearly labelled **View source**.

## Implemented interactions

- Select a project to update the featured screenshot, description and links.
- Continuous preview rail with hover/focus pause, manual controls and reduced-motion support.
- Screenshot viewer with previous/next controls and keyboard navigation.
- Search by project name, description, product domain and technology.
- Project collection views: visual cards, compact index and a simple relationship view.
- Status filters: All, Live and Local.
- Technology filters: React, TypeScript, Python and Cloudflare.
- Selecting a collection item updates the featured project.
- FleedAI is explicitly local-only; it has no public Open action.
- Existing public idea wall and responsive navigation are preserved.

## Still to verify

- Longer manual keyboard-only walkthrough of the complete page.
- Real-device checks on a phone and tablet.
- Cross-browser testing beyond Firefox headless.
- Manual review of screenshot viewer and idea-wall edge cases on mobile.

There is no full end-to-end test suite in this static project yet.

## Release status

This work is on `feat/project-library-views-2026-11-29`. It has not been merged or deployed, and no DNS or production configuration has been changed.
