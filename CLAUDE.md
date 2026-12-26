# Aksh portfolio

Astro 7 + Starlight 0.43 static site: a landing page plus a wiki (Home, Work, About, Notes, Experiments). Plain CSS tokens, TypeScript strict, Node 24, npm. Live at https://uxaksh.ca (GitHub Pages; deploy is manual, `.github/workflows/deploy.yml`, Actions pinned to SHAs).

## Paths

- Specs: `specs/` (`_project.md` is the site brief). Flat and numbered by the user: never rename, move or reorganise a spec; a new one is `specs/NN_<name>.md` with the next number.
- Design: `design/` (gitignored). Open only when asked. Token reference: `docs-site/DESIGN-TOKENS.md` (generated).
- Project log: `docs/Aksh_Portfolio_Project_Log.md` (human-facing, gitignored; never load). `docs/` is read-only.

## Commands

- `npm run dev` · `npm run build` · `npm run check` (format, lint, types, build, contrast, tokens, registry; run before every commit)
- `npm run a11y` (built site, axe WCAG 2.2 AA, both themes, 1280 and 320px) · `npm run a11y:dev` (adds drafts; `-- --url=http://localhost:4321` reuses a running dev server)
- `npm run budget` (needs a build) · `npm run images` (writes `docs-site/IMAGE-AUDIT.md`) · `npm run shots` · `npm run contrast`
- `npm run circles` (advisory, not in `check`: circle-over-text over scroll positions at 6 viewports, `-- --build` for the built site, `--strict` to fail) · `npm run rails` (wiki: sidebar, content and TOC columns must all end at the footer; run after any layout change)

## Structure

- `src/content/docs/<section>/<slug>/index.mdx` with images beside it. Components are auto-imported (`src/integrations/mdx-globals.mjs`); MDX files have no imports.
- `src/components/`: `overrides/` (Starlight overrides, see its README), `mdx/` (content components), `landing/`, `ui/` (CaseImage pipeline, Lightbox, Icon, SiteFooter, MotionToggle).
- `src/styles/tokens/primitives.css` → `semantic.css` (`light-dark()`) → `src/styles/starlight.css` (maps to `--sl-*`). Components use semantic tokens only. Global shell in `src/styles/base.css` (glass surfaces read `--glass-bg`/`--glass-blur`, fallbacks there); wiki template (rails, article rhythm, prev/next) in `src/styles/wiki.css`, which spaces `.sl-heading-wrapper`, never headings.
- `src/pages/index.astro` (landing), `src/pages/styleguide.astro` (workbench, noindex). Registry: `src/data/components.ts`.

## Rules

- WCAG 2.2 AA minimum; text aims for AAA (7:1) in both themes. Keyboard and screen reader first. Never neutral-100 to 400 greys for text.
- Content is readable and navigable without JS. JS is for enhancements only; nothing moves without JS or under `prefers-reduced-motion`.
- Motion: `landing/fx-tier.js` is inlined in every page head (`astro.config.mjs`) and sets `<html data-fx="static|light|full">`. Hover/press movement is CSS under `:root[data-fx]` + `no-preference` (+ `(hover: hover)`); automatic motion (circles, hero entrance, scroll reveal) needs `light`/`full` and the "Background motion" toggle on. Only transform, opacity, colour and border-colour transition (one exception: the hero "focus" hue drift animates background-position, Tier 2, solid mint when off); no `transition: all`, no `will-change`.
- Budgets (gzip, `npm run budget`): landing JS ≤ 35 KB, total ≤ 130 KB; wiki page JS ≤ 40 KB, total ≤ 150 KB. Lazy images excluded.
- No Tailwind, UI frameworks, CMS, analytics or trackers. No invented metrics or claims.
- Do not rewrite case-study prose, headings or alt text.
- Image rules: frontmatter comments in `templates/case-study.mdx`. Dark variant: `name.dark.png` beside `name.png`.

## Recipes

- New case study: folder `src/content/docs/work/<slug>/`, copy `templates/case-study.mdx` to `index.mdx`, add `images/`. Nothing else to edit.
- New section: folder with `index.mdx` under `src/content/docs/`, then a `sidebar` entry in `astro.config.mjs`. List sections (`src/lib/sections.mjs`) stay out of builds until they hold a published page; wrap links to them in `<IfPublished>`.
- New component: spec first; build in `src/components/mdx/` with Starlight's `not-content` class on the outer element unless it renders prose. Add to `mdxComponents` in `mdx-globals.mjs` and an entry in `src/data/components.ts`; run `npm run kitchen-sink`, check `/styleguide/`, then `check`, `a11y`, `a11y:dev`.
- Tokens: edit `primitives.css` or `semantic.css`, then `npm run contrast` and `npm run tokens`.
