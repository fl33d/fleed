# fleed.app — reference research and implementation record

## reference research (4 december 2026)

### natsha.me
The indexed public page identifies a developer portfolio with an opening identity statement, career section, project presentations with substantial visual examples, skills grouped by area, and testimonials. The transferable structure is a strong introduction followed by a clear narrative of work: project context and visual evidence are paired, then supporting capability information follows. This project adapts that storytelling to Fleed's product index rather than copying Natsha's personal biography or content.

Source: https://natsha.me/ (search-indexed page content; direct page text extraction returned no lines in this environment).

### hamood.uk
The live domain could not be fetched through the available web reader in this session. The repository's existing `docs/HAMOOD-SIGNATURE-REVIEW-2026-11-29.md` is therefore the authoritative design record used here: ink/paper contrast, quiet editorial typography, deliberate alignment, cool neutral highlight, hairline borders, restrained glass, soft ambient blur, Hamood easing, and genuine product captures.

### rauno.me
The existing design review records Rauno's principles and interaction references. The implementation uses movement only for selection, hover and viewer transitions; it does not run a continuously moving rail.

### product references
Linear and Raycast informed restraint and direct navigation, not a copied product dashboard. The portal remains an editorial index.

## design decision

Use the selected "ink index" direction from the existing Hamood signature review: one featured project with its real screenshot and concise factual description, followed by a calm selectable project rail. The visual language uses the documented Hamood palette and type hierarchy. The structure adapts Natsha's project-led storytelling without reproducing its personal content, assets or code.

## project truth

- fleed: live at https://folio.fleed.app/
- studeed: live at https://study.fleed.app/
- code: source repository at https://github.com/fl33d/fleedai; no public app launch link is shown.

## verification status

The updated Playwright browser review is included in `scripts/browser-review.py`. It is designed to capture 390, 768, 1024 and 1440 pixel screenshots and check project selection, real image paths, viewer, search, idea wall and overflow. It has not yet been run in GitHub Actions for this commit. No browser pass is claimed.
