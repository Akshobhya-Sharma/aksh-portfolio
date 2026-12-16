# Handoff: Starlight migration

Branch `starlight-migration`, pushed to origin after every phase. `main` was not touched, merged into or deployed. Full decision log with alternatives: `specs/06_starlight-migration.md` ("Decisions made while you were away", entries 1 to 57).

## 1. What was done

| Phase             | Commit           | Result                                                                                                                                                                                                                                                                 |
| ----------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 Backup and plan | 5b0b9b2          | Originals copied byte for byte into `archive/case-studies/` with a README; `npm run check:archive`; migration spec 06                                                                                                                                                  |
| 1 Foundation      | 90971ef, fab9365 | Starlight 0.43 on Astro 7.5. Sidebar Home, Work, About, Notes, Experiments. Overrides (SiteTitle, Header, Sidebar, PageFrame, Footer). Landing at `/` with "Explore my portfolio". Old homepage copy moved verbatim to `/about/`. robots.txt, 404, sitemap, Open Graph |
| 2 Tokens          | bd1654c          | Primitives and semantic tokens, light and dark through `light-dark()`, mapped onto Starlight. AAA code themes. Contrast check covers both themes (151 pairs). Generated token docs with Figma paths                                                                    |
| 3 Content         | 7f9451d          | Case studies as `work/<slug>/index.mdx` with images beside them, `draft: true`. Shared frontmatter schema. Components available with no imports; image paths relative to the MDX file. Unused media pruned from the build                                              |
| 4 Components      | a1749c7, aebe6ff | Carousel, Video, BeforeAfter, Lightbox, automatic dark-mode images, ImageGrid `folder`, DataTable id fix. Registry covers Starlight built-ins; generated kitchen sink. Follow-up commit tracks the content pages (see Known issues)                                    |
| 5 Image quality   | ddb9d2b          | `sizes` and widths from the real layout, AVIF 75 + WebP 90, image audit (`npm run images`), image guidelines in the template                                                                                                                                           |
| 6 Landing effects | 54711cc          | Static, light and full tiers; tier picked before paint; motion toggle remembered; pauses off screen; static without JS or under reduced motion                                                                                                                         |
| 7 Workbench       | 4663fc8          | `/styleguide/`: type, every token in both themes, effects tiers, every component live                                                                                                                                                                                  |
| 8 Cleanup         | (this commit)    | Deleted `public/images/` and an unused package. a11y covers every page in both themes. Budget script. No-JS header nav. CLAUDE.md, `specs/_project.md` and README.md rewritten                                                                                         |

## 2. Decisions and how to reverse them

The ones you are most likely to want to change. Every other decision is in the spec.

| Decision                                                                               | Reverse                                                                                                                        |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Wiki home is `/portfolio/` (sidebar "Home"), CTA points there                          | Rename `src/content/docs/portfolio/`, update `sidebar` in `astro.config.mjs` and `landing.cta.link` in `src/pages/index.astro` |
| Case studies are drafts, so production has none yet                                    | `draft: false` in each `src/content/docs/work/<slug>/index.mdx`                                                                |
| Landing is `src/pages/index.astro` (StarlightPage, splash), not a content page         | Move the markup into a Hero override                                                                                           |
| Components auto-imported with `astro-auto-import` (MIT, build-time only)               | Remove the integration, add imports to each MDX file                                                                           |
| Callout kept beside Starlight's Aside; no Accordion (native `<details>` instead)       | Swap usages / build `Accordion.astro`                                                                                          |
| New dark palette and two new tones (danger, success)                                   | Edit `src/styles/tokens/primitives.css` and `semantic.css`                                                                     |
| AAA code themes instead of Starlight's defaults                                        | Remove `expressiveCode.themes` in `astro.config.mjs`                                                                           |
| AVIF 75 + WebP 90 for all content images                                               | `QUALITY` in `src/lib/picture.ts`                                                                                              |
| Effects: light by default, full only when the device earns it, never moving without JS | `src/components/landing/fx-tier.js`, `Effects.astro`                                                                           |
| Effect circles faint enough for 7:1 text everywhere                                    | Raise `--fx-circle-*` in `semantic.css`; `npm run contrast` shows what fails                                                   |
| Styleguide ships to production (noindex, not in sitemap or search)                     | Wrap its content in `import.meta.env.DEV`                                                                                      |
| Budgets include Starlight's idle-loaded search script                                  | Change the numbers in `scripts/budget.mjs` and CLAUDE.md                                                                       |
| Header nav shows at every width without JS; theme select hidden without JS             | Delete the `@media (scripting: none)` block in `Header.astro`                                                                  |

## 3. When you're back

### Figma variables to tokens

1. Open `docs-site/DESIGN-TOKENS.md`. It lists every token with its Figma path (`surface/page` = `--surface-page`). Collections: Primitives (one mode) and Semantic (Light, Dark).
2. Raw values (colours, sizes, radii) go in `src/styles/tokens/primitives.css`. Semantic tokens point at primitives in `semantic.css` as `light-dark(<light>, <dark>)`.
3. `npm run contrast` (fails on any text pair under 7:1 in either theme, effects included), then `npm run tokens` to refresh the docs. `docs-site/tokens.json` is DTCG format if you want to compare with a Figma export plugin.

### Preview a design change

1. `npm run dev`, then open http://localhost:4321/styleguide/: every token, both themes side by side, effects tiers, every component.
2. Landing: http://localhost:4321/. Add `?fx=static`, `?fx=light` or `?fx=full` to force a tier (dev usually stays on light because the frame probe runs while Vite is loading).
3. Real content: `/work/figwrite/`, `/work/huana/` (drafts, dev only), and `/kitchen-sink/` for every component on one page.
4. Theme: the picker in the header, or your OS setting.

### Screenshots and checks

- `npm run shots`: 320, 768 and 1280px, light and dark, into `screenshots/<route>/`. Pick routes with `npm run shots -- work/figwrite/`, other widths with `--widths=375,1440`, animations with `--motion`.
- Before committing: `npm run check`. Then `npm run build && npm run a11y && npm run budget`, and `npm run a11y:dev` for the drafts.

## 4. Image audit

Full report: `docs-site/IMAGE-AUDIT.md` (`npm run images` regenerates it). Sources were not changed.

Re-export (shown in two-column grids, need at least 1080px wide):

- Figwrite: `FigWriteLogo.png` (780px), and eight plugin screens at 690px: `ExportEmptyState`, `ExportFrameSelected`, `ExportRowAndColSelected`, `ExportSuccessful`, `ImportEmptyState`, `ImportFrameSelected`, `ImportSheetInformation`, `ImportSuccessful`.
- Huana: `huana-cover.png` is 1280px; covers need 1920px.

Also worth a look:

- `research-phase.png` is 16312px tall, and `huana-moodboard.png` is 3.9 MB. Both build fine but slow the build; export smaller if the detail is not needed.
- Nine files are in the folders but not used on any page (the build drops them): `ExportToExcel`, `ExportUploadFailed`, `ExportUploadSuccessful`, `ImportFromExcel`, `ImportSheetUploaded`, `mvpHowItWorks`, `mvpLogbookDelete`, `mvpLogoutDialog`, `mvpLogSession`. Delete them or use them.
- Dark versions: none exist yet. Export `name.dark.png` beside `name.png` where a screen has a dark design.

Export rules are in the IMAGES comment at the top of `templates/case-study.mdx`.

## 5. Known issues and not done

- **The production build has no case studies.** Both are `draft: true`, so `/work/figwrite/` and `/work/huana/` 404 in production and the landing page's featured section is empty. Set `draft: false` when you have reviewed them.
- **Commits before aebe6ff do not build from a clean checkout.** A `docs/` ignore rule also matched `src/content/docs/`; fixed in aebe6ff. Use that commit or later.
- **Dark mode downloads the light cover too.** The light cover is eager (fast first paint); in dark mode the dark one is shown and the light one is fetched anyway. Only applies once a cover has a `.dark` file.
- **Featured work images** on the landing page use Astro's `Image` at quality 80 (WebP only), not the AVIF + WebP pipeline. They are small; switch to `pictureSources` if you want them to match.
- **Old frontmatter key** `category: design-coding` stays in both case studies (your text, left untouched); the new schema ignores it.
- **Deploy** still runs manually from `main`. Nothing was deployed. After merging, run the workflow and check https://uxaksh.ca.
- **Not done:** your landing design itself (the landing is a placeholder with the effects system ready), and any rewrite of case-study prose (out of scope by your rule).

### Measured (production build, gzip, cache off)

| Page                  | Total    | JS      | Budget            |
| --------------------- | -------- | ------- | ----------------- |
| Landing, light tier   | 88.5 KB  | 29.1 KB | 120 KB / 35 KB JS |
| Landing, full tier    | 85.2 KB  | 29.1 KB | 120 KB / 35 KB JS |
| Wiki page (`/about/`) | 103.0 KB | 30.4 KB | 150 KB / 40 KB JS |

26.5 KB of the JS is Starlight's search UI, loaded when the browser is idle. The 3.3 KB difference between the two landing runs is the favicon, which the browser fetches once.

### Final checks (2026-12-16)

- `npm run check`: pass.
- `npm run a11y`: no problems on 8 built pages, light and dark, 1280 and 320px. `npm run a11y:dev`: no problems on 11 pages, drafts included. One accepted result: Starlight's search button name ("Search") does not include its "Ctrl K" hint; WCAG 2.5.3 still passes.
- Archive: 41 of 41 files match `main` byte for byte (git blob hashes), checked twice: by `npm run check:archive` and by a separate `git hash-object` comparison.

## 6. Manual checks for you

Automated tests cannot cover these:

- [ ] **Phone:** the landing page, a case study and the sidebar menu on your own phone. Scroll the long Huana page to confirm nothing crashes.
- [ ] **Screen readers:** VoiceOver (Safari, macOS or iOS) and NVDA (Firefox or Chrome, Windows). Check the landing page, the sidebar, search, the theme picker, a case study's "On this page", and on `/kitchen-sink/` the lightbox, carousel, before/after slider, video and ZoomCanvas.
- [ ] **400% zoom** (1280px window): no sideways scroll, the sidebar becomes the menu, images and grids stack.
- [ ] **Keyboard only:** skip link, header, sidebar, search (Ctrl K), theme picker, every component on `/kitchen-sink/`, and the motion toggle on the landing page. Focus is always visible and never trapped (the lightbox returns focus when it closes).
- [ ] **Both themes:** every page above in light and dark, plus once with the OS set to reduce motion (nothing moves; the motion toggle is hidden) and once with JS off (every page reads and navigates).
