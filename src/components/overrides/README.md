# Starlight overrides

Each file here replaces one Starlight component, registered under `components` in `astro.config.mjs`.
Keep them thin: render Starlight's default where possible and only add what the design needs.
Route data comes from `Astro.locals.starlightRoute` (https://starlight.astro.build/reference/route-data/).

| File              | Replaces  | What it changes                                                                                                |
| ----------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| `SiteTitle.astro` | SiteTitle | Inlines the logo SVG so it takes the theme's text colour (`currentColor`)                                      |
| `Header.astro`    | Header    | Logo, search, primary nav links, theme toggle. Theme toggle also on mobile pages without a sidebar (landing)   |
| `Sidebar.astro`   | Sidebar   | Default sidebar, restyled with tokens                                                                          |
| `PageFrame.astro` | PageFrame | Default frame plus `data-width` (frontmatter `width: wide` widens the content column) and `data-section` hooks |
| `Footer.astro`    | Footer    | Default footer (pagination) plus the site footer line                                                          |
