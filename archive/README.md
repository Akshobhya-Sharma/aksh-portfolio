# Archive (read-only)

Byte-for-byte copies of the original case studies, taken from `main` before the Starlight migration (2026-12-16):

- `case-studies/figwrite.mdx`, `case-studies/huana.mdx`: the published MDX, with its original imports and components.
- `case-studies/work/`: everything that was in `src/assets/work/` (all case-study images).

This folder is reference only. Do not edit, move, format or rename anything in it. It is not part of the site build.

`npm run check:archive` compares every file here with the original on `main` (git blob hashes) and fails on any difference.

The working copies used by the site live in `src/content/docs/work/<slug>/`.
