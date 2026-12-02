# Fleed ecosystem — Hamood signature design review

**Date:** 29 November 2026  
**Target:** `https://fleed.app`  
**Base checkpoint:** `81a8294ed6ce607b6074c6bf3a757e6e512a3ae5`  
**Branch:** `design/hamood-signature-2026`

## What this site is

Fleed is the public project index, not the portfolio builder. It presents the projects and links people to the actual products. The verified current routes are:

- `fleed.app` — this project index.
- `folio.fleed.app` and `fleed.online` — the same Fleedfolio editor deployment.
- `study.fleed.app` — Studeed.
- `code.fleed.app` — the planned destination for Code; it is not a public service yet.

Code is still in development. The public index may show an explicitly labelled local development capture, but must not offer a public app link until the product is actually deployed.

## Shared Hamood signature

Use Hamood's visual language as the family resemblance, not as a page template: ink/paper contrast, quiet editorial typography, deliberate grid alignment, cool neutral highlight, precise hairline borders, restrained glass, soft ambient blur, and motion that clarifies state. Keep the original project's real screenshots and existing interactions.

Core tokens: `#09090b` ink, `#111114` soft ink, `#19191d` raised ink, `#f7f7f8` white, `#f0f0f2` paper, `#dedee2` light grey, `#a6a6af` muted, `#73737d` subdued, `#a7abc2` cool highlight. Use thin borders and the Hamood easing curve `cubic-bezier(.22,.72,.2,1)`. Do not force dark panels over every image: product screenshots must remain genuine.

## Three drafts reviewed

### Draft A — Ink index (selected)
A quiet, high-contrast project index. One featured project occupies the main stage; its real product capture is paired with a strong title, short factual description, compact stack and clear source/open links. Other projects become a calm horizontal or grid index. The header is a thin frosted glass strip; the background carries only a faint aligned grid and soft edge lighting. The site feels related to hamood.uk without duplicating its personal-portfolio hero.

**Why it wins:** the project itself stays central; the page is easy to scan; it supports real screenshots, private labels and responsive navigation.

### Draft B — Worker control plane (rejected for this site)
A dense service dashboard with resource columns, operational status and event history. This is a better direction for Code, where live orchestration state exists. It would make a project catalogue feel falsely operational and invite fabricated usage metrics here.

### Draft C — Motion gallery (kept as a limited interaction reference)
A large image-first gallery with a continuous rail and full-screen viewer. It showcases real product UI well, but constant motion can compete with reading and is less useful on touch/reduced-motion devices. Keep the viewer and optional rail movement; make selection, not autoplay, the primary interaction.

## Implementation rules

- Preserve authentic screenshots, project names, live/source links, screenshot viewer, search, keyboard command menu, saved-project controls and idea wall.
- Keep private/local FleedAI labelled as private; never add an ordinary public Open button for it.
- No fake deployment badges, request counts, users, popularity, build states, performance metrics or social proof.
- Don't replace project screenshots with invented browser frames.
- Prefer selectable project tabs and a static/reduced-motion rail over motion that runs continuously.
- Preserve all routes, issue-wall behaviour and external links.
- Check 390px, 768px and 1440px layouts, keyboard focus, modal focus/escape handling and reduced motion before release.

## Review decision

The implementation branch adds the Hamood signature as a visual layer over the existing portal stylesheet. It does not change the portal's data, screenshots, navigation model, domain, Worker configuration or deployment. The source branch is not a live deployment.

## Iteration cycle 2 — research-informed direction

**New draft: Draft D — Editorial index with a changing mark.**

The first design pass changed the palette but did not prove that the feature image, project rail, search, or dialogs were balanced at the actual target widths. Draft D keeps the product index distinct from the personal portfolio: the selected project is the story, not another oversized personal hero.

- Let the real featured screenshot carry visual weight; pair it with a concise editorial title, accurate one-paragraph summary, and compact technology/source/live links.
- Make the archive rail calm and intentionally selectable. Motion should stop naturally and not run as an attention trap.
- The active project tab gets one small morphing star-state marker. It changes shape when the selected project changes; no additional floating cursor, sparkle or generic icon badge.
- Use a soft paper/ink family with cool slate as the only decorative accent. Project screenshots retain their original colour.
- The search and preview viewer should feel like the same material system as Hamood's glass navigation, while remaining readable on both light and dark overlays.
- Keep FleedAI labelled private/local. Never make its protected hostname appear like an ordinary public product entry.

### Critique and required review

Reject a full Worker dashboard for this site: it is a catalogue and does not own real request/error telemetry. Reject a continuously moving carousel as the primary navigation. Validate real screenshots at 390/768/1440px, modal focus/escape, keyboard selection, reduced motion and image aspect ratios.

Reference synthesis: [Awwwards SOTD index](https://esirop.github.io/awwwards-sotd-index/), [Davide Perozzi portfolio](https://www.awwwards.com/sites/davide-perozzi-portfolio), [Google Material 3 Expressive research](https://design.google/library/expressive-material-design-google-research), [Apple HIG design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles).


## Shared aesthetic, product-specific interactive UX

The Fleed ecosystem shares **Hamood's visual identity**, not a single interaction template. The common signature is the ink/paper palette, editorial typography, deliberate grid, restrained Apple-inspired glass on functional layers, ambient detail, precise icon language and the small star-to-shape state motif. That is the part to recognise across the ecosystem.

The user experience must remain native to each product's actual job. Fleedfolio is a canvas/editor with an immersive dock and contextual shelves; Studeed is a guided learning environment with unit paths, retries, worked support and focused sessions; Code is an AI-assisted development environment with multi-model collaboration and software delivery workflows; Fleed is an editorial project index. Never add a shared sidebar, dock, dashboard, command palette or workflow simply for visual consistency. Each visible interaction must help the product's real user task, respond clearly to input, and work with keyboard, pointer and touch where appropriate.

**Interactive does not mean noisy.** A useful interaction has an understandable state, a clear response, a way to reverse or recover, and a reduced-motion fallback. The star is a restrained active-state instrument that can morph into a related shape; it is not a universal logo, a sparkle trail or a substitute for a text label. Use richer interactions where they improve the workflow, not decorative animation on every surface.
