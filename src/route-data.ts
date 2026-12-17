// Starlight route middleware: runs before every Starlight page renders.
import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";

type SidebarEntry = StarlightRouteData["sidebar"][number];

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const { data } = route.entry;
  // `summary` doubles as the meta and Open Graph description, so authors write it once.
  // Starlight has already built the head tags, so update those too.
  if (!data.description && data.summary) {
    data.description = data.summary;
    for (const tag of route.head) {
      const key = tag.attrs?.name ?? tag.attrs?.property;
      if (tag.tag === "meta" && (key === "description" || key === "og:description")) {
        tag.attrs = { ...tag.attrs, content: data.summary };
      }
    }
  }

  // Flat sidebar: a case study lives in its own folder, which Starlight shows as a group named
  // after the slug with one link inside. Replace each such group with its link, so every page
  // appears once and a new case study needs no config.
  const flatten = (entries: SidebarEntry[]): SidebarEntry[] =>
    entries.map((entry) => {
      if (entry.type !== "group") return entry;
      const [only] = entry.entries;
      if (entry.entries.length === 1 && only?.type === "link") return only;
      return { ...entry, entries: flatten(entry.entries) };
    });
  route.sidebar = route.sidebar.map((entry) =>
    entry.type === "group" ? { ...entry, entries: flatten(entry.entries) } : entry,
  );

  // The table of contents starts with Starlight's page-title entry ("Overview" link to the H1).
  // Drop it when the page's own first heading is "Overview", so the word appears once.
  const items = route.toc?.items;
  if (items?.[0]?.slug === "_top" && items[1]?.text === "Overview") items.shift();
});
