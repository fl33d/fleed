# Fleed — ecosystem portal design review

## Product definition

Fleed.app is the entry point to an ecosystem of independently usable products. It is not a personal portfolio, client-work portfolio or agency showcase. The primary job is to help a returning visitor recognise and launch the right Fleed product quickly.

## Design council — separate review passes

### Product and information architecture

**Finding:** A project detail modal creates an unnecessary inspection step between the visitor and the product. That is appropriate for a portfolio case study, not for an ecosystem launcher.

**Decision:** The three project names are direct links, and the dock is a second, compact route to those same destinations. Each launches in a new tab so fleed.app remains available as the app switcher. Code links to its source repository until the public app is deployed; this is stated in accessible link text and repository documentation, not as a fake live destination.

### Art direction

**Finding:** A bare typographic list with hidden hover images looks unfinished at rest; a set of isolated image cards reads like a portfolio grid. Neither communicates that the products belong to one ecosystem.

**Decision:** Use one continuous visual stage. At rest, it contains a composed abstract cluster made from the three product material languages. Hover or keyboard focus reconfigures the same stage into a project-specific composition. Keep it as artwork, not a fabricated product screenshot.

### Interaction and motion

**Finding:** A dock with an active selection pill implies an in-page tab state, while this dock launches other apps. The old scroll-based selected item could also highlight the wrong product on short mobile screens.

**Decision:** Remove the active indicator and scroll tracking. The dock consists only of the names Fleed, studeed and Code. Use brief hover/focus feedback and a pointer-responsive stage; no continuous animations, custom cursor, parallax scroll hijacking or compulsory transition.

### Accessibility

- Project links are semantic anchors and work with pointer, keyboard and assistive technology.
- The stage is decorative and hidden from the accessibility tree; the project names remain the meaningful controls.
- The dock targets are at least 44px high, with visible focus styles.
- Keyboard focus reveals the same visual stage as pointer hover.
- Reduced-motion settings remove entrance and pointer movement.
- External links open in a new tab with rel=noopener noreferrer.

### Implementation and performance

Use CSS artwork and transforms rather than a heavyweight 3D runtime. There are no remote image dependencies or stale gallery screenshots. The hidden idea board remains browser-local. The shared stage changes only in response to input and is otherwise still.

## References and research

- **Mohammed Natsha — natsha.me:** the indexed site positions itself around building interactive applications and groups technical capability into clear domains such as Backend, Cloud & DevOps, and Frontend & Design. Its relevance here is product/engineering credibility and purposeful grouping, not a template to copy. https://natsha.me/
- **Rauno Freiberg — rauno.me:** a concise identity, compact navigation and a simple projects index show that personality can come from typography and interaction craft rather than extra sections. https://rauno.me/ and https://rauno.me/projects
- **Rauno — Web Interface Guidelines:** recommends restrained, immediate motion, explicit focus states, keyboard navigation for sequential lists, and avoiding motion on frequent low-novelty actions. https://interfaces.rauno.me/
- **Rauno — Invisible Details of Interaction Design:** motion should follow user intent, preserve spatial consistency, and remain interruptible. https://rauno.me/craft/interaction-design
- **Rauno — Novelty:** save conspicuous novelty for occasional moments; repeated interactions should feel quick rather than performative. https://rauno.me/craft/novelty
- **Obys Experiment Space:** an example of a distinct visual world with strong atmosphere and a memorable typographic frame. Borrow the confidence, not the desktop-only behavior or its branding. https://experiment.obys.agency/
- **Gil Huybrecht:** an example of using the project presentation itself as an interactive surface. Adapt the pointer-aware reveal in a contained way. https://gilhuybrecht.com/
- **Awwwards — Featured Projects:** the featured-project pattern uses a straightforward list with a contextual media preview, making the work discoverable without turning the page into a grid of cards. https://www.awwwards.com/inspiration/thumbnail-submission-64eb20ff04248079417609
- **Awwwards — Project List to Project Page:** a compact list establishes clear project navigation and selection. https://www.awwwards.com/inspiration/project-list-to-project-page-design-is-funny
- **Webflow — Smooth interactions:** highlights Macaspac Studio's hover preview on a project list and Ordinary Folk's small interactions that add personality without overwhelming the page. https://webflow.com/blog/february-2023-projects
- **Apple Human Interface Guidelines — Motion:** custom motion should be purposeful, brief, precise, optional and responsive to the user's actual gesture. https://developer.apple.com/design/human-interface-guidelines/motion
- **Apple Human Interface Guidelines — Design principles:** clear hierarchy, familiarity, consistent feedback, accessibility and focused simplicity. https://developer.apple.com/design/human-interface-guidelines/design-principles
- **W3C — WCAG 2.2:** provides the accessibility baseline for keyboard operation, focus appearance, reflow and target size. https://www.w3.org/TR/WCAG22/

## Placeholder art direction

- **Fleedfolio:** layered editorial paper and print-like planes.
- **studeed:** calm learning geometry, cool paper and warmer points of focus.
- **Code:** dark system planes, fine grid and muted signal paths.
- **Ecosystem rest state:** combine these three materials into one composed field. This reinforces that the products are related without inventing a logo.

All of these are temporary CSS artwork. They are not current product screenshots.
