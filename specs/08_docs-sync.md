# Spec: Docs sync after the visual refresh

Type: docs Status: approved 2026-12-17 Branch: `visual-refresh`

## Goal

Every document describes the site as it is after spec 07 and its review fixes, so the branch can merge to `main` and deploy today.

## Scope

- `README.md`: features, structure, commands (`circles`, `rails`), components and folders added or removed by the refresh (SiteFooter, MotionToggle, SidebarList, Hero, Effects; Footer override and WikiGlow gone).
- `CLAUDE.md`: current state only, under ~40 lines; shared glass tokens (`--glass-bg`, `--glass-blur` in `base.css`).
- `src/components/overrides/README.md`: the override list matches `astro.config.mjs`.
- `docs-site/`: `DESIGN-TOKENS.md`, `tokens.json` and `IMAGE-AUDIT.md` regenerated (`npm run tokens`, `npm run images`).
- `specs/07_visual-refresh.md`: status line updated (built, reviewed, review fixes in `b920f37`, ready to merge). Decisions and prose untouched.
- `docs/` (gitignored, owner asked for updates this time): `00_case-study-writing-cheatsheet.md` corrected where components, props or tokens changed; `Aksh_Portfolio_Project_Log.md` gets one appended entry for the refresh, review and fixes (append only, no edits to past entries).

## Out of scope

- Code, styles, content pages and case-study prose.
- `design/`.
- Commit, merge and deploy (the owner does these).

## Acceptance

1. No document references a removed file, component, token or script (grep for `WikiGlow`, `overrides/Footer`, `fx-wiki-peak-scale` and the removed tokens returns only spec 07's history and the log).
2. Every `npm run` script in `package.json` is in README.md; CLAUDE.md lists those an agent runs.
3. CLAUDE.md is no more than ~40 lines, and every path it names exists.
4. `npm run check` passes.
5. The project log entry is appended at the end, dated 2026-12-17, and earlier entries are byte-identical.
