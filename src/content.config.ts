import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { accents } from "./lib/accents";

// One `docs` collection holds every wiki page: work, notes, experiments, about.
// Starlight's own fields (title, description, draft, sidebar, template, ...) stay as documented;
// the fields below are shared by every section. Documented in templates/case-study.mdx.
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: ({ image }) =>
        z.object({
          summary: z.string().optional(), // also the meta description when `description` is unset
          date: z.coerce.date().optional(), // YYYY-MM-DD
          tags: z.array(z.string()).default([]),
          cover: z.object({ src: image(), alt: z.string().min(1) }).optional(),
          accent: z.enum(accents).optional(), // decoration only
          featured: z.boolean().default(false), // shown on the landing page (work only, max 3)
          width: z.enum(["default", "wide"]).default("default"), // wide: larger content column
        }),
    }),
  }),
};
