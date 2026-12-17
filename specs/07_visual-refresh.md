# Spec: Visual refresh (landing + internal page template)

Type: build Status: built 2026-12-17 (phases 1-7), reviewed and released-checked 2026-12-17 (fixes `b920f37`, budget decision 28); ready to merge Branch: `visual-refresh` (from `main`)

## Goal

Bring the landing page and the Starlight internal page template in line with Aksh's mockups: fix the spacing and layout defects, add the blurred three-circle background, and add micro-animations so the site feels more alive, without breaking the accessibility, no-JS and budget rules in `_project.md`.

## Inputs

- Mockups (authoritative direction, placeholder copy): `design/Portfolio/Landing page _ Explore.png`, `design/Portfolio/Internal page.png`.
- Design assessment, 2026-12-16 (local only: `design/` is gitignored):
  - `design/redesign/01-creative-brief.md`: creative director's vision and direction per role.
  - `design/redesign/02-visual-spec.md`: graphic designer's palette, orb, type, spacing and component values.
  - `design/redesign/03-ux-spec.md`: UX designer's 15-defect audit with root causes, IA fixes, wireframes, spacing table, states.
  - `design/redesign/04-motion-spec.md`: motion designer's tokens and micro-interaction table.
  - `design/redesign/05-coherence-pass.md` (2026-12-17): creative director's resolution of conflicts between 02, 03, 04 and the decisions, with consolidated spacing and motion tables. Where 02 to 04 disagree with 05, 05 wins.
- Those five files hold the detail; this spec records what Aksh decided. Where they disagree with a decision below, this spec wins.

## Decisions (Aksh, 2026-12-16)

1. **Circles never interfere with text.** They are visual only. No text sits over the circles. The contrast check in `scripts/contrast-check.mjs` is not weakened (the graphic spec's "test at 40% of peak" proposal is rejected). Where the mockup shows circles behind the footer, the circles sit clear of the footer text, or the text sits on an opaque surface.
2. **Dark base is charcoal with noise/grain**, as in the mockup (graphic spec: `#262628` range plus the grain layer). Light theme keeps the warm paper base.
3. **Hero paragraph** (interim, Aksh's own wording, to be reviewed later by the content-writer and seo-specialist agents; keep it easy to edit in one place):
   > I find technology based solutions for real world problems. I use tech stacks that can empower the people I work with. I work with non-profit organisations, local businesses and individuals who want quality work without feeling like George Jetson, while still retaining full ownership.
4. **Featured work is capped at 3.**
5. **Header:** "about me" (not "about"). Social links: LinkedIn `https://www.linkedin.com/in/akshobhya-s/`, GitHub `https://github.com/Akshobhya-Sharma`.
6. **Sidebar uses short names and a flat list**, as in Aksh's sidebar screenshot (2026-12-16): Home; Work (All work, Figwrite, Huana, ...); Notes (All notes, ...); About me. One entry per page: no lowercase slug groups and no duplicate child (UX spec, IA fix 1). Short labels come from `sidebar.label` in frontmatter where the title is long (for example Huana).
7. **Micro-interactions in CSS, not JS, wherever possible.** Nothing moves when JS is off: this rule stays, for a reason. Interpretation to confirm on resume: movement (translate, scale, lift, entrance, reveal) is CSS but only applies once JS has set the existing `data-fx` flag; non-moving state feedback (colour, border, focus ring) works without JS, because it is accessibility feedback, not motion. JS is used only where CSS cannot do the job (scroll-in reveal, theme crossfade), and none of it runs without JS.
8. **Card images use a 5:4 crop.**

## Decisions (Aksh, 2026-12-17)

9. **Footer contact is LinkedIn, not email.** No email address is shown. The large serif link points to `https://www.linkedin.com/in/akshobhya-s/`. The line above it is copied verbatim from the About page: "I am currently employed, however, I am **open for small projects**." The no-tracking note stays below.
10. **Hero buttons use the mockup labels:** primary "Featured work" (in-page anchor to the featured section), secondary "Explore portfolio" (`/portfolio/`).
11. **Decision 7 confirmed as written:** movement is CSS gated on `data-fx` and off under reduced motion; colour, border and focus feedback work without JS; JS only for scroll-in reveal and theme crossfade.
12. **Footer glow uses an opaque footer plate.** Footer text sits on a solid `--surface-page` (or equivalent opaque) surface; the circles glow behind and around the plate's edges, never behind its text. The contrast check is unchanged.
13. **Circle strength is tuned to pass the unchanged contrast check**, then reviewed in the render (about 0.20 dark, 0.14 light: dimmer than the mockup, with size and falloff carrying the glow). The check is not scoped down by default.
14. **Featured cards keep the "Read case study" row** (visual only, `aria-hidden`; it sits outside the `<a>`, which wraps the title and is stretched over the card, so the link's name is the title — WCAG 2.5.3).
15. **The "Background motion" toggle stops automatic motion only** (orb drift, parallax, hero entrance, reveal). Hover and press movement follows `prefers-reduced-motion` and the `data-fx` gate.

## Decisions (Aksh, 2026-12-17, phase 5 review)

16. **Contrast check stays as is; light theme drops the grain** to free room for the light circles. Dark keeps grain.
17. **Landing circles live on the right and travel top to bottom.** Their drift is a slow vertical float down the right side of the page, not around the text. Running text keeps a readable measure (about 40em, e.g. 640px at 16px) so text and circles rarely meet. `npm run circles` is advisory: it reports overlaps but does not fail the build or sit in `check`.
18. **Wiki circles sit bottom-right, behind the "On this page" column**, and do not travel: at most a slow rotation of the cluster (automatic motion, so gated like the landing and paused by the "Background motion" toggle, which wiki pages now get too). Below the TOC breakpoint the cluster stays in the footer zone, static.

## Decisions (Aksh, 2026-12-17, post-build QA)

19. **Footer is its own full-width band** below a hairline, as in the mockup crops; the glow shows through it. Replaces 12. On wiki pages the footer, sidebar and "On this page" are translucent with blur (solid fallback without `backdrop-filter`, under reduced transparency and forced colours). Circles now move perceptibly (ambient 24s token, wiki turn 48s); dark circle peak 0.40 and grain 0.05 to stay inside the unchanged contrast check.
20. **Prev/next are compact** side by side; full width only when stacked below 40rem.
21. **Sidebar order:** Home, Work, Notes, Experiments, About me. Top-level entries carry Phosphor icons (house, briefcase, notebook, flask, user). Detail in `design/redesign/10-icons-and-skill-cards.md`.
22. **About "Skill set" is four icon cards** (mdx `Card` with `phosphor` prop); prose and h3 headings unchanged. `/portfolio/` gets a "Home" link card. BeforeAfter drags smoothly with pointer capture.
23. **Wide screens: one centred 1440px box** (`--page-max`). Header and footer bars and their hairlines run full width; their contents, the wiki frame and the landing content sit in the box, inset by page-pad. The motion toggle aligns to the box right edge; circles stay at the window edge. Prev/next cards are at least 200px wide from 40rem up. Detail in `design/redesign/11-wide-layout.md`.
24. **One circle layer on every page.** Wiki pages use the landing circles (same sizes, top-to-bottom float, tiering, toggle); WikiGlow is removed. On wiki pages the sidebar, content column and TOC all sit on glass; the footer sits below the frame and the rails end with it. Replaces 18.
25. **Circles are fixed to the viewport** and speed-capped (about 10 px/s phone, 14 tablet, 20 desktop on average; `--fx-pace`), smaller on phones; no backdrop-filter below 50rem. Detail in `design/redesign/12-motion-refine.md` and `13-viewport-circles.md`.
26. **Hero "focus" drifts through text-safe circle hues** (7:1 in both themes, 48s/72s); solid mint whenever automatic motion is off. Small screens get gentler entrance and reveal motion.
27. **Wiki rails are one shared rule set**; sidebar, content and TOC columns all end at the footer, enforced by `npm run rails`. Section index pages list entries as icon cards matching the sidebar icons.
28. **Landing total budget raised to 130 KB** (owner, 2026-12-17): fonts and covers, JS unchanged.

## Known defects to fix (detail in `03-ux-spec.md`)

- Sidebar duplicates: `autogenerate` on `work/` makes a group per case-study folder. Fix: flatten in `src/route-data.ts`.
- "On this page" lists "Overview" twice: Starlight's own `_top` entry plus the case study's `## Overview`. Fix: drop `_top` when the first heading is "Overview". Headings are not changed.
- No project layout CSS: wiki columns and gutters are Starlight defaults. One spacing table, applied identically on landing and wiki, using only the existing scale.
- Summary table clips ("May 2026"): `DataTable.astro` sets `min-width: max-content`.
- Featured cards: unequal heights, padded image, coloured top bars, underlined titles. Target: 3 equal columns, flush image, whole card one link.
- Dead space above the footer, header without frame or social icons, loud active sidebar item, thick title bar.
- Column borders appearing to stop mid-page: verify in a live scroll before fixing (may be a full-page screenshot artefact).

## Resolved values (summary of `05-coherence-pass.md`)

- **Palette:** dark ramp `#262628` / raised `#2f2f32` / tint `#38383c` / border `#5b5b60`; light unchanged. Links, focus and brand move to emerald; light accent text uses emerald 800. Static grain on both templates (0.04 dark, 0.05 light).
- **Spacing** (scale values only; <768 / 768-1023 / ≥1024): page pad 16/32/48, section 48/64/96, rule gap 48/64/64, block 24, card pad 16/24/24, grid gap 16/24/24. Retire `--layout-gap` and `--layout-section-pad-block`.
- **Sizes:** header 64, hero CTA 48, card footer row 56, prev/next min 72. Wiki frame: sidebar 15.5rem, TOC 12.5rem, article max 45rem.
- **Circles:** the landing layer covers the full page, anchored bottom-right in `cqw`; the wiki cluster is confined to the footer and static. Drift max 3cqw, scale 0.96 to 1.04. A circle's visible radius at drift extreme never touches text that is not on an opaque surface (cards, header, rails, prev/next, footer plate, toggle).
- **Footer:** one component for landing and wiki; opaque plate, left-aligned, max about 36em; 64px text-free glow strip below. Token `--type-size-contact` (not `-email`).
- **Motion gating:** user-initiated movement only under `prefers-reduced-motion: no-preference` and `:root[data-fx]`; automatic motion needs `data-fx` light or full. The wiki head sets `data-fx="static"`. Without JS: colour, border, decoration thickness, focus ring, active states. Transitions only on transform, opacity, colour, border-colour.
- **Out of scope:** lightbox motion; content or heading changes; Experiments in the sidebar until it has a published page.

## Acceptance criteria

1. Landing and wiki match the mockups' layout, palette and hierarchy at 1280 and 320px, with no placeholder copy.
2. `npm run check` passes with `scripts/contrast-check.mjs` not weakened; it gains a body-over-grain line.
3. `npm run a11y` passes WCAG 2.2 AA in both themes at 1280 and 320px; text that met 7:1 still does.
4. With JS off: all navigation works, nothing moves, the motion toggle is hidden, the header wraps cleanly at 320px.
5. Under `prefers-reduced-motion: reduce`: nothing moves; the theme switch is instant.
6. The sidebar is flat, one entry per page, with short labels; "Overview" appears once in "On this page".
7. Featured work shows at most 3 equal-height cards, each one link with a single accessible name, images 5:4.
8. A geometry check at 320, 768, 1024, 1280 and 1920px finds no circle's visible radius over text that is not on an opaque surface.
9. `npm run budget` stays within the landing and wiki budgets.
10. Keyboard order is logical and focus visible throughout; "Featured work" moves focus to the featured heading.

## Phases (the site works after each)

1. **Tokens and palette.** Charcoal and emerald ramps, semantic remap, spacing table, type scale, motion tokens. Run `contrast`, `tokens`, `check`.
2. **Shared shell.** Bordered header ("about me", LinkedIn and GitHub icons, nav states; search on wiki only). Footer component with plate. Wiki `data-fx="static"`. Grain on both templates, plus the contrast tool line.
3. **Wiki template.** Sidebar flatten, `_top` drop, `sidebar.label` for Huana and About me. Frame CSS, article rhythm, table fix, prev/next, rail states.
4. **Landing content.** Hero (decision 3 paragraph in one place, italic mint "focus", two buttons), rule, featured cards (cap 3, 5:4, single link, "Read case study").
5. **Circles.** Full-page landing layer, wiki footer cluster, strength tuned to pass, geometry assertion. Owner reviews the render (decision 13).
6. **Motion.** User-initiated CSS, then hero entrance, reveal and theme crossfade JS. Budget before and after.
7. **QA and polish.** `check`, `a11y`, `budget`, `shots`, JS off, reduced motion, 400% zoom, keyboard; mockup side by side; update `CLAUDE.md` if structure changed.

## Unrelated, found during the assessment

- `scripts/shots.mjs` treats HTTP 304 as a failure, so with `--build` every width after the first is skipped. Workaround: one width per run.
