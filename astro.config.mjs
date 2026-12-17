// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import AutoImport from "astro-auto-import";
import { readFileSync } from "node:fs";
import { ExpressiveCodeTheme } from "@astrojs/starlight/expressive-code";
import { mdxElementMap, mdxImports } from "./src/integrations/mdx-globals.mjs";
import { pruneAssets } from "./src/integrations/prune-assets.mjs";
import { isLive } from "./src/lib/sections.mjs";

const site = "https://uxaksh.ca";
// `astro dev` shows drafts and empty sections; builds leave them out (src/lib/sections.mjs)
const dev = process.argv.includes("dev");

/** A sidebar group listing a section folder, or nothing while the section has no published page. */
const listGroup = (/** @type {string} */ label, /** @type {string} */ directory) =>
  isLive(directory, dev) ? [{ label, items: [{ autogenerate: { directory } }] }] : [];
const ogImage = `${site}/open-graph-image.png`;

// Code block themes: both AAA on their own background, checked by `npm run contrast`
/** @param {string} file */
const codeTheme = (file) =>
  ExpressiveCodeTheme.fromJSONString(
    readFileSync(new URL(`./src/styles/${file}`, import.meta.url), "utf8"),
  );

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
        // Motion tier (before first paint): <html data-fx="static | light | full">, see fx-tier.js.
        // Comments are stripped: the script is inlined in every page.
        {
          tag: "script",
          content: readFileSync(
            new URL("./src/components/landing/fx-tier.js", import.meta.url),
            "utf8",
          )
            .replace(/\/\*[\s\S]*?\*\/|\s*\/\/.*$/gm, "")
            .trim(),
        },
        meta({ property: "og:image", content: ogImage }),
        meta({ property: "og:image:width", content: "1200" }),
        meta({ property: "og:image:height", content: "630" }),
        meta({ name: "twitter:image", content: ogImage }),
      ],
      customCss: [
        "./src/styles/fonts.css",
        "./src/styles/tokens/primitives.css",
        "./src/styles/tokens/semantic.css",
        "./src/styles/starlight.css",
        "./src/styles/base.css",
        "./src/styles/wiki.css",
      ],
      components: {
        SiteTitle: "./src/components/overrides/SiteTitle.astro",
        Header: "./src/components/overrides/Header.astro",
        PageFrame: "./src/components/overrides/PageFrame.astro",
        Sidebar: "./src/components/overrides/Sidebar.astro",
        PageTitle: "./src/components/overrides/PageTitle.astro",
        Footer: "./src/components/overrides/Footer.astro",
        Hero: "./src/components/overrides/Hero.astro",
      },
      // Each section is a folder in src/content/docs; its index.mdx is the "All ..." entry.
      // Work, Notes and Experiments appear once they hold a published page.
      sidebar: [
        { label: "Home", slug: "portfolio" },
        ...listGroup("Work", "work"),
        ...listGroup("Notes", "notes"),
        ...listGroup("Experiments", "experiments"),
        /* last, below all the work; label: sidebar.label in its frontmatter */
        { slug: "about" },
      ],
      expressiveCode: {
        themes: [codeTheme("code-theme-dark.json"), codeTheme("code-theme-light.json")],
        useStarlightUiThemeColors: false,
        styleOverrides: {
          borderRadius: "var(--radius-sm)",
          codeFontFamily: "var(--type-family-mono)",
          uiFontFamily: "var(--type-family-sans)",
        },
      },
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
    pruneAssets(),
  ],
});
