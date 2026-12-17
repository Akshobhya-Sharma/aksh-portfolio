// Accessibility check: axe-core (WCAG 2.0 to 2.2 A and AA, plus best practice) on every page, in
// both themes, at 1280px and 320px, plus a horizontal-scroll check at 320px (reflow, WCAG 1.4.10).
//   npm run a11y        every page in the built site (run `npm run build` first)
//   npm run a11y:dev    the dev server, including drafts (case studies, kitchen sink)
//   npm run a11y:dev -- --url=http://localhost:4321   use a dev server that is already running
//                       (Astro allows one dev server per project)
// Automated checks find about a third of issues: still test with a keyboard and a screen reader.
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome, startServer, useTheme } from "./lib/browser.mjs";

const axeSource = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);
const dev = process.argv.includes("--dev");

// Built pages: every index.html under dist (plus 404). Dev: the same pages plus drafts.
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name).replaceAll("\\", "/")],
  );
let paths;
try {
  paths = walk("dist")
    .filter((f) => f.endsWith("/index.html") || f === "dist/404.html")
    .map((f) =>
      f
        .replace(/^dist/, "")
        .replace(/index\.html$/, "")
        .replace(/\.html$/, ""),
    );
} catch {
  console.error("No dist/ folder: run `npm run build` first.");
  process.exit(2);
}
// Drafts, and section indexes that builds leave out while a section is empty (src/lib/sections.mjs)
if (dev)
  for (const path of [
    "/kitchen-sink/",
    "/work/figwrite/",
    "/work/huana/",
    "/work/",
    "/notes/",
    "/experiments/",
  ])
    if (!paths.includes(path)) paths.push(path);
paths = [...new Set(paths)].sort();

// Reviewed and accepted, with the reason. Matched on rule id and element.
const accepted = [
  {
    id: "label-content-name-mismatch",
    target: 'button[data-open-modal=""]',
    why: "Starlight's search button: its name, Search, is its visible label; Ctrl K is a shortcut hint (WCAG 2.5.3 passes)",
  },
];
const isAccepted = (v) =>
  accepted.some((a) => a.id === v.id && v.nodes.every((n) => n.target.join(" ") === a.target));

const runAxe = (page) =>
  page.evaluate(() =>
    // eslint-disable-next-line no-undef
    axe.run(
      { exclude: [["astro-dev-toolbar"]] },
      { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    ),
  );

const running = process.argv
  .find((a) => a.startsWith("--url="))
  ?.slice(6)
  .replace(/\/$/, "");
const { url, stop } = running
  ? { url: running, stop: () => {} }
  : await startServer({ dev, port: 4399 });
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
let failures = 0;
try {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage();
    await useTheme(page, theme);
    for (const path of paths) {
      const results = [];
      for (const width of [1280, 320]) {
        await page.setViewport({ width, height: 800 });
        const response = await page.goto(url + path, { waitUntil: "networkidle0" });
        if ((response?.status() ?? 500) >= 400 && !path.startsWith("/404")) {
          console.log(`${path} (${theme}): HTTP ${response?.status()}`);
          failures++;
          break;
        }
        await page.evaluate(axeSource);
        const violations = (await runAxe(page)).violations.filter((v) => !isAccepted(v));
        const overflow =
          width === 320 &&
          // eslint-disable-next-line no-undef
          (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth));
        results.push({ width, violations, overflow });
      }
      const count = results.reduce((n, r) => n + r.violations.length + (r.overflow ? 1 : 0), 0);
      failures += count;
      console.log(
        `${count ? "FAIL" : "ok  "} ${path} (${theme}): ` +
          results.map((r) => `${r.violations.length} at ${r.width}px`).join(", ") +
          (results.some((r) => r.overflow) ? ", horizontal scroll at 320px" : ""),
      );
      for (const r of results)
        for (const v of r.violations) {
          console.log(`  - ${v.id} (${v.impact}, ${r.width}px): ${v.help}`);
          for (const n of v.nodes.slice(0, 5)) console.log(`      ${n.target.join(" ")}`);
        }
    }
    await page.close();
  }
} finally {
  await browser.close();
  stop();
}
console.log(
  failures ? `\n${failures} problems` : `\nNo problems on ${paths.length} pages, both themes.`,
);
for (const a of accepted) console.log(`Accepted: ${a.id} on ${a.target}: ${a.why}`);
process.exit(failures ? 1 : 0);
