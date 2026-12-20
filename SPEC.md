# SPEC.md
## fleed.app Minimal Portal & Integrated Infinite Idea Board

### 1. Executive Summary
`fleed.app` is a minimal, zero-spend editorial portal (`#09090b` ink, `#f5f5f7` paper, `#a7abc2` / `#4c4f8f` accent) with an integrated infinite draggable idea board and a compact Serpantinum-inspired SVG dock.

### 2. Design Principles (TikTok Transcripts + hamood.uk + Serpantinum)
- **Minimalism & negative space**: clean editorial text (`max-width: 520px`), subtle 24px dot grid, soft radial ambient glow, zero clutter.
- **Monochrome + cool lavender-grey**: `--ink: #09090b`, `--paper: #f5f5f7`, `--accent: #a7abc2`, `--accent-deep: #4c4f8f`. No green/mint/sage/lime/teal brand chrome.
- **Tactile micro-interactions**: active press feedback, subtle note entrance (`scale(0.95) -> 1`), `prefers-reduced-motion` support, WCAG 2.2 AA `:focus-visible` rings.
- **Lowercase branding**: `fleed`, `studeed`, `pergus`.

### 3. Components
- **Tiny squircle dot → slim Serpantinum SVG dock**:
  - Closed: `18px × 18px` black squircle (`border-radius: 6px`) with `1.5px` white outline on the right edge (`right: 14px`).
  - Open (hover or `⌘\`): `38px × 172px` frosted-black capsule (`backdrop-filter: blur(14px)`) with 5 white `15px` SVG icons only (add, draw, connect, tones, clear).
  - **Serpantinum hover effect**: parabolic wave magnification (`--wave-scale`, `--wave-x`) + sliding frosted `.nav-lens` pill tracking the hovered/focused icon.
- **Infinite draggable idea notes**:
  - Compact `156px` sticky notes placed directly on the page (3 non-overlapping seed notes on first visit), inline-editable, collision-avoiding placement on add, permanent `localStorage` persistence (`fleed-ideas-v1`).
  - Dashed SVG connection lines between linked notes, live-updated during drag.
  - Slim frosted tone popover (`butter`, `blue`, `rose`, `stone`) opening to the left of the dock.
  - Full-page drawing canvas overlay (`Esc` to exit) with 3 monochrome/lavender-grey colors.

### 4. Verification & Deployment
- Deployed live to `https://fleed.app/` via `npx wrangler deploy`.
- Verified via Playwright across 320, 375, 390, 768, 1024, and 1440px widths with zero horizontal overflow, zero console errors, and full interaction pass.
