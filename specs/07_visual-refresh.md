# Spec: Visual refresh (landing + internal page template)

Type: build Status: draft, paused 2026-12-16 (design assessment done, decisions recorded, not yet planned or built) Branch: `visual-refresh` (from `main`)

## Goal

Bring the landing page and the Starlight internal page template in line with Aksh's mockups: fix the spacing and layout defects, add the blurred three-circle background, and add micro-animations so the site feels more alive, without breaking the accessibility, no-JS and budget rules in `_project.md`.

## Inputs

- Mockups (authoritative direction, placeholder copy): `design/Portfolio/Landing page _ Explore.png`, `design/Portfolio/Internal page.png`.
- Design assessment, 2026-12-16 (local only: `design/` is gitignored):
  - `design/redesign/01-creative-brief.md`: creative director's vision and direction per role.
  - `design/redesign/02-visual-spec.md`: graphic designer's palette, orb, type, spacing and component values.
  - `design/redesign/03-ux-spec.md`: UX designer's 15-defect audit with root causes, IA fixes, wireframes, spacing table, states.
  - `design/redesign/04-motion-spec.md`: motion designer's tokens and micro-interaction table.
- Those four files hold the detail; this spec records what Aksh decided. Where they disagree with a decision below, this spec wins.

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

## Open questions (ask on resume)

- Footer wording and which email address to show (the mockup's address is not in the repo).
- Hero button labels: the mockup shows "Featured work" and "Explore portfolio"; the current build has "Explore my portfolio".
- Confirm the reading of decision 7.
- How the footer keeps the mockup's glow without circles behind its text (decision 1).

## Known defects to fix (summary; detail in `03-ux-spec.md`)

- Sidebar duplicates: `autogenerate` on `work/` makes a group per case-study folder. Fix: flatten in `src/route-data.ts`.
- "On this page" lists "Overview" twice: Starlight's own `_top` entry plus the case study's `## Overview`. Fix: drop `_top` when the first heading is "Overview". Headings are not changed.
- No project layout CSS: wiki columns and gutters are Starlight defaults. One spacing table, applied identically on landing and wiki, using only the existing scale.
- Summary table clips ("May 2026"): `DataTable.astro` sets `min-width: max-content`.
- Featured cards: unequal heights, padded image, coloured top bars, underlined titles. Target: 3 equal columns, flush image, whole card one link.
- Dead space above the footer, header without frame or social icons, loud active sidebar item, thick title bar.
- Column borders appearing to stop mid-page: verify in a live scroll before fixing (may be a full-page screenshot artefact).

## Next steps on resume

1. Answer the open questions.
2. Creative director coherence pass across `02`, `03`, `04` with the decisions above.
3. Turn this into an approved build spec, then `/build` phase by phase on `visual-refresh`.

## Unrelated, found during the assessment

- `scripts/shots.mjs` treats HTTP 304 as a failure, so with `--build` every width after the first is skipped. Workaround: one width per run.
