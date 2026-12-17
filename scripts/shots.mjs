// Screenshots of chosen routes at 320, 768 and 1280px in light and dark, for comparing with
// Figma exports. Output: screenshots/<route>/<width>-<theme>.png (gitignored).
//
//   npm run shots                       default routes, dev server (drafts included)
//   npm run shots -- work/figwrite/     only these routes (leading slash optional; "landing" is /)
//   npm run shots -- --build            the built site (run `npm run build` first)
//   npm run shots -- --motion           let animations run (default: reduced motion, static frame)
//   npm run shots -- --widths=375,1440  other widths
/* global document */ // page.evaluate callbacks run in the browser
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome, startServer, useTheme } from "./lib/browser.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];

// kitchen-sink is a draft: dev only (skipped with --build)
const defaultRoutes = ["/", "/portfolio/", "/work/", "/about/", "/styleguide/", "/kitchen-sink/"];
// Routes may omit the leading slash (Git Bash rewrites "/about/" into a Windows path)
const routes = args
  .filter((a) => !a.startsWith("--"))
  .map((r) => (r === "landing" ? "/" : `/${r.replace(/^\/+/, "")}`));
const widths = (option("widths") ?? "320,768,1280").split(",").map(Number);
const themes = ["light", "dark"];
const outDir = "screenshots";

const { url, stop } = await startServer({ dev: !flag("build"), port: 4398 });
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
try {
  for (const route of routes.length ? routes : defaultRoutes) {
    const dir = join(outDir, route.replace(/^\/|\/$/g, "").replaceAll("/", "_") || "landing");
    mkdirSync(dir, { recursive: true });
    for (const theme of themes) {
      const page = await browser.newPage();
      await useTheme(page, theme);
      if (!flag("motion")) {
        await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      }
      for (const width of widths) {
        await page.setViewport({ width, height: 900 });
        const response = await page.goto(url + route, { waitUntil: "networkidle0" });
        if (!response?.ok() && response?.status() !== 304) {
          console.warn(`skip ${route}: HTTP ${response?.status()}`);
          break;
        }
        // Lazy images load before the full-page capture
        await page.evaluate(() =>
          document.querySelectorAll("img[loading=lazy]").forEach((img) => (img.loading = "eager")),
        );
        await page.addStyleTag({ content: "astro-dev-toolbar { display: none !important; }" });
        await page.waitForNetworkIdle({ idleTime: 300 });
        const file = join(dir, `${width}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(file);
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  stop();
}
