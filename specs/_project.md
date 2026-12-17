# Spec: Portfolio website (uxaksh.ca)

Type: project Status: active (rewritten 2026-12-16 for the Starlight migration, spec 06)

## Goal

Visitors can read Aksh's case studies, notes and experiments and find how to contact him, on any device, including low-memory phones, using only a keyboard or a screen reader if they need to.

## Audience

People learning from the process first; recruiters and small-project clients second.

## Site

- Landing page (`/`): hero, the main action "Explore my portfolio" (to `/portfolio/`), 2 to 3 featured case studies, and a background effects layer.
- Wiki (Starlight): sidebar sections Home (`/portfolio/`), Work, About, Notes, Experiments. Site search (Pagefind), "On this page" navigation, previous/next links.
- Light and dark themes from one token set. The theme follows the system until the visitor picks one.
- Styleguide (`/styleguide/`): tokens, effects tiers and every component; noindex.

## Content model

- One Starlight `docs` collection. Each page is a folder with `index.mdx` and its images beside it.
- A new case study is a folder, images and an MDX file. No imports and no other files to edit; the sidebar, Work list and landing page pick it up.
- `draft: true` pages exist in dev only. `featured: true` puts a case study on the landing page (newest three).
- Aksh writes all case-study text. Agents do not rewrite prose, headings or alt text, and do not invent metrics or claims.

## Constraints

- Accessibility: WCAG 2.2 AA minimum. Text contrast aims for AAA (7:1) in both themes, including over the effects layer. Keyboard and screen reader first, visible focus, `prefers-reduced-motion` respected.
- Without JS: every page is readable and navigable. JS adds enhancements only (search, theme picker, lightbox, carousel buttons, before/after slider, effects motion). Nothing moves without JS.
- Performance budgets (gzip transfer, lazy images excluded, checked by `npm run budget`):
  - Landing page, light and full effects tiers: JS ≤ 35 KB, total ≤ 130 KB (raised from 120 KB on 2026-12-17, owner decision, visual refresh).
  - Wiki page: JS ≤ 40 KB, total ≤ 150 KB.
- Images: AVIF and WebP generated at build, widths matched to the layout, explicit dimensions.
- Stack: Astro, Starlight, plain CSS custom properties, open-source tools only. No Tailwind, UI frameworks or CMS.
- Privacy: no analytics, trackers or third-party requests.
- Ethics: no dark patterns.
- Cost: GitHub Pages (free) plus the existing domain (NameSilo).

## Process

- Specs in `specs/` are the contract for each build, numbered by Aksh. Agents never rename or move them.
- Work happens on branches. Deploys are manual from `main`.

## Acceptance (site-wide)

- `npm run check` passes.
- `npm run a11y` reports no violations in either theme at 1280 and 320px.
- `npm run budget` is within budget for the landing page (both tiers) and a wiki page.
- No horizontal scroll at 320px or at 400% zoom.
- Manual: keyboard walkthrough, VoiceOver and NVDA, phone, both themes.
