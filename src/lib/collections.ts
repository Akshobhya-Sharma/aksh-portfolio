import { getCollection, type CollectionEntry } from "astro:content";

export type Entry = CollectionEntry<"docs">;

/** Drafts show in `npm run dev` only, matching Starlight's own routing. */
const visible = (entry: Entry) => import.meta.env.DEV || !entry.data.draft;

const newestFirst = (a: Entry, b: Entry) =>
  (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0);

/** Pages inside a section folder (e.g. "work"), excluding the section's own index page. */
export async function getSection(section: string): Promise<Entry[]> {
  const entries = await getCollection(
    "docs",
    (entry) => entry.id.startsWith(`${section}/`) && visible(entry),
  );
  return entries.sort(newestFirst);
}

/** Case studies with `featured: true`, newest first, at most three. */
export async function getFeatured(): Promise<Entry[]> {
  return (await getSection("work")).filter((entry) => entry.data.featured).slice(0, 3);
}

export const hrefOf = (entry: Entry) => `/${entry.id}/`;
