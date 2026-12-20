# fleed

Fleed.app is the front door to the fleed ecosystem.

## Projects

- **folio** — portfolio builder, live at https://folio.fleed.app; source: https://github.com/fl33d/fleedfolio
- **studeed** — GCSE learning platform, live at https://study.fleed.app; source: https://github.com/fl33d/studeed
- **pergus** — provider-neutral AI model orchestration and software workspace; source: https://github.com/fl33d/pergus

## Idea tools pill

The floating pill on the right opens the local idea workspace:

- **Add** creates an editable note.
- **Draw** opens a freehand canvas with colour, clear and done controls.
- **Connect** links two notes.
- **Tones** changes the colour of all notes.
- **Clear** removes all notes and their connections.

The pill opens on mouse/pen hover, on keyboard focus, or by tapping its dot on touch devices. Its close control, an outside tap/click, or Escape dismisses it. Hidden controls are removed from keyboard navigation. The pill can also be pinned or unpinned with `Ctrl+\\`.

Double-click an empty area of the page to add a note. `Ctrl+K` adds a note, and `Ctrl+C` toggles connection mode when focus is not in an editor.

Notes, note positions, tones and connections are stored locally in the current browser using `localStorage`. They are not uploaded. Freehand drawing is held in the current page session and is cleared on reload.

## Local development

Run `npm install`, then `npm run dev`. The Wrangler preview runs locally.

## Cloudflare

The static-assets Worker is named `fleed-portal` and serves `fleed.app`. It is separate from the `folio` and `studeed` product Workers.
