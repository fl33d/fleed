# Fleed

The project overview for [fleed.app](https://fleed.app/).

A compact overview of the three projects, their live status, current technology stacks and source repositories.

- **Fleedfolio** — an open-source portfolio builder with direct on-page editing, visitor preview, publishing, editable personal URLs, printable CVs, JSON backups and a guided walkthrough. Live at [folio.fleed.app](https://folio.fleed.app); [source](https://github.com/fl33d/fleedfolio).
  - Stack: TypeScript, React 19, TanStack Start, Tailwind CSS 4, Vite, Cloudflare Workers, D1 and SQL.
- **Studeed** — a browser-based learning platform with subject navigation, active recall, flashcards, practice sessions, hints, worked explanations and local progress. Live at [study.fleed.app](https://study.fleed.app); [source](https://github.com/fl33d/studeed).
  - Current stack: HTML, CSS and JavaScript, served as a static site on Cloudflare. Progress is stored in browser localStorage; no account or external AI service is required.
- **FleedAI** — a private, local-first AI workspace for task planning, independent model workers, bounded critique, synthesis and reviewed memory. Its local foundation uses FastAPI, LangGraph, React, TypeScript, PostgreSQL/pgvector and Docker Compose, with optional SearXNG search and an OpenAI-compatible gateway. The remote entry point at [ai.fleed.app](https://ai.fleed.app) is protected by Cloudflare Access; this is an active starter build, not a finished public service. [Source](https://github.com/fl33d/fleedai).

Stack labels describe the current repositories rather than planned migrations or unfinished features.

## Interaction

The overview keeps its compact dashboard layout and has no dependency on the separate gallery script.

- Search projects from the header; press `/` to focus search.
- Filter the list by all projects, live deployments or projects in development.
- Switch between light and dark themes.
- Collapse the desktop sidebar or open the mobile navigation.

## Local development

Run `npm install`, then `npm run dev`.

## Cloudflare

The site is configured as a separate static-assets Worker named `fleed-portal` for the apex hostname `fleed.app`. It does not replace the existing Fleedfolio Worker or modify the Fleedfolio D1 database.

Authenticate Wrangler before deploying:

    ./deploy.sh
