# Spec: Starlight migration

Type: build Status: in progress (unattended run, 2026-12-16) Branch: `starlight-migration`

## Goal

Move the site from a custom Astro 7 build to Astro Starlight, so Aksh can build and test his new Figma design straight away: a landing page with an effects system, a Starlight wiki (Home, Work, About, Notes, Experiments), light and dark themes from one token set, and case studies written as folder + images + MDX with no imports.

## Context

- Brief from the user (pasted 2026-12-16): phases 0 to 8 plus a handoff, run unattended.
- Stack after migration: Astro 7.4+, `@astrojs/starlight` 0.43 (peer `astro ^7.2.10`), plain CSS custom properties, Node 24.
- Content protection: `archive/case-studies/` holds byte-for-byte copies of `src/content/work/{figwrite,huana}.mdx` and `src/assets/work/` from `main`. `npm run check:archive` verifies the git blob hashes.
- Out of bounds for agents: `design/`, `docs/`, `case_studies/`, `archive/` (read-only after creation), `main`.

## Target folder structure

```
archive/                         read-only originals (README.md explains)
src/
  content.config.ts              docs collection: docsLoader() + docsSchema({ extend })
  route-data.ts                  Starlight route middleware (summary -> description, etc.)
  content/docs/
    portfolio/index.mdx          wiki home, sidebar "Home"           -> /portfolio/
    work/index.mdx               Work overview                       -> /work/
    work/<slug>/index.mdx        one folder per case study           -> /work/<slug>/
    work/<slug>/images/...       images beside the MDX, subfolders allowed
    about/index.mdx              -> /about/
    notes/index.mdx              -> /notes/        (notes/<slug>/index.mdx below it)
    experiments/index.mdx        -> /experiments/  (experiments/<slug>/index.mdx below it)
    kitchen-sink/index.mdx       draft sample using every component (dev only)
    404.md                       Starlight's 404 content
  components/
    overrides/                   Starlight overrides only (Header, Sidebar, PageFrame, Footer, ...)
    mdx/                         components auto-imported into every MDX file
    landing/                     landing page parts (hero, effects layer, effects toggle, featured work)
    ui/                          shared building blocks (Icon)
  lib/                           helpers (image path resolution, collection queries)
  data/components.ts             component registry (drives /styleguide and check:registry)
  pages/index.astro              landing page (StarlightPage, splash)
  pages/styleguide.astro         design workbench (noindex, not in sitemap)
  styles/
    tokens/primitives.css        raw values (colour ramps, type, space, radius, shadow, motion)
    tokens/semantic.css          light and dark semantic tokens
    starlight.css                semantic tokens -> Starlight --sl-* properties
    base.css, fonts.css
docs-site/DESIGN-TOKENS.md       every token, light/dark values, Figma variable names
templates/case-study.mdx         copy-me starter for a new case study folder
scripts/                         a11y, contrast, check-registry, check-archive, shots, budget
```

## URL map

| Old | New | Notes |
| --- | --- | --- |
| `/` (homepage: hero, skills, toolkit, projects, footer) | `/` landing placeholder | Skills, toolkit and contact copy moved verbatim to `/about/` |
| `/#projects` | `/work/` | Hash anchors cannot redirect; header now links to `/work/` |
| `/#connect` | `/about/#connect` | |
| `/work/figwrite` | `/work/figwrite/` | Same path. Working copy is `draft: true`, so it is in dev only until published |
| `/work/huana` | `/work/huana/` | As above |
| `/components` (dev only) | `/styleguide/` | Built, `noindex`, excluded from the sitemap |
| (none) | `/portfolio/`, `/about/`, `/notes/`, `/experiments/` | New wiki sections |
| (none) | `/404.html`, `/sitemap-index.xml`, `/robots.txt` | Launch gaps closed |

GitHub Pages serves `/work/figwrite` by redirecting to `/work/figwrite/`, so old links keep working once the case studies are published.

## Component table

| Component | Decision | Reason |
| --- | --- | --- |
| Header | Replace (Starlight `Header` override) | Starlight header gives search and the theme toggle; override restyles it and adds the nav links |
| Footer | Replace (Starlight `Footer` override) | Keeps pagination; adds the "no tracking" line |
| Hero, SkillSet, Toolkit, Projects, CategoryTile, ProjectCard | Delete | Homepage replaced by the new landing; their copy moves verbatim to `/about/` (skills, toolkit, contact) |
| Icon | Keep (`components/ui/Icon.astro`) | Phosphor icons, inlined at build time, used by Callout and Link |
| Link | Keep (mapped to MDX `a`) | Off-site links open in a new tab with icon and screen-reader text |
| Callout | Keep | Has four tones (note, insight, warning, muted) plus label and title; Starlight Aside has no muted tone or label + title. `:::note` asides stay available and are themed |
| Quote | Keep | No built-in equivalent |
| Section | Keep | No built-in equivalent |
| StatGrid, StatCard | Keep | No built-in equivalent; valid `dl` |
| DataTable | Keep, fix duplicate-id bug | Caption + keyboard-scrollable region; no built-in equivalent |
| Figure | Keep, extend | String `src` relative to the MDX file, `dark` variant, optional lightbox |
| ImageGrid | Keep, extend | Adds `folder` prop and `dark` per image. Name kept so the case studies need no change |
| ZoomCanvas | Keep | Used in both case studies; no-JS zoom and pan |
| AsciiDiagram | Keep | No built-in equivalent |
| CaseImage | Keep, extend | The shared image pipeline (AVIF/WebP, widths, sizes, quality 90) |
| SideNav, PageNavList | Replace with Starlight table of contents | Starlight builds the "On this page" nav and the mobile version |
| dev/Snippet | Replace with Starlight `Code` | Built-in code display on the styleguide |
| BaseLayout, CaseStudy layout | Delete | Starlight provides the page frame |
| Tabs, TabItem, Card, CardGrid, LinkCard, LinkButton, Aside, Badge, Steps, FileTree | Use built-ins | Auto-imported into every MDX file |
| Accordion | Not built | Native `<details>`/`<summary>` already works in MDX and Starlight styles it |

## New components

| Component | Where | What |
| --- | --- | --- |
| Carousel | mdx/ | CSS scroll-snap list, keyboard-scrollable region, visible previous/next buttons (JS enhancement), no autoplay |
| Video | mdx/ | Muted loop with controls, `playsinline`, poster; plays only in view and never under reduced motion |
| Lightbox | ui/ (a `lightbox` prop on Figure, ImageGrid, Carousel) | Link to the full-resolution file; with JS opens a native `<dialog>`, focus managed, Esc closes |
| BeforeAfter | mdx/ | Two images compared with a labelled range input; without JS both images show stacked |
| Featured work | landing/ | 2 to 3 case studies with `featured: true`, newest first |
| Effects layer + toggle | landing/ | Light tier by default, full tier when earned, static under reduced motion, remembered on/off toggle |
| Header, Sidebar, PageFrame, Footer, PageTitle | overrides/ | Minimal Starlight overrides, documented in each file |

## Files to delete

- `src/components/{CategoryTile,Footer,Header,Hero,Projects,ProjectCard,SkillSet,Toolkit}.astro`
- `src/components/case-study/{SideNav,PageNavList}.astro` (the rest move to `src/components/mdx/`)
- `src/components/dev/Snippet.astro`
- `src/layouts/BaseLayout.astro`, `src/layouts/CaseStudy.astro`
- `src/pages/[dev].astro`, `src/pages/work/[slug].astro` (`src/pages/index.astro` is rewritten)
- `src/data/home.ts`
- `src/content/work/` (after migration; originals are in `archive/`), `src/assets/work/` (images move beside each MDX file)
- `src/styles/tokens.css`, `src/styles/main.css` (replaced by `tokens/`, `base.css`, `starlight.css`)
- `public/images/` (homepage card images; covers now live in each case-study folder)

## Decisions made while you were away

Each entry: what was chosen, the alternative, and how to reverse it.

1. **Spec file name** `specs/06_starlight-migration.md` (underscore), matching the existing files on disk. Alternative: `specs/06 starlight-migration.md` as written in the brief. Reverse: `git mv` the file.
2. **Wiki home at `/portfolio/`** (`src/content/docs/portfolio/index.mdx`), labelled "Home" in the sidebar; the landing CTA "Explore my portfolio" points there. Alternatives: `/wiki/`, `/home/`, `/explore/`. Reverse: rename the folder, update the sidebar entry in `astro.config.mjs` and `landing.cta.link` in `src/pages/index.astro`.
3. **Landing is a custom page** (`src/pages/index.astro` using `StarlightPage`, splash template). It keeps Starlight's header, search, theme toggle and SEO tags, while its own CSS and scripts load on `/` only. Alternative: `src/content/docs/index.mdx` with a `Hero` override (its CSS would load on every wiki page). Reverse: move the markup into a Hero override.
4. **Global components with `astro-auto-import`** (MIT, about 6KB, build-time only, written by Starlight's lead maintainer, peer `astro ^7.2.4`). Starlight's docs only document per-file imports, so this is the standard community route. Alternative: a local remark plugin that injects the same import lines. Reverse: remove the integration and add import lines to each MDX file.
5. **Callout kept, not replaced by Aside.** Alternative: map note/insight/warning to Aside note/tip/caution and drop muted. Reverse: swap usages and delete `Callout.astro`.
6. **`ImageGrid` name kept** (it is the "Gallery"). Alternative: rename to `Gallery`. Reverse: rename the file and registry entry, update MDX usages.
7. **No Accordion component.** Native `<details>` is the Starlight-friendly equivalent. Reverse: build `Accordion.astro` in `src/components/mdx/`.
8. **Working copies are drafts**, so the production build has no case studies: `/work/figwrite/` and `/work/huana/` 404 in production until `draft: false`. The URL is unchanged. Reverse: set `draft: false` in each `index.mdx`.
9. **Homepage copy moved verbatim to `/about/`** (hero intro, skill set, toolkit, contact lines, footer lines from `src/data/home.ts`), so nothing you wrote is lost when the old homepage is deleted. Reverse: delete or rewrite `src/content/docs/about/index.mdx`.

10. **Old routes removed in Phase 1, not Phase 8.** `src/pages/work/[slug].astro` would collide with Starlight's `/work/*` routes, and the old homepage components only served `src/pages/index.astro`. The archive and git history keep them. Reverse: `git checkout main -- <path>`.
11. **`@astrojs/mdx` stays a direct dependency**, configured with `optimize: { ignoreElementNames: ["a"] }`. Starlight adds MDX with `optimize: true` by default, which turns plain links into static HTML and skips the `a` to Link.astro mapping (new-tab handling). Alternative: drop the Link mapping and let off-site links open in the same tab. Reverse: remove `mdx(...)` from `astro.config.mjs` and `a` from the element map.
12. **Element map for plain Markdown.** `src/integrations/mdx-globals.mjs` injects `export const components = { a, img }` into every MDX file, so Markdown links use Link.astro and Markdown images use the shared image pipeline. A file that exports its own `components` is left alone. Reverse: delete `mdxElementMap()` from the config.
13. **Logo inlined** through a `SiteTitle` override instead of Starlight's `logo` option, which renders an `<img>` that cannot follow the theme colour. Reverse: delete the override and set `logo` in the config with light and dark files.
14. **Section index pages** are labelled "All work", "All notes", "All experiments" in the sidebar (and in previous/next links). Reverse: edit `sidebar.label` in each `index.mdx`.
15. **Theme without JavaScript.** Starlight hard-codes `data-theme="dark"` on `<html>` and its inline script switches it, so without JS the dark theme would always show. An `@media (scripting: none)` rule gives no-JS visitors the theme their OS prefers. Reverse: delete that block in `tokens/semantic.css`.

16. **Themes through CSS `light-dark()`.** Each semantic colour token holds both values, `light-dark(<light>, <dark>)`, and `color-scheme` follows Starlight's `data-theme`. One declaration per token matches a Figma variable with Light and Dark modes. Browsers older than mid-2024 (before Safari 17.5, Chrome 123, Firefox 120) ignore those values and show black text on white, which stays readable. Alternative: two blocks, `:root[data-theme="light"]` and `[data-theme="dark"]`, with every token repeated. Reverse: expand each `light-dark()` into the two blocks.
17. **Token naming.** CSS name = Figma path with `/` replaced by `-`; the first segment is the group, with one extra level for `color`, `type`, `motion` and `tone` (`--tone-note-text` = `tone/note/text`). Old names were mapped across (`--color-dark` became `--text-primary`, `--text-h1` became `--type-size-h1`, `--color-callout-note` became `--tone-note-text`). Alternative: keep the old flat names. Reverse: rename in `src/styles/tokens/` and run a find-and-replace.
18. **New dark palette** chosen to match the light one: warm neutral ramp extended to `neutral-950` (#161514) for the dark page, and a light partner (200 step) for each tone and accent. Every text pair is 7:1 or more in both themes. Alternative: any palette you set in Figma. Reverse: edit the values in `primitives.css`.
19. **Two new tones**, `danger` (red) and `success` (green), so Starlight's `:::danger` asides and badges have themed colours. Callout still offers note, insight, warning and muted. Reverse: remove the `--tone-danger-*` and `--tone-success-*` tokens and their Starlight mapping.
20. **Code blocks** use Starlight's Expressive Code with two vendored themes: `code-theme-dark.json` (the old theme) and `code-theme-light.json` (GitHub Light High Contrast, MIT, with comments darkened from #66707b to #4a525b and two background-only token colours fixed so every colour reaches 7:1). Alternative: Starlight's default themes, which do not reach AAA. Reverse: remove `expressiveCode.themes` from the config.
21. **Landing effect colours** are kept faint (alpha 0.05 to 0.1) so link text over all three circles stacked still reaches 7:1; `npm run contrast` checks that worst case. Reverse: raise the alphas in `--fx-circle-*` and accept the lower ratio, or keep text off the circles.
22. **Token docs are generated.** `npm run tokens` writes `docs-site/DESIGN-TOKENS.md` and a DTCG `docs-site/tokens.json` from the CSS; `npm run check` fails if they are stale. Alternative: a hand-written table. Reverse: delete the script and the `tokens -- --check` step.

23. **Case-study frontmatter changes** (the only edits besides imports and paths): `accent: color-accent-figwrite` became `accent: figwrite` (new accent names), cover `src` points at `./images/`, `draft: true`, and `featured: true` was added so the landing page has something to show in dev. `category: design-coding` is left in place but ignored by the new schema. Reverse: edit the frontmatter.
24. **Image props take paths.** `src="./images/x.png"` in Figure, ImageGrid and ZoomCanvas resolves relative to the MDX file (`src/lib/images.ts`), replacing the old `import x from ...` lines. Imported images still work. Reverse: none needed; imports remain supported.
25. **Cover, summary and accent bar** render through a `PageTitle` override for any page that sets them, as the old case-study layout did. Reverse: remove `PageTitle` from `components` in the config.
26. **Images moved with `git mv`** from `src/assets/work/<slug>/` to `src/content/docs/work/<slug>/images/` with their file names unchanged (including the spaces in `firstDesigns_Application - 1.png`), so history follows them. Reverse: move them back.

27. **Unreferenced media pruned after the build** (`src/integrations/prune-assets.mjs`). Plain image paths need a glob over `src/content/docs`, and Vite emits every globbed file, including images of draft pages (13 MB, publicly reachable at hashed URLs). The integration deletes files in `dist/_astro` that no built HTML, CSS, JS or XML mentions. Alternative: per-file image imports (what the brief rules out). Reverse: remove `pruneAssets()` from the config.
28. **Registry rewritten in Phase 3** (planned for Phase 7) because its import lines stopped making sense once components became global. Entries now carry `source` (custom, starlight, markdown) and snippets with paths into `src/content/docs/kitchen-sink/images/`; `check:registry` checks registry and auto-import list match both ways. Reverse: `git checkout main -- src/data/components.ts scripts/check-registry.mjs`.

29. **Lightbox is a prop, not a tag** (`lightbox` on Figure, ImageGrid, Carousel). One shared `<dialog>` (`components/ui/Lightbox.astro`) serves every image on the page. Alternative: a `<Lightbox>` wrapper tag. Reverse: add `src/components/mdx/Lightbox.astro` that renders `<CaseImage lightbox />` and register it.
30. **Dark-mode images by file name.** `flow.dark.png` beside `flow.png` is used in dark mode automatically, for Figure, ImageGrid, Carousel, plain Markdown images and covers; a `dark` prop overrides. Both are in the HTML and CSS shows one (`[data-theme-variant]` in base.css; follows the OS without JS). Lazy images that are hidden are not downloaded; an eager cover's light version is (known cost). Alternative: `<picture>` with `prefers-color-scheme` sources, which ignores the site's theme toggle. Reverse: drop `findDark` calls in CaseImage and PageTitle.
31. **ImageGrid is the gallery.** It gained `folder` + `alts` (+ `captions`); no separate Gallery component, so the case studies need no change. A wrong alt count fails the build and lists the files. Alternative: a `Gallery` alias. Reverse: register a second file that re-exports ImageGrid.
32. **No Accordion.** Native `<details>` works in MDX and Starlight styles it; documented in the registry as "Expandable section". Alternative: a component with an `open` prop. Reverse: add `mdx/Accordion.astro` wrapping `<details>`.
33. **Video plays in view, never under reduced motion, and never resumes after the reader pauses it.** No `autoplay` attribute, so without JS it waits for play. Alternative: `autoplay` attribute (ignores reduced motion). Reverse: in `mdx/Video.astro`.
34. **BeforeAfter control is a range input under the image** (dragging on the image is a shortcut). Without JS the two images stack with labels. Alternative: a handle on the image only. Reverse: in `mdx/BeforeAfter.astro`.
35. **DataTable names its scroll region with `aria-label`** (the caption text) instead of an id, so two tables with the same caption no longer produce duplicate ids.
36. **prose.css deleted.** Starlight's `.sl-markdown-content` styles tables, code, rules and details, themed through the token map. Components reset only `margin-inline`/`margin-block-end`, so they keep Starlight's spacing above them. Reverse: `git checkout main -- src/styles/prose.css` and port selectors to `.sl-markdown-content`.
37. **Registry covers Starlight built-ins, and the kitchen sink is generated from it** (`npm run kitchen-sink`; `check:registry` fails if the page is stale). Built in Phase 4 to test components; Phase 7 builds the styleguide on it. Placeholders were generated: PNGs with sharp, a 4 s WebM recorded from a canvas in headless Chrome (no ffmpeg on this machine). Reverse: delete `scripts/kitchen-sink.mjs` and write the page by hand.

38. **Fixed: content pages were not committed in Phases 1 to 3.** `.gitignore` had `docs/` (meant for the private log at the repo root), which also matched `src/content/docs/`. Images were tracked only because `git mv` keeps tracked files. The rules are now root-anchored (`/docs/`, `/design/`), and the pages are committed in the Phase 4 follow-up commit. Commits before it do not build from a clean checkout.

39. **Image widths and sizes follow the real layout.** `src/lib/sizes.ts` holds the column widths (720px, 960px wide) and builds `sizes` from Starlight's breakpoints (sidebar at 50rem, table of contents at 72rem) and ImageGrid's column count; checked against the layout at 17 viewport widths. Generated widths: 360, 480, 720, 960, 1080, 1440, 1920 (capped to the source). Before, every image claimed 60rem on desktop and 100vw on phones, so grid cells downloaded full-column files. Alternative: Astro's `layout: constrained` responsive images. Reverse: pass `sizes` to CaseImage.
40. **AVIF 75 + WebP 90 for every content image; WebP is the `<img>` fallback** (no PNG/JPG fallback: every supported browser decodes WebP). AVIF 75 measured about 30% smaller than AVIF 90 on the case-study screenshots with no visible change to small UI text (side-by-side crops). Alternative: AVIF 90 (the old setting). Reverse: `QUALITY` in `src/lib/picture.ts`.
41. **ZoomCanvas images are sized for 3x zoom** (widths 1440 to 4320, `sizes` = 3 columns): one file serves every zoom level without JS, so it is larger than a Figure. Lightbox files are capped at 3840px.
42. **Image audit is a report, not a gate** (`npm run images` writes `docs-site/IMAGE-AUDIT.md`). "Needs" is 2x the shown width at the widest layout, at least 1080px (3x phone). Low-resolution sources are yours to re-export, so they should not fail the build. Alternative: fail `npm run check` on "below 1x". Reverse: add a `--check` flag.

43. **Effects tiers** (`src/components/landing/fx-tier.js`, inlined in the landing `<head>`; `Effects.astro`). `static` (reduced motion, toggle off, or no JS), `light` (default: three radial-gradient circles, CSS transform animation, static grain), `full` (light plus a slow pointer drift). Full is earned by no Save-Data, 4+ GB device memory, 4+ cores, and a 1 s frame probe after load at 50+ fps with at most 3 frames over 34 ms. Alternative: full on by default. Reverse: in fx-tier.js.
44. **No motion without JS.** Without JS there is no toggle, so nothing may move for more than 5 s (WCAG 2.2.2): the layer is static. Alternative: CSS-only motion gated by `prefers-reduced-motion` alone. Reverse: drop the `:root:is([data-fx=...])` condition on the animation.
45. **Full tier adds pointer drift, not extra circles.** Five stacked circles pushed secondary text and links under 7:1 in the worst case. Alternative: extra circles at lower strength. Reverse: in Effects.astro, and add them to the contrast check.
46. **Effect tokens lowered** so text keeps 7:1 over the worst case (all circles stacked plus grain at its densest): `--fx-circle-1` 0.1/0.06 to 0.06/0.045, `--fx-circle-2` 0.08/0.05 to 0.05/0.04, `--fx-circle-3` 0.07/0.05 to 0.05/0.04 (light/dark alpha), `--fx-grain-opacity` 0.08/0.12 to 0.06/0.07. The contrast check now includes `--text-secondary` and grain. Reverse: restore the values; `npm run contrast` will report what fails.
47. **Motion toggle** ("Background motion", `aria-pressed`) sits under the hero, remembered in localStorage `fx` ("on"/"off", try/catch). Hidden under reduced motion, where nothing moves. Grain is a static SVG noise mask coloured with `--text-strong`, so no new token. `?fx=static|light|full` forces a tier for testing (the probe usually fails in dev, where Vite loads modules during it). Motion pauses off screen and in hidden tabs.

48. **The styleguide renders the kitchen sink live, in production too** (`getEntry` + `render`), so it always shows every component exactly as authored, and it ships with /styleguide/ (noindex, not in the sitemap or site search). Placeholder images ship with it. Alternative: styleguide in dev only. Reverse: wrap the `<Content />` block in `import.meta.env.DEV`.
49. **Tokens on the styleguide come from `docs-site/tokens.json`** (generated, Figma paths), so a new token shows up without editing the page. Light and dark sit side by side through `color-scheme` on each panel (`light-dark()` follows it). Grain opacity is a number, not shown in the panels.
50. **`Effects` has a `demo` prop** for side-by-side tiers; circle sizes moved from viewport units to container units (`cqmax`), the same on the landing page, where the layer is the viewport's size.
51. **`locals.starlightRoute` is read through `routeEntry()`** (`src/lib/images.ts`): Astro may render a `StarlightPage` slot before the route is set, and Starlight's getter throws. `locals.contentFile` (typed in `src/env.d.ts`) lets a page render another entry's MDX with its relative image paths.

52. **Removed:** `public/images/` (old homepage card images; covers live in each case-study folder) and `@astrojs/markdown-satteri` (no longer imported). **Added:** `sharp` as a devDependency (already installed by Astro; the image scripts import it directly, so it is now declared). Reverse: `git checkout main -- public/images`, `npm install` the package.
53. **a11y now covers every built page plus 404**, in both themes, at 1280 and 320px, with a sideways-scroll check; `--dev` adds the drafts and the kitchen sink. One accepted axe result: `label-content-name-mismatch` on Starlight's search button (its visible "Ctrl K" hint is not in the name; WCAG 2.5.3 is still met because the name contains the visible label "Search"). Reverse: remove it from `accepted` in `scripts/a11y.mjs`.
54. **Fixes found by the audit:** FileTree rows padded to 24px targets (2.5.8); AsciiDiagram's hidden code block uses `inert` instead of `aria-hidden`, so its copy button is not focusable while hidden (4.1.2).
55. **No-JS header:** without JS, the header's primary nav shows at every width and the theme select (which needs JS) is hidden (`@media (scripting: none)` in Header.astro). Before, phones without JS had no way to the wiki from the header. Alternative: a `<details>` menu. Reverse: delete that block.
56. **Budgets** (gzip, lazy images excluded, `npm run budget`): landing light and full tiers JS ≤ 35 KB, total ≤ 120 KB; wiki page JS ≤ 40 KB, total ≤ 150 KB. Most of the JS is Starlight's search UI, loaded when idle; it is counted. Measured in Phase 8: see HANDOFF.md. Alternative: exclude the idle search script. Reverse: change the numbers in `scripts/budget.mjs` and CLAUDE.md.
57. **CLAUDE.md, `specs/_project.md` and README.md rewritten from scratch** for the new stack. The old `_project.md` milestones and answered questions are in git history (`git show main:specs/_project.md`). CLAUDE.md gained a `## Paths` section.

Follow-up after review (2026-12-16, with Aksh):

58. **Styleguide trimmed:** Aside, Code, Icon, LinkButton and EntryList left off (`undocumented` in `mdx-globals.mjs`, allowed by `check:registry`); still usable in MDX. Plain Markdown tables dropped from the styleguide: DataTable is the one table. Badge and FileTree kept. Reverse: add registry entries back and remove the names from `undocumented`.
59. **Styleguide shows code:** each variant renders, then its snippet in a copyable, wrapping code block, with the how-to text under each component heading (generated by `npm run kitchen-sink`). Wrapping avoids Expressive Code's unnamed scroll regions (axe landmark-unique).
60. **Card is ours** (`src/components/mdx/Card.astro`, same props as Starlight's plus `image`, `alt`, `dark`, `lightbox`), so cards can carry an image through the shared pipeline. Styling is provisional until the new design. Reverse: put `Card` back in `starlightComponents` and delete the file.
61. **Empty list sections stay out of builds** (`src/lib/sections.mjs`): no sidebar group, no index page (the loader marks it draft), no header or `<IfPublished>` links until Work, Notes or Experiments holds a published page. Dev shows everything. Right now production has no Work section, as both case studies are drafts. Alternative: an empty "Nothing published here yet" page. Reverse: return `true` from `isLive`.
62. **`a11y --url=`** reuses a running dev server (Astro 7 allows one per project).

## Acceptance

- [ ] `npm run check` passes (format, lint, types, build, contrast, registry, archive).
- [ ] `npm run a11y` passes in light and dark themes.
- [ ] Archive hashes match `main`.
- [ ] A new case study needs only a folder, images and an MDX file.
- [ ] Budgets in CLAUDE.md met and reported (landing light tier, landing full tier, wiki page).
