// Makes components available in every MDX file under src/content/docs with no import lines.
//
// 1. `mdxImports` feeds astro-auto-import, which injects the import lines at build time.
// 2. `mdxElementMap()` injects `export const components = { a, img }`, so plain Markdown links
//    render through Link.astro and plain Markdown images (`![alt](./images/x.png)`) render through
//    MarkdownImage.astro (the shared image pipeline). @astrojs/mdx reads that export as defaults.
//
// To add a component: put it in src/components/mdx/ and add its path to `mdxComponents` below.

import { fileURLToPath } from "node:url";

const mdx = "./src/components/mdx";

/** Custom components. The file name is the tag name: Figure.astro -> <Figure />. */
export const mdxComponents = [
  `${mdx}/AsciiDiagram.astro`,
  `${mdx}/BeforeAfter.astro`,
  `${mdx}/Callout.astro`,
  `${mdx}/Card.astro`,
  `${mdx}/Carousel.astro`,
  `${mdx}/DataTable.astro`,
  `${mdx}/EntryList.astro`,
  `${mdx}/Figure.astro`,
  `${mdx}/IfPublished.astro`,
  `${mdx}/ImageGrid.astro`,
  `${mdx}/Quote.astro`,
  `${mdx}/Section.astro`,
  `${mdx}/StatCard.astro`,
  `${mdx}/StatGrid.astro`,
  `${mdx}/Video.astro`,
  `${mdx}/ZoomCanvas.astro`,
];

/**
 * Available in MDX but left off the styleguide on purpose (check:registry allows them):
 * page-structure helpers, and built-ins a case study does not need (Aside duplicates Callout,
 * Code duplicates fenced code blocks).
 */
export const undocumented = ["EntryList", "IfPublished", "Aside", "Code", "Icon", "LinkButton"];

/** Starlight built-ins, by name. Card is ours (adds an image), so it is not listed here. */
export const starlightComponents = [
  "Aside",
  "Badge",
  "CardGrid",
  "Code",
  "FileTree",
  "Icon",
  "LinkButton",
  "LinkCard",
  "Steps",
  "TabItem",
  "Tabs",
];

export const mdxImports = [
  ...mdxComponents,
  { "@astrojs/starlight/components": starlightComponents },
];

/** Element map injected as `export const components`. Paths resolve from the project root. */
const elementMap = {
  a: `${mdx}/Link.astro`,
  img: `${mdx}/MarkdownImage.astro`,
};

/** Astro integration: adds a Sätteri mdast plugin that injects the element map into .mdx files. */
export function mdxElementMap() {
  return {
    name: "mdx-element-map",
    hooks: {
      "astro:config:setup": ({ config }) => {
        const processor = config.markdown?.processor;
        if (processor?.name !== "satteri") {
          throw new Error("mdx-element-map: expects Astro's default Sätteri Markdown processor");
        }
        const lines = Object.entries(elementMap).map(
          ([tag, path]) =>
            `import __map_${tag} from ${JSON.stringify(fileURLToPath(new URL(path, config.root)))};`,
        );
        const map = Object.keys(elementMap)
          .map((tag) => `${tag}: __map_${tag}`)
          .join(", ");
        const value = `${lines.join("\n")}\nexport const components = { ${map} };`;
        processor.options.mdastPlugins.push({
          name: "mdx-element-map",
          before(tree, ctx) {
            if (ctx.sourceFormat !== "mdx") return; // .md files cannot hold ESM
            // A file that exports its own `components` keeps full control
            if (
              tree.children.some(
                (n) => n.type === "mdxjsEsm" && /export\s+const\s+components\b/.test(n.value),
              )
            )
              return;
            const first = tree.children.find((n) => n.type !== "yaml" && n.type !== "toml");
            if (first) ctx.insertBefore(first, { type: "mdxjsEsm", value });
          },
        });
      },
    },
  };
}
