// List sections (folders of pages, like work/ or notes/) only go live once they hold a published
// page. Until then production has no sidebar group, no index page and no links to them, instead
// of an empty "nothing here yet" page. `npm run dev` shows everything, drafts included.
// Used by astro.config.mjs (sidebar), src/content.config.ts (index page), the Header override and
// <IfPublished> in MDX. Plain Node so astro.config.mjs can import it.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const listSections = ["work", "notes", "experiments"];

const docs = join(process.cwd(), "src/content/docs");

/** `draft: true` in a page's frontmatter. @param {string} file */
const isDraft = (file) => {
  const frontmatter = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  return /^draft:\s*true\b/m.test(frontmatter);
};

/** Does the section folder hold a published page, other than its own index? @param {string} section */
export function hasPublished(section) {
  const pages = readdirSync(join(docs, section), { recursive: true, encoding: "utf8" }).filter(
    (file) => /\.mdx?$/.test(file) && !/^index\.mdx?$/.test(file),
  );
  return pages.some((file) => !isDraft(join(docs, section, file)));
}

/**
 * Show a list section? Always in dev; in production only once it has a published page.
 * @param {string} section @param {boolean} dev
 */
export const isLive = (section, dev) =>
  dev || !listSections.includes(section) || hasPublished(section);
