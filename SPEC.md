# SPEC.md
## Ecosystem Design Blueprint Revamp Specification

### 1. Executive Summary
Revamp `fleed.app` editorial showcase portal to:
- Maintain monochrome + cool lavender-grey highlight design system (ECOSYSTEM_DESIGN_BLUEPRINT.md)
- Use TikTok dataset (jackroberts____, charles.unemployed, saraevuploads) as voice/reference inspiration for copy
- Implement 9/10 quality gate with evidence-backed final council review
- Preserve all existing features: search, viewer, idea board, real previews
- Complete redesign with purposeful motion, WCAG 2.2 AA, no green/mint/sage/lime/teal brand chrome
- Add integrated idea board rail, hero transform panel, project lens toggles, and seeded transcript-inspired notes with connections/remix

### 2. Scope
- **In Scope**: Copy overhaul, CSS design system refinement, JS interaction preservation/improvement, accessibility, browser testing, integrated idea board, transform panel, lens toggles, seeded notes + connections + remix
- **Out of Scope**: New sections beyond the integrated idea board, new product pages, structural changes beyond approved design system

### 3. Design Principles (from ECOSYSTEM_DESIGN_BLUEPRINT.md)
- Monochrome with subtle cool lavender-grey highlight; no green/mint/sage/lime/teal in brand chrome
- Remove decorative hairlines where previously approved
- Purposeful motion only; reduced-motion support
- WCAG 2.2 AA baseline
- No theme switcher
- Keep lowercase visible branding: `fleed`, `studeed`, `pergus`
- Real previews, search, viewer, idea board
- Integrated board rail on main page (not hidden dialog)

### 4. Copy/Voice Guidelines (Dataset-Inspired)
- **Hooks**: Concrete benefit-first statements, zero-cost framing, "so you can..." structure
- **CTAs**: Direct action statements matching dataset patterns ("Open fleed ↗", "Explore studeed ↗")
- **Tone**: Direct, concrete, benefit-driven, honest about zero-cost/zero-spend
- **CTA Patterns**: "hit subscribe", "Follow for more", "Follow for more design content"

### 5. Technical Requirements
- **Design Tokens**: Maintain existing color system, spacing grid (4px), radius (6-20px), type scale (14px base)
- **Motion**: Preserve existing transitions; add reduced-motion support; no scroll hijacking
- **Accessibility**: WCAG 2.2 AA; focus management, keyboard navigation, ARIA labels
- **Browser Support**: Test at 320/375/390/768/1024/1440px widths; no horizontal overflow
- **Accessibility**: Contrast ≥ 4.5:1 for normal text, ≥ 3:1 for large text

### 6. Implementation Plan
1. **Architect Phase**: Write SPEC.md, define copy decisions, design system refinements
2. **Speed Builders**: 
   - Speed Builder A: HTML/CSS copy overhaul (index.html, project cards, tech rows)
   - Speed Builder 2: CSS design system refinement (spacing, radius, type scale, hairlines)
   - Speed Builder 3: JS interaction preservation (search, viewer, idea board, keyboard)
3. **Heavy Refactorer**: 
   - Refactor portal-enhancements.js (add reduced-motion support, ARIA, focus management, transform panel, lens toggles, board interactions)
4. **Adversarial Auditor**: Independent review of SPEC, design, and implementation

### 6.1 Copy Overhaul Strategy
- **Hero**: "Someone just gave your ai coding assistant a council. plan, build and review software with multiple models, at no cost." + "build, edit and publish a personal portfolio. practise higher-tier maths. shape your work."
- **Project Cards**: 
  - Fleed: "build your portfolio page by page, right inside the page itself. shape your sections, bring your work together, and publish to your own address." + "open fleed ↗"
  - Studeed: "practise higher-tier maths, reveal hints and worked explanations, keep your progress in your browser." + "open studeed ↗"
  - Pergus: "someone just gave your ai coding assistant a council. plan, build and review software with multiple models, at no cost." + "read source ↗"
- **CTAs**: Match dataset patterns: "open fleed ↗", "open studeed ↗", "read source ↗"

### 6.2 Component Additions
- **Transform panel** (hero): drag-to-reveal before/after slider with keyboard (ArrowLeft/Right/Home/End/Enter/Space), ARIA `role="separator"`, `aria-valuenow/min/max`
- **Lens toggles** (project cards): before/after image toggle per project, click + Enter/Space, `aria-pressed`, `stopPropagation` to prevent visual click-through
- **Integrated idea board** (rail): slide-out rail from right edge, footer button + rail toggle + `⌘\` shortcut, focus containment, restore-on-close, Escape to close
- **Board features**: seeded transcript-inspired notes (Claude Code, MCP, multi-model council, zero-spend stack, instant remix, before/after, tactile connections), filter chips (all/ai/workflow/design), connection lines between related notes, remix button creating linked notes, localStorage persistence, canvas ink drawing, drag-to-pan/zoom
- **Preview viewer**: image carousel with prev/next arrows, keyboard arrows, click-outside-to-close, link to project

### 7. QA & Verification
- **Browser Testing**: Browser suite at 320/390/768/1024/1440px (viewer, search, idea board, Tab×10 containment, Shift+Tab wrap, restore ×3 paths, 5-click title, zero console errors, no horizontal overflow)
- **Accessibility**: Contrast checks, keyboard navigation, focus management, reduced-motion (`prefers-reduced-motion` + `t3-reduced-motion` class)
- **Final Council Review**: ≥9/10 on every material dimension with evidence

### 8. Deployment
- Commit to `main` branch of `/tmp/opencode/portal-revamp`
- Deploy via `npx wrangler deploy` to fleed.app (custom domain) and workers.dev subdomain
- Verify live at https://fleed.app
- Record evidence in `FINAL_COUNCIL_REVIEW_FLEED_APP_REVAMP_2026-12-20.md`