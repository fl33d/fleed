# Fleed portal — design research

## Product context

Fleed.app is the public home for a small collection of independent projects. It is not the application shell for those products.

- **Fleedfolio** is the portfolio builder and publishing product.
- **FleedAI** is a separate AI workspace. It is local-only in the current state and must never be presented as a public service.
- **StudeeD** is a separate learning project.

The portal should make it easy to understand what each project does, inspect a real product capture, and follow the correct product or source link. Shared presentation does not imply shared application architecture.

## Constraints carried forward from earlier reviews

- Fleed.app remains the first priority until the portal is genuinely finished.
- Preserve the current project and its working code; improve it rather than replacing infrastructure.
- No deployment, DNS changes, production configuration changes, paid services or unnecessary dependencies without explicit approval.
- Keep the projects independent. Do not turn the portal into a combined dashboard.
- Keep the plain-text Fleed wordmark. No initial/lettermark logo, arbitrary avatar, sparkle branding or decorative identity mark.
- Keep the Browse/preview rail visibly moving, with pause controls and reduced-motion support. This was a specific earlier functional complaint.
- Avoid generic AI dashboard patterns, over-large empty hero areas, tiny typewriter-style text, arbitrary labels and filler copy.
- Do not copy another site's visual identity. Study the reason its design works and reinterpret it.
- The user disliked the Doug Finke reference; it is explicitly excluded.
- Preserve the warm paper, deep ink and moss/green direction where it helps. Glass/blur should be selective and functional, not a coating applied to every panel.

## First research pass

### Supernotes — information structures, not a visual clone

Source: https://supernotes.app/alternative-to-craft/

The page describes a family of views and behaviours: graph navigation, multi-column/broadsheet layout, tags that filter a working view, multi-selection, tables, daily views, pinned cards and universal search. The key takeaway is not “make Fleed look like a notes app”. It is that one collection can be explored through different useful mental models without duplicating or fragmenting its underlying information.

**Useful for Fleed**
- A compact index for scanning names and descriptions quickly.
- A visual collection for seeing real product interfaces.
- A simple relationship view that clarifies the shared umbrella while keeping each product separate.
- Search and filters that actually operate on the same project records.

**Reject**
- Note-taking metaphors, fake folders, fake tasks, fake activity feeds and anything that implies the portal is a workspace for editing the products.

### Lapa Ninja — real product landing pages

Source: https://www.lapa.ninja/category/productivity/

Lapa's productivity collection is useful because it spans multiple visual personalities rather than prescribing one SaaS template. Its current first page includes Proof, Cosmos, Cofounder, Linear, Interlude, Sunflower, Superhuman, Cora, Monologue, Portal, Craft, Cobot and Cluely. The archive also lets reviewers inspect complete pages, video recordings, design versions and section categories—not only a hero screenshot.

Selected page-level research:
- **Cofounder:** https://www.lapa.ninja/post/cofounder-2/ — an agent product presented with a deliberately retro visual character. Useful as evidence that a focused product identity can be more memorable than a generic gradient SaaS aesthetic. The retro/agent visual language is not appropriate to copy wholesale.
- **Proof:** https://www.lapa.ninja/post/proof-2/ — describes a document editor for people and agents, with a green/black/white palette and a variable sans. Useful for clear product explanation and restrained contrast.
- **Cosmos:** https://www.lapa.ninja/post/cosmos-2/ — a discovery-oriented product entry; useful to keep in the discovery/collection reference set.
- **Tines:** https://www.lapa.ninja/post/tines-3/ — a product/automation entry useful for examining how a technical product presents capability without turning the page into a conventional admin dashboard.
- **Portal:** https://www.lapa.ninja/post/useportal/ — a freelance toolkit with a different tone from the minimal SaaS examples.

**Useful for Fleed**
- Vary the composition to fit the content. A featured product, the collection and a compact source list do not all need to be rendered as identical cards.
- Use real screenshots as the visual material; do not fabricate interfaces or put filenames in the UI.
- Give the page rhythm through contrast, layout and image scale—not decorative badges or arbitrary numbering.

**Reject**
- Conversion-focused sales sections, testimonials, pricing tables, trust logos and marketing copy. Fleed is a project portal, not a subscription landing page.

### Stripe — hierarchy and product storytelling

Source: https://stripe.com/

The live site uses a clear primary navigation, short product-level explanations, and a sequence of product/use-case demonstrations. Different sections have different compositions, but navigation, typography and spacing make them feel like one system. The strongest lesson for Fleed is the consistency of the underlying design decisions—not Stripe's fintech palette or its specific hero.

**Useful for Fleed**
- A clear hierarchy between the portal title, each product name, its explanation and the action.
- Consistent interaction states across different compositions.
- Real interface captures as proof of the product rather than abstract decoration.
- Restrained use of surfaces, outlines and motion.

**Reject**
- Stripe's branding, gradient treatments, sales copy, customer logos or conversion funnel.

### Rauno Freiberg — Craft / interaction details

Sources: https://rauno.me/craft and https://rauno.me/

The Craft archive contains specific interaction experiments including Toolbar Morph, X-Ray Interaction, Blur Reveal, Spatial Tooltip, Sidebar, Staggered Text, Wheel Interface, command-menu/breadcrumb work and graph-slider prototypes. The value is in seeing how small motion and state changes communicate intent.

**Useful for Fleed**
- Morph a selected view or project state instead of abruptly swapping the entire page.
- Use blur as a transition cue, not a permanent treatment.
- Keep hover feedback spatially connected to the item being hovered.
- Use subtle stagger only when it reinforces the reading order.
- Make command search feel fast and predictable.

**Reject**
- Novelty interactions that hide basic navigation, cursor tricks that harm selection, or animation that makes the page feel slow.

### Existing Fleed studies and earlier iterations

The earlier local design exploration already compared six substantially different approaches:

1. Cloudflare canvas — one featured project with a compact project index.
2. Hyprland desktop — floating product surfaces and a workspace rail.
3. Craft archive — tactile collage and editorial rhythm.
4. Cloudflare control plane — structured project inspection.
5. Motion gallery — immersive, screenshot-led presentation.
6. Hybrid workbench — quiet navigation, a strong product preview and a lighter index.

The working direction should retain the strongest parts of the editorial and hybrid studies, while borrowing a little of the tactile organisation and preview movement. The dashboard/control-plane framing should not become the final product.

## Second research pass

The second pass deliberately challenged the initial hybrid direction rather than automatically endorsing it.

- **Awwwards-oriented work:** recent curated examples include portfolio and product sites built around one strong gesture or visual idea. The technique can be compelling, but award-winning spectacle is not the same thing as good product UX. Heavy WebGL, scroll-jacking and full-screen cinematic transitions are poor defaults for a lightweight portal.
- **Lapa's full-page archive:** the category's breadth and section filters reinforce the need to study complete page rhythms, not cherry-pick hero compositions.
- **Linear's product overview:** https://linear.app/features — a useful reference for concise capability grouping and coherent navigation across different product surfaces.
- **Stripe, revisited:** keep the system consistent while allowing individual sections to use different layouts.
- **Rauno's micro-interaction archive, revisited:** focus on toolbar morphs, blur reveals, spatial tooltips and precise state changes rather than decorative page motion.

The second pass reinforces a practical conclusion: Fleed needs a recognisable typographic and compositional voice, with a small number of useful exploration modes. It does not need an immersive 3D homepage.

## Resulting principles

1. **Real content first.** Project names, accurate descriptions, screenshots and correct links carry the experience.
2. **Different views, one source of truth.** Gallery, index and relationship views must represent the same three projects and filters.
3. **Independent by design.** Shared navigation is fine; combined dashboards, shared statuses or implied shared infrastructure are not.
4. **Selective contrast.** Use the warm paper/moss system for the portal, with deeper surfaces for product captures where that helps the screenshot.
5. **Motion with a job.** Browse can move, but it must pause on hover/focus, stop under reduced-motion settings and never block navigation.
6. **No filler.** Remove decorative section codes, arbitrary numbering, slash labels, generic slogans and metadata that does not help visitors.
7. **Accessible at real sizes.** Body text must remain comfortably readable; avoid tiny UI labels and weak contrast.
8. **Lightweight.** Reuse the static architecture and current assets. No external animation framework, paid service or production change.
