# SKILLORA AI

A curated library of AI prompts and creative ideas.

## Website structure

- `index.html` — homepage, search, and category browsing.
- `projects/001.json`, `projects/002.json` — individual structured prompt records.
- `data/catalogue.json` — lightweight searchable project catalogue.
- `001/index.html`, `002/index.html` — static, shareable project pages.
- `assets/css/styles.css` — shared Clean Creative design.
- `assets/js/app.js` — search, category filters, project rendering, and copy button.
- `about/`, `contact/`, `privacy/`, `terms/`, `disclaimer/` — information pages.
- `robots.txt`, `sitemap.xml`, `404.html` — search and navigation support.

## Permanent project IDs

Each project receives a unique three-digit number. Never reuse or reassign a published number.

- Project 001: `/001/` — 3D Miniature Photography.
- Project 002: `/002/` — Vintage Scrapbook Collage.

The original Instagram links remain supported:
- `?id=3d-miniature-001`
- `?id=vintage-scrapbook-002`

## Publishing a new project

1. Add a new JSON record at `projects/NNN.json`.
2. Add its summary to `data/catalogue.json` (newest projects first).
3. Create a static page at `NNN/index.html` using the shared project-page template.
4. Add the URL to `sitemap.xml`.
5. Test the project page, copy button, and old links before merging to `main`.

## Development safety

Build and test changes on `skillora-redesign`. Do not merge into `main` until the preview and compatibility checks pass.
