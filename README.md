# Fleed

The project showcase for fleed.app.

A quiet, product-led gallery for three personal projects:

- **Fleedfolio** — an open-source portfolio builder with direct on-page editing, visitor preview, publishing, editable personal URLs, printable CVs, JSON backups and a guided walkthrough. Live at [folio.fleed.app](https://folio.fleed.app); [source](https://github.com/fl33d/fleedfolio).
  - Stack: TypeScript, React 19, TanStack Start, Tailwind CSS 4, Vite, Cloudflare Workers, D1 and SQL.
- **Studeed** — a browser-based learning platform with subject navigation, active recall, flashcards, practice sessions, hints, worked explanations and local progress. Live at [study.fleed.app](https://study.fleed.app); [source](https://github.com/fl33d/studeed).
  - Current stack: HTML, CSS and JavaScript, served as a static site on Cloudflare. Progress is stored in browser localStorage; no account or external AI service is required.
- **FleedAI** — a private, local-first AI workspace for task planning, independent model workers, bounded critique, synthesis and reviewed memory. Its local foundation uses FastAPI, LangGraph, React, TypeScript, PostgreSQL/pgvector and Docker Compose, with optional SearXNG search and an OpenAI-compatible gateway. The remote entry point at [ai.fleed.app](https://ai.fleed.app) is protected by Cloudflare Access; this is an active starter build, not a finished public service. [Source](https://github.com/fl33d/fleedai).

The public gallery uses captures of the actual products and a FleedAI interface preview. Stack labels describe the current repositories rather than planned migrations or unfinished features.

## Interaction

- Select a project to change the featured screenshot, detailed description, technology stack and links.
- Browse the moving preview rail; it eases to a stop on hover or keyboard focus.
- Open a screenshot in the large viewer and move between project captures.
- Search projects with / or Ctrl/Cmd + K.
- The footer's small **leave a thought** link opens the public idea wall.

## Public idea wall

Ideas are public GitHub issues on this repository with the idea-wall label. Visitors can read without signing in. Posting opens the repository's idea template and requires a GitHub account. The repository owner can moderate, close or remove posts in GitHub.

## Local development

Run npm install, then npm run dev.

The current local preview is available at http://localhost:8787.

## Cloudflare

The site is configured as a separate static-assets Worker named fleed-portal for the apex hostname fleed.app. It does not replace the existing Fleedfolio Worker.

Authenticate Wrangler before deploying:

    ./deploy.sh

The redesigned source on `main` is newer than the live `fleed.app` page checked on 29 November 2026. The live page still serves the older “Fleed — Project overview” build; deploy the current source after review.
