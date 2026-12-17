import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { accents } from "./lib/accents";
import { isLive, listSections } from "./lib/sections.mjs";

// Starlight's loader, plus: in production, the index page of a list section with no published
// page becomes a draft, so the build leaves it out (src/lib/sections.mjs).
const starlightLoader = docsLoader();
const loader: typeof starlightLoader = {
  ...starlightLoader,
  load: async (context) => {
    await starlightLoader.load(context);
    for (const section of listSections) {
      if (isLive(section, import.meta.env.DEV)) continue;
      const index = context.store.get(section);
      if (!index || index.data.draft) continue;
      // A new digest, or the store keeps the stored copy
      context.store.set({
        ...index,
        data: { ...index.data, draft: true },
        digest: `${index.digest}:empty`,
      });
    }
  },
};

// One `docs` collection holds every wiki page: work, notes, experiments, about.
// Starlight's own fields (title, description, draft, sidebar, template, ...) stay as documented;
// the fields below are shared by every section. Documented in templates/case-study.mdx.
export const collections = {
  docs: defineCollection({
    loader,
    schema: docsSchema({
      extend: ({ image }) =>
        z.object({
          summary: z.string().optional(), // also the meta description when `description` is unset
          date: z.coerce.date().optional(), // YYYY-MM-DD
          tags: z.array(z.string()).default([]),
          cover: z.object({ src: image(), alt: z.string().min(1) }).optional(),
          accent: z.enum(accents).optional(), // decoration only
          featured: z.boolean().default(false), // shown on the landing page (work only, newest first, no limit)
          width: z.enum(["default", "wide"]).default("default"), // wide: larger content column
        }),
    }),
  }),
};
