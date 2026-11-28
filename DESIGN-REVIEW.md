# Design review

## Reference studies

Six compositions were drafted against the same project facts and real screenshots:

1. Cloudflare canvas — one featured project with a compact product index.
2. Hyprland desktop — floating application surfaces and a workspace rail.
3. Craft archive — a tactile collage with an editorial rhythm.
4. Cloudflare control plane — a structured project inspector.
5. Motion gallery — a more immersive screenshot-first showcase.
6. Hybrid workbench — quiet SaaS navigation, a strong product preview and a lighter project index.

The final direction keeps the clarity of the control-plane study, the softer paper-and-ink palette from Fleedfolio, and the motion and image-led presentation from the gallery study. The workspace/dashboard framing was dropped.

## Six review passes

1. **Hierarchy:** removed slogan-led copy, status counters, repeated metadata and decorative sections. The project itself is the heading.
2. **Visual language:** one sans-serif family, warm ivory canvas, deep ink, muted green and restrained lime accents. Glass is used on navigation and overlays rather than every surface.
3. **Authenticity:** the public preview set contains only the live Fleedfolio editor, live Studeed subject view and local FleedAI application capture. Prototype studies and the portal's own screenshot were removed from the public gallery.
4. **Motion:** the three-card rail is repeated into a continuous track, moves at a readable pace, and eases down when hovered or focused. The viewer pauses it while open.
5. **Responsive layout:** desktop uses a side-by-side product image and description; mobile stacks them and keeps the rail horizontally browsable.
6. **Interaction and access:** project selection, screenshot viewer, keyboard search, public idea wall, GitHub moderation path and footer-centred return-to-top control are wired up. Reduced-motion preferences are respected.

## Known boundaries

- The idea wall reads public GitHub issues. Submitting a post requires a GitHub account; reading does not.
- FleedAI remains local-only.
- The portal has not been deployed to the apex domain.
