# fleed.app — editorial redesign notes

## Reference direction

The Natsha portfolio uses an identity-led opening followed by a career narrative, image-led project presentations, grouped skills and supporting content. Fleed adapts that editorial sequence to a product ecosystem: an identity-led introduction, three substantial product stories using the repository's actual captures, then a grouped technology section.

This is not a personal portfolio, so the page does not invent employment history, testimonials, client outcomes, or social proof. Each product section is factual and links to the real destination or source repository.

The public text index for natsha.me was available, but its page could not be rendered by the available reader during this pass. hamood.uk was also inaccessible to the reader. The shared Hamood signature therefore follows the existing project design record: ink/paper contrast, quiet editorial typography, deliberate grid alignment, cool neutral highlight, hairline borders, restrained glass, and motion that clarifies state. No claim of pixel-identical reproduction is made.

## Content sources

- fleed: fleedfolio README — portfolio editing, preview, publishing, React/TypeScript/Cloudflare stack.
- studeed: studeed README — GCSE practice, worked support, local progress and browser technology.
- code: fleedai README — AI-assisted development, multi-model orchestration, React/Vite, FastAPI, LangGraph, PostgreSQL and pgvector.
- Product imagery: existing repository captures under public/previews/gallery.

## Design decisions

- Replaced the old three-dimensional CSS product mockups with real product captures.
- Replaced the single-product switcher and preview dock with three editorial project entries.
- Alternated image and copy placement to create a clear reading rhythm.
- Added grouped technology rows sourced from the individual project READMEs.
- Kept the actual project URLs, screenshot viewer, keyboard search and private local idea board.
- Code links only to its public source repository; no code.fleed.app launch link is shown.
- Kept the ink/paper/cool-slate palette and system Apple-style typography.
- Kept motion limited to small hover and dialog transitions, with reduced-motion support.

## Verification

The browser-review workflow is configured to run on this design branch and upload screenshots at 390, 768, 1024 and 1440 pixels. A design is not release-ready until the browser run completes and the screenshots are visually inspected. Production deployment remains separate and untouched.
