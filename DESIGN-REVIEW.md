# fleed ecosystem portal — design review

## product intent

fleed.app is the shared entry point to three independent products: fleed, studeed and code. It should make all three discoverable immediately while giving each one a distinctive presentation. It is an editorial product index, not a personal portfolio, dashboard or generic SaaS directory.

The portal preserves these destinations:

- fleed → https://folio.fleed.app/
- studeed → https://study.fleed.app/
- code → https://github.com/fl33d/fleedai (source repository; no live code.fleed.app destination is advertised)

## reference study

The visual direction draws from several references, each for a different purpose. Observations below are limited to what was readable on the live public pages during this review; detailed pointer and mobile behaviour still requires browser inspection.

### natsha.me

Primary user-requested editorial reference. The automated page reader returned empty content during this pass, so this document does not claim specific observed transitions or responsive details. Its role in the brief is editorial composition, typography, whitespace, section rhythm and personality. Inspect it directly in a full browser session before treating any interaction pattern as verified.

Reference: https://natsha.me/

### rauno.me

The public page exposes sections for Devouring Details, Craft, History of Software Design, Projects and Notes. Its six repeated principles are “Make it fast”, “Make it beautiful”, “Make it consistent”, “Make it carefully”, “Make it timeless” and “Make it soulful”. The transferable lesson is to treat consistency, detail and quality as design requirements, not decoration.

References:
- https://rauno.me/
- https://rauno.me/craft/depth
- https://rauno.me/craft/interaction-design

### hamood.uk

The page presents Fleedfolio, FleedAI and StudeeD as project entries with descriptions, technical context and direct source/live links. It also uses a monospace terminal treatment as a visual anchor. The portal adapts the idea of pairing a product explanation with a credible interface preview, while avoiding invented screenshots and status labels.

Reference: https://hamood.uk/

### linear.app

The public homepage uses product-interface examples to explain planning, activity, AI workflows and building/reviewing/shipping. The design language keeps navigation and secondary controls restrained so the product activity remains the focus. The portal adapts interface-led storytelling without copying Linear's app chrome.

References:
- https://linear.app/
- https://linear.app/now/behind-the-latest-design-refresh

### vercel.com

Vercel's platform page groups capabilities into clear product families and demonstrates how the platform supports websites, apps, backends and agents. The transferable lesson is to explain an ecosystem through relationships between real capabilities rather than a list of disconnected product cards.

Reference: https://vercel.com/platform

### raycast.com

Raycast's public site presents focused product capabilities through interface-led demonstrations. Its content and documentation emphasise speed, simplicity, ergonomics and keyboard interaction. The portal uses a small keyboard-accessible product dock rather than turning the whole site into a command palette.

References:
- https://www.raycast.com/
- https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast

### awwwards.com

Awwwards' public gallery provides a broad research source for original composition, typography, portfolios, interactions and motion. It is a discovery source, not a style template. No award is claimed for the Fleed portal.

Reference: https://www.awwwards.com/websites/

## chosen direction — editorial index

The page uses a clear opening statement and a numbered project index, followed by three vertically connected product sections.

The compositions are deliberately different:

- **fleed:** explanatory copy beside the portfolio-editor preview.
- **studeed:** heading and description share a row above a full-width three-column learning interface.
- **code:** the development-workflow preview leads, followed by its explanatory copy.

A shared type system, page gutter, border language, surface treatment and motion vocabulary connect the sections. The product previews keep their own visual character.

The page avoids a persistent dashboard shell, generic card grid, generated images and fake product screenshots. Preview controls only demonstrate local illustrative states; they do not claim to control the real applications.

## studeed alignment

StudeeD is designed as a deliberate three-column workspace: sidebar, main question area and supporting progress/facts. The three columns share a minimum height and stretch across the same grid row. At mobile widths, the side panels are removed from the narrow preview and the question area becomes the focus.

The outer heading/description row and preview share the same page container and left alignment. This corrects the previous composition where the preview could appear detached from its text.

## review lenses

The implementation was reviewed against these independent disciplines:

- editorial design: hierarchy, page rhythm and alignment;
- product design: product clarity and direct destinations;
- interaction design: meaningful state changes and keyboard access;
- frontend engineering: maintainable structure and responsive CSS;
- accessibility: semantic controls, visible focus and reduced motion;
- critical review: remove generic or unsupported UI.

These are review lenses applied during implementation, not a claim that separate external agents or model instances collaborated.

## remaining visual verification

A real browser review at 390px, 768px, 1024px and 1440px is required before merge. Screenshots and results are produced by the Playwright workflow in `visual-review/`. Live pointer-motion behaviour on the reference sites was not fully verified during this pass.
