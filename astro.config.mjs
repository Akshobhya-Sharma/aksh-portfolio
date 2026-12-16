// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import AutoImport from "astro-auto-import";
import { mdxElementMap, mdxImports } from "./src/integrations/mdx-globals.mjs";

const site = "https://uxaksh.ca";
const ogImage = `${site}/open-graph-image.png`;

/** @param {Record<string, string>} attrs */
const meta = (attrs) => ({ tag: /** @type {const} */ ("meta"), attrs });

// Fonts the first paint needs: heading light + body regular (see src/styles/fonts.css)
const preloadFonts = ["newsreader-latin-300-normal", "figtree-latin-400-normal"].map((name) => ({
  tag: /** @type {const} */ ("link"),
  attrs: {
    rel: "preload",
    href: `/fonts/${name}.woff2`,
    as: "font",
    type: "font/woff2",
    crossorigin: true,
  },
}));

// https://astro.build/config
export default defineConfig({
  // Custom domain via public/CNAME; static output for GitHub Pages
  site,
  output: "static",
  integrations: [
    // Our own sitemap config: Starlight skips its built-in one when this is present.
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith("/styleguide") }),
    starlight({
      title: "Aksh",
      description:
        "Aksh is a tech generalist working in UX design, accessibility and front-end development.",
      favicon: "/favicon.svg",
      head: [
        ...preloadFonts,
        meta({ property: "og:image", content: ogImage }),
        meta({ property: "og:image:width", content: "1200" }),
        meta({ property: "og:image:height", content: "630" }),
        meta({ name: "twitter:image", content: ogImage }),
      ],
      customCss: [
        "./src/styles/fonts.css",
        "./src/styles/tokens.css",
        "./src/styles/starlight.css",
      ],
      components: {
        SiteTitle: "./src/components/overrides/SiteTitle.astro",
        Header: "./src/components/overrides/Header.astro",
        PageFrame: "./src/components/overrides/PageFrame.astro",
        Sidebar: "./src/components/overrides/Sidebar.astro",
        Footer: "./src/components/overrides/Footer.astro",
      },
      // Each section is a folder in src/content/docs; its index.mdx is the "Overview" entry.
      sidebar: [
        { label: "Home", slug: "portfolio" },
        { label: "Work", items: [{ autogenerate: { directory: "work" } }] },
        { label: "About", slug: "about" },
        { label: "Notes", items: [{ autogenerate: { directory: "notes" } }] },
        { label: "Experiments", items: [{ autogenerate: { directory: "experiments" } }] },
      ],
      routeMiddleware: "./src/route-data.ts",
      pagefind: true,
      lastUpdated: false,
      credits: false,
    }),
    // Our own MDX config (Starlight then skips its own). optimize stays on, but links keep going
    // through the element map (Link.astro); see src/integrations/mdx-globals.mjs.
    mdx({ optimize: { ignoreElementNames: ["a"] } }),
    AutoImport({ imports: mdxImports }),
    mdxElementMap(),
  ],
});
