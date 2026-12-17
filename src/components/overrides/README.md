# Starlight overrides

Each file here replaces one Starlight component, registered under `components` in `astro.config.mjs`.
Keep them thin: render Starlight's default where possible and only add what the design needs.
Route data comes from `Astro.locals.starlightRoute` (https://starlight.astro.build/reference/route-data/).

| File              | Replaces  | What it changes                                                                                                             |
| ----------------- | --------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SiteTitle.astro` | SiteTitle | Inlines the logo SVG so it takes the theme's text colour (`currentColor`)                                                   |
| `Header.astro`    | Header    | Logo, search (every page except the landing page), primary nav, LinkedIn and GitHub icons, theme toggle                     |
| `PageFrame.astro` | PageFrame | Default frame plus the grain, effects layer, `data-width` and `data-section` hooks; renders `SiteFooter` and `MotionToggle` |
| `Sidebar.astro`   | Sidebar   | Renders `SidebarList` and the mobile menu footer, restyled with tokens                                                      |
| `PageTitle.astro` | PageTitle | Title (keeps `id="_top"`), plus summary, accent bar and cover image from the frontmatter                                    |
| `Hero.astro`      | Hero      | Landing hero: display title with italic mint "focus", intro paragraph, two buttons                                          |

`SidebarList.astro` is not registered. `Sidebar.astro` imports it: a copy of Starlight's sidebar list that adds a Phosphor icon to each top-level entry.
