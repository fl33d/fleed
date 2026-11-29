# Fleed portal — critical design reviews

Six specialist perspectives were used to challenge the redesign independently. These are authored critique lenses for this project, not claims that six external people were consulted.

## Reviewer 1 — Creative director

**What works:** The warm paper/moss palette and real product captures already give Fleed a calmer identity than a default dashboard. The earlier editorial, Craft archive and hybrid studies have more character than the control-plane study.

**What is weak:** A serif heading plus a grid of rounded cards is not automatically distinctive. It can still look like a template. The project switcher and preview rail need a more purposeful visual relationship.

**Recommendation:** Let real screenshots create the contrast. Use a strong editorial heading and an asymmetric collection composition, but avoid gratuitous shapes, gradients and permanent glass.

**Challenge:** A separate spatial view may be a gimmick for only three projects. Keep it optional and test whether it explains something the index does not.

## Reviewer 2 — Senior product designer

**What works:** Three clear project choices, direct external links and an explicit local-only distinction are understandable. The existing command search and screenshot viewer are useful.

**What is weak:** A featured carousel alone does not make the full project collection obvious. Visitors should not have to discover the rail to know what exists.

**Recommendation:** Present the full collection as a visible section, with card and compact index modes. Reuse the same project records for all views and filters. Let every card provide a direct destination and a source link.

**Challenge:** Avoid filters that exist only to decorate the toolbar. With three projects, filtering should be quick and explainable or removed.

## Reviewer 3 — Interaction designer

**What works:** The existing preview rail is a meaningful point of motion; the screenshot viewer and command palette offer useful, direct interactions.

**What is weak:** Auto-motion becomes irritating if it competes with browsing, continues while the user is interacting, or ignores reduced-motion preferences. Switching a featured project should not feel abrupt.

**Recommendation:** Keep the rail moving slowly, pause on hover and keyboard focus, stop when the document is hidden or a modal opens, and respect reduced motion. Use a brief image/description transition and clear focus states.

**Challenge:** Do not add drag, parallax or scroll choreography unless they materially improve exploration.

## Reviewer 4 — Typography and editorial designer

**What works:** Instrument Serif can add an editorial voice beside Inter's interface clarity. Short project descriptions are better than slogans.

**What is weak:** Earlier iterations used very small supporting text. Tiny status chips and metadata labels can undermine the refinement they are supposed to add. Section codes and slash labels are noise.

**Recommendation:** Use serif only where hierarchy benefits from it. Keep body copy comfortably readable, shorten line lengths, keep titles prominent and remove decorative numbering.

**Challenge:** Do not use empty space as a substitute for composition; balance display type with actual project imagery.

## Reviewer 5 — Frontend design engineer

**What works:** The portal is a lightweight static site. The project data, preview viewer and command palette already exist; the collection can be added without a framework rewrite or dependency.

**What is weak:** Two scripts can drift unless the new views share the existing project-selection behaviour. A visual-only view switch is not acceptable.

**Recommendation:** Use data attributes from the same project records, keep filter and selected states synchronised, use semantic buttons and links, preserve reduced-motion support, and validate narrow layouts and missing images.

**Challenge:** Avoid expensive blur layers, large motion libraries and custom 3D rendering. Real interactions and accessible states are more valuable.

## Reviewer 6 — First-time visitor

**What works:** Real screenshots make it clear these are actual products. Direct links are more useful than a long explanation.

**What is weak:** The visitor should not need to know the internal Fleed roadmap, project nicknames or development setup. A local prototype should not look publicly available.

**Recommendation:** Use plain project names, one-sentence explanations, clear actions and an honest local-only label for FleedAI. Remove decorative labels and jargon.

**Challenge:** The portal must make sense even when a visitor has never heard of Fleed before.

## Productive disagreements and decisions

- **Creative director vs product designer:** the former wants more experimentation; the latter wants the collection immediately scannable. Decision: experiment through asymmetry, typography and imagery, while keeping the project index direct.
- **Interaction designer vs first-time visitor:** the former sees opportunity for spatial interactions; the latter does not want navigation hidden behind novelty. Decision: the relationship map is optional; the default view stays immediately understandable.
- **Frontend engineer vs creative director:** immersive motion could add personality but increase loading and accessibility costs. Decision: use CSS transitions and the existing animation-frame preview rail; no new animation dependency or WebGL.

## Ten-perspective implementation review

This is a first-pass critique, not a claim of complete browser QA.

| Perspective | Current review | Next refinement |
|---|---|---|
| Visual quality | Paper/moss direction is cohesive, but needs more visual rhythm. | Compare asymmetric card spans at desktop and mobile. |
| Originality | The combination is more distinctive than a plain card grid, but still needs careful art direction. | Let real product captures and type do the work. |
| Typography | Serif display type adds character; tiny supporting text is a risk. | Keep body copy readable and remove decorative labels. |
| Layout | Featured preview, moving rail and collection give a clear hierarchy. | Ensure the collection is visible and not buried below the rail. |
| Navigation | Search and anchor navigation already exist. | Keep the index link visible and project actions direct. |
| Interaction | Card, index and relationship views plus filters are wired up. | Verify state synchronisation and empty results. |
| Motion | The existing rail moves and supports pause/reduced motion. | Re-test when dialogs open and when the page is backgrounded. |
| Content | Descriptions and links are grounded in the existing project definitions. | Keep FleedAI clearly local-only; remove filler labels and numbers. |
| Responsiveness/accessibility | Breakpoints, semantic controls and focus states are present. | Run desktop/mobile browser checks and keyboard-only navigation. |
| Technical polish | Static architecture is retained with no new dependency. | Check console errors, asset responses and diff before merge. |

## Not yet verified

The GitHub branch contains the first collection implementation, but visual browser QA, keyboard-only testing, mobile device checks and cross-browser verification are outstanding. The branch has not been merged or deployed.
