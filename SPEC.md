# SPEC.md
## Ecosystem Design Blueprint Revamp Specification

### 1. Executive Summary
Revamp `fleed.app` editorial showcase portal to:
- Maintain monochrome + cool lavender-grey highlight design system (ECOSYSTEM_DESIGN_BLUEPRINT.md)
- Use TikTok dataset (jackroberts____, charles.unemployed, saraevuploads) as voice/reference inspiration for copy
- Implement 9/10 quality gate with evidence-backed final council review
- Preserve all existing features: search, viewer, idea board, real previews
- Complete redesign with purposeful motion, WCAG 2.2 AA, no green/mint/sage/lime/teal brand chrome

### 2. Scope
- **In Scope**: Copy overhaul, CSS design system refinement, JS interaction preservation/improvement, accessibility, browser testing
- **Out of Scope**: New features, new sections, structural changes beyond approved design system

### 3. Design Principles (from ECOSYSTEM_DESIGN_BLUEPRINT.md)
- Monochrome with subtle cool lavender-grey highlight; no green/mint/sage/lime/teal in brand chrome
- Remove decorative hairlines where previously approved
- Purposeful motion only; reduced-motion support
- WCAG 2.2 AA baseline
- No theme switcher
- Keep lowercase visible branding: `fleed`, `studeed`, `pergus`
- Real previews, search, viewer, idea board (existing features)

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
   - Refactor portal-enhancements.js (add reduced-motion support, ARIA, focus management)
4. **Adversarial Auditor**: Independent review of SPEC, design, and implementation

### 6.1 Copy Overhaul Strategy
- **Hero**: "Someone just gave Pergus eyes on the entire internet so it can read code, docs, and AI tools without paying for a single API." + "Hit subscribe for more content like this."
- **Project Cards**: 
  - Fleed: "Build, edit and publish a personal portfolio. Shape your sections, bring your work together and make a site that feels like yours. Open fleed ↗"
  - Studeed: "Practice higher-tier maths, reveal hints and worked explanations, and keep your progress in your browser. Open studeed ↗"
  - Pergus: "AI-assisted software development with multi-agent council — planning, building and reviewing with multiple models. Read source ↗"
- **CTAs**: Match dataset patterns: "Open fleed ↗", "Explore studeed ↗", "Read pergus source ↗"

### 7. QA & Verification
- **Browser Testing**: Use scripts/browser-review.py at 320/375/390/768/1024/1440px
- **Accessibility**: Contrast checks, keyboard navigation, focus management
- **Final Council Review**: ≥9/10 on every material dimension with evidence

### 8. Deployment
- Commit to `main` branch of `/tmp/opencode/portal-revamp`
- Push to GitHub, trigger `deploy.yml` workflow
- Verify live at https://fleed.app
- Record evidence in `FINAL_COUNCIL_REVIEW_FLEED_APP_PROPER_2026-12-12.md`