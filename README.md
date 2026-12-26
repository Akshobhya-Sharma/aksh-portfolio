# aksh-portfolio

Aksh's portfolio: a landing page and a wiki of case studies, notes and experiments, at https://uxaksh.ca. Static, themed light and dark, readable without JavaScript, built keyboard and screen-reader first.

## Stack

- [Astro](https://astro.build) 7 and [Starlight](https://starlight.astro.build) 0.43, static output, TypeScript (strict)
- MDX content with auto-imported components (`astro-auto-import`)
- Plain CSS custom properties (no Tailwind, no UI framework)
- Self-hosted fonts (Newsreader, Figtree); [Phosphor](https://phosphoricons.com) icons inlined at build time
- Site search: Pagefind (built in, no external service)
- Node 24 (`.nvmrc`), npm

## Setup

1. `nvm use`, then `npm install`.
2. `npm run dev` and open http://localhost:4321.
3. Install the recommended VS Code extensions (Astro, Prettier, ESLint) when VS Code offers them.

`npm run a11y`, `npm run budget` and `npm run shots` drive a local Chrome or Edge (set `CHROME_PATH` if it is somewhere unusual). They download nothing.

## Scripts

| Command                             | What it does                                                                                                          |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                       | Dev server. Drafts are visible here only                                                                              |
| `npm run build` / `npm run preview` | Static build to `dist/` / serve it                                                                                    |
| `npm run check`                     | Format check, lint, types, build, contrast, token docs, registry. Run before every commit                             |
| `npm run format`                    | Prettier, in place                                                                                                    |
| `npm run lint`                      | ESLint (Astro and a11y rules)                                                                                         |
| `npm run typecheck`                 | `astro check`: TypeScript and Astro diagnostics                                                                       |
| `npm run check:registry`            | Component registry matches the components, and the kitchen-sink page is up to date                                    |
| `npm run a11y`                      | axe (WCAG 2.2 AA) on every built page, light and dark, at 1280 and 320px, plus a sideways-scroll check. Needs a build |
| `npm run a11y:dev`                  | The same on the dev server, adding drafts and the kitchen sink                                                        |
| `npm run budget`                    | Transfer size and JS per page type against the budgets. Needs a build                                                 |
| `npm run contrast`                  | Text contrast for every token pair in both themes, including over the effects layer                                   |
| `npm run tokens`                    | Regenerates `docs-site/DESIGN-TOKENS.md` and `tokens.json` from the CSS                                               |
| `npm run images`                    | Image audit: resolution and weight of every content image, in `docs-site/IMAGE-AUDIT.md`                              |
| `npm run kitchen-sink`              | Regenerates the kitchen-sink page from the component registry                                                         |
| `npm run circles`                   | Advisory: background circles over text at 6 viewports (`-- --build` for the built site, `--strict` to fail)           |
| `npm run rails`                     | Wiki frame: sidebar, content and contents columns must all end at the footer. Run after any layout change             |
| `npm run shots`                     | Screenshots of key pages in both themes into `screenshots/` (gitignored)                                              |

## Project structure

```
src/
  content/docs/            All pages. One folder per page, index.mdx inside, images beside it
    portfolio/             Wiki home (/portfolio/)
    work/<slug>/           Case studies (/work/<slug>/)
    about/ notes/ experiments/
    kitchen-sink/          Draft page using every component (dev and /styleguide/ only)
  components/
    overrides/             Starlight overrides: header, sidebar, page frame, title, hero (see the README there)
    mdx/                   Components available in every MDX file
    landing/               Landing page: Effects (background layer), FeaturedWork, fx-tier.js (motion tier)
    ui/                    CaseImage (image pipeline), Lightbox, Icon, SiteFooter, MotionToggle
  pages/index.astro        Landing page
  pages/styleguide.astro   Tokens, effects tiers and components, side by side in both themes
  styles/tokens/           primitives.css (raw values), semantic.css (light and dark)
  styles/                  starlight.css (tokens to Starlight), base.css, fonts.css
  data/components.ts       Component registry: snippets, variants, how-to
  lib/                     Image resolution, sizes, collection queries, accents
  integrations/            MDX auto-imports, unused-asset pruning
templates/case-study.mdx   Starter for a new case study, with image rules
docs-site/                 Generated token reference and image audit
scripts/                   Checks and tools behind the npm scripts
specs/                     Build specs (the contract for each change)
public/                    Fonts, favicon, Open Graph image, robots.txt, CNAME
```

## Writing

### A new case study

1. Create `src/content/docs/work/<slug>/`. The folder name is the URL.
2. Copy `templates/case-study.mdx` into it as `index.mdx`. Put images in `images/` beside it.
3. Fill in the frontmatter; each field is explained in the template. Misspelled or unknown fields are ignored without an error, so check spelling against the template.
4. Write. Components need no import. Open `/styleguide/` in dev for every component with a copy-ready snippet.
5. `draft: true` keeps it in dev. Set `draft: false` to publish, and `featured: true` to show it on the landing page (newest three).
6. Run `npm run check`, `npm run a11y:dev` and `npm run images`.

Notes and experiments work the same way, in their own folders.

### Images

- Markdown images work: `![alt](./images/screen.png)`. Use `Figure` for a caption or lightbox, `ImageGrid` for several, `Carousel`, `BeforeAfter`, `ZoomCanvas` and `Video` for the rest.
- Dark mode: export `screen.dark.png` beside `screen.png`, same size. It is swapped in automatically, with the same alt text.
- Export sizes and formats are in the template's IMAGES comment. The build makes AVIF and WebP at widths that match the layout.
- Alt text says what the image shows that matters to the text. Do not start with "image of".

### A new section

Add a folder with an `index.mdx` under `src/content/docs/`, then add it to `sidebar` in `astro.config.mjs` (`listGroup` lists its pages). Work, Notes and Experiments only reach the live site once they hold a published page: until then the build leaves out their sidebar group, index page and header link. Wrap any other link to them in `<IfPublished section="notes">`. The list is in `src/lib/sections.mjs`.

### A new component

1. Write a spec: copy `specs/_component.template.md` to the next number in `specs/`.
2. Build it in `src/components/mdx/` with semantic tokens only. It must work without JS.
3. Add it to `mdxComponents` in `src/integrations/mdx-globals.mjs` and to `src/data/components.ts`.
4. `npm run kitchen-sink`, check it on `/styleguide/`, then `npm run check`, `a11y` and `a11y:dev`.

### Tokens

Change `src/styles/tokens/primitives.css` (raw values) or `semantic.css` (`light-dark(<light>, <dark>)`), then run `npm run contrast` and `npm run tokens`. `docs-site/DESIGN-TOKENS.md` maps every token to its Figma variable path.

## Targets

- WCAG 2.2 AA minimum; text contrast aims for 7:1 in both themes.
- Every page reads and navigates without JS. JS is an enhancement; nothing moves without it or under reduced motion.
- Budgets, gzip, lazy images excluded: landing page JS ≤ 35 KB and total ≤ 130 KB; wiki page JS ≤ 40 KB and total ≤ 150 KB.
- No analytics, trackers or third-party requests.

## Deploy

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages. It runs manually only (`workflow_dispatch`). The domain is set in `astro.config.mjs` (`site`) and `public/CNAME`; DNS is at NameSilo.

## Licences

The source code is MIT licensed, so you are welcome to reuse the setup and components. Case studies, other written content, images and branding are not included: all rights reserved. [LICENSE](LICENSE) has the exact scope.

Third-party material keeps its own licence:

- Newsreader and Figtree: SIL Open Font License 1.1 (`public/fonts/OFL-*.txt`).
- Phosphor Icons (`@phosphor-icons/core`): MIT, used at build time only.
- Code block themes (`src/styles/code-theme-*.json`): based on [GitHub's VS Code themes](https://github.com/primer/github-vscode-theme), MIT (`src/styles/code-theme-LICENSE.txt`).
