# Fleed — ecosystem portal design review

## Product framing

Fleed.app is the front door to a family of products. It is not a personal portfolio, agency site, or case-study archive. Its job is to make the ecosystem legible and get a visitor into the right product with as little friction as possible.

The first screen keeps the requested Projects entry point. One product is active at a time. The text-only dock is the sole project selector; the stage identifies the selected product and provides its direct destination. This removes the duplicate list + dock and the portfolio-like detail modal.

## Reference research

### natsha.me

The current site introduces Mohammed Natsha as a full-stack developer, then uses substantial project imagery and contextual project content to show the breadth of real applications. Its current page also has career and skills content. What is useful for Fleed is the confidence of letting actual product work carry visual weight, and showing that distinct products need distinct visual evidence. Career history, testimonials, skills catalogues and portfolio narrative are not appropriate for this portal.
https://natsha.me/

### Rauno Freiberg

The current homepage is a concise typographic identity with a compact route to Craft, History of Software Design, Projects and Field Notes. Its project index is direct. In 2026 reference captures, the homepage also used an oversized horizontal canvas, a single vivid geometric circle, a fine progress ruler and a visible next-card edge. The transferable ideas are a strong focal point, one memorable visual gesture, spatial continuity and restrained navigation — not copying a personal-portfolio carousel or branding.
https://rauno.me/
https://rauno.me/projects
https://rauno.me/craft

### Rauno — interaction design and novelty

The interaction-design essay studies familiar gestures, spatial consistency, interruptibility and feedback. The novelty essay makes the practical point that repeated controls should remain familiar, with an unusual moment used sparingly. This portal therefore uses an ordinary text-labelled product switcher with one moving selection surface, and reserves the more distinctive scene change for an explicit product selection.
https://rauno.me/craft/interaction-design
https://rauno.me/craft/novelty

### Awwwards project-list patterns

Awwwards' project-list references show that a small typographic selector can reveal a large image preview without needing a grid of cards. This is useful as a mechanism, but Fleed's selector is a portal dock rather than a portfolio work list. The artwork is visible in the stage at rest so the first viewport does not feel empty.
https://www.awwwards.com/inspiration/projects-list-thomas-le-corre
https://www.awwwards.com/inspiration/project-hover-preview-mike-wilcock
https://www.awwwards.com/inspiration/list-image-hover

### Apple Human Interface Guidelines

Apple's motion guidance says to use motion purposefully, keep feedback brief and precise, and let people interrupt or avoid motion. Fleed uses motion only when the active project changes or when the pointer directly interacts with a scene or dock. Reduced-motion and reduced-transparency preferences are supported.
https://developer.apple.com/design/human-interface-guidelines/foundations/motion

### Craft

Craft's floating tool surfaces and Rauno's SwiftUI Dock / Bezel Dock explorations are reference points for tactility and a clear active state. Fleed uses a typographic dock rather than imitating app icons.
https://www.craft.do/
https://rauno.me/craft

## Council review

| Perspective | Review finding | Design decision |
|---|---|---|
| Product / ecosystem | A portfolio page asks visitors to inspect work; a product portal should help visitors enter products. | Direct launch link in the selected-product stage; Code routes to its source while it is in development. |
| Information architecture | A vertical project list plus a duplicate dock repeats the same navigation twice. | One selector only: the dock. |
| Visual direction | The previous version had a blank resting viewport because art appeared only on hover. | Keep a large, distinct abstract scene visible by default. |
| Interaction design | The dock should feel tangible but not make a common action slow. | One active pill, subtle proximity response, brief stage transition and no command palette. |
| UX / accessibility | Hover-only discovery and inconsistent active states break touch and keyboard use. | All products selectable by click, focus, arrows, Home and End; visible selected state; stage action always visible. |
| Responsive design | At 390px, artwork and product action must both remain visible without horizontal scroll. | Stack stage copy and visual, retain text dock, respect safe-area inset. |
| Implementation | Old screenshots can silently misrepresent current product UI. | No old gallery screenshot references remain; use clearly abstract, original CSS placeholders until current captures exist. |

## Placeholder art direction

The stage art is temporary, original CSS artwork:
- **Fleedfolio:** warm editorial paper, stacked pages and tactile layers.
- **studeed:** cool blue learning geometry with warm accents.
- **Code:** dark system surfaces, grid and fine signal arcs.

These visuals are atmosphere and product differentiation, not fake screenshots. They do not claim to show the current applications.

## Interaction contract

- The first screen is Projects + one selected product + one launch action.
- The text dock contains exactly Fleed, studeed and Code.
- Selecting a dock label updates the stage and the selected state; clicking the stage action opens the selected destination.
- Code remains marked in development and links to source only.
- No automatic carousel, auto-advancing content, command palette, search, filters, card grid, case-study modal or portfolio-only sections.
- The infinite idea board remains hidden behind five clicks on Projects and persists locally in the current browser.
- Respect prefers-reduced-motion and prefers-reduced-transparency.
