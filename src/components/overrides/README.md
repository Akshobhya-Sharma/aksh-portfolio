# Starlight overrides

Each file here replaces one Starlight component, registered under `components` in `astro.config.mjs`.
Keep them thin: render Starlight's default where possible and only add what the design needs.
Route data comes from `Astro.locals.starlightRoute` (https://starlight.astro.build/reference/route-data/).

| File              | Replaces  | What it changes                                                                                      |
| ----------------- | --------- | ---------------------------------------------------------------------------------------------------- |
| `SiteTitle.astro` | SiteTitle | Inlines the logo SVG so it takes the theme's text colour (`currentColor`)                            |
| `Header.astro`    | Header    | Logo, search (wiki only), primary nav, LinkedIn and GitHub icon links, theme toggle                  |
| `Sidebar.astro`   | Sidebar   | Default sidebar, restyled with tokens                                                                |
| `PageFrame.astro` | PageFrame | Default frame plus the shared grain, `data-width` and `data-section` hooks                           |
| `Footer.astro`    | Footer    | Default footer (pagination) plus the shared site footer: opaque plate with LinkedIn link, glow strip |
| `Hero.astro`      | Hero      | Landing hero: display title with italic mint "focus", intro paragraph, two buttons                   |
