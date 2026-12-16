// Starlight route middleware: runs before every Starlight page renders.
import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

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
});
