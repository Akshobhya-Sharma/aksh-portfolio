// Page weight budget: loads each page type from the built site in Chrome (1280x800, nothing
// scrolled), records every response, and reports gzip sizes by type. Fails over budget.
//   npm run budget   (run `npm run build` first)
// Budgets are in CLAUDE.md ("Budgets"); change both together. Sizes are gzip (what most hosts
// send); images are counted as sent (already compressed). Starlight loads the Pagefind search UI
// (ui-core, about 27 KB) when the browser is idle, so it counts; the search index loads on use.
import { gzipSync } from "node:zlib";
import puppeteer from "puppeteer-core";
import { findChrome, startServer } from "./lib/browser.mjs";

const KB = 1024;
const pages = [
  // [label, path, budget: { js, total } in KB gzip]
  // Landing total raised 120 -> 130 on 2026-12-17 (owner): hosted fonts and cover images, JS unchanged.
  ["landing, light tier", "/?fx=light", { js: 35, total: 130 }],
  ["landing, full tier", "/?fx=full", { js: 35, total: 130 }],
  ["wiki page (/about/)", "/about/", { js: 40, total: 150 }],
];

const typeOf = (url, mime = "") => {
  if (/\.(woff2?|ttf|otf)(\?|$)/.test(url) || mime.includes("font")) return "font";
  if (mime.includes("javascript") || /\.m?js(\?|$)/.test(url)) return "js";
  if (mime.includes("css") || /\.css(\?|$)/.test(url)) return "css";
  if (mime.includes("html")) return "html";
  if (mime.startsWith("image/") || mime.startsWith("video/")) return "media";
  return "other";
};
const compressible = new Set(["html", "css", "js", "other"]);

const { url, stop } = await startServer({ dev: false, port: 4396 });
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
let over = 0;
try {
  for (const [label, path, budget] of pages) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.setCacheEnabled(false);
    const sizes = { html: 0, css: 0, js: 0, font: 0, media: 0, other: 0 };
    const files = [];
    page.on("response", async (response) => {
      if (!response.url().startsWith(url) || response.status() >= 300) return;
      const type = typeOf(response.url(), response.headers()["content-type"]);
      try {
        const body = await response.buffer();
        const size = compressible.has(type) ? gzipSync(body).length : body.length;
        sizes[type] += size;
        files.push({ type, size, url: response.url().slice(url.length) });
      } catch {
        /* redirects and aborted requests have no body */
      }
    });
    await page.goto(url + path, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 1500)); // let the effects probe and lazy work settle
    const total = Object.values(sizes).reduce((a, b) => a + b, 0);
    const fmt = (n) => `${(n / KB).toFixed(1)} KB`;
    const jsOk = sizes.js <= budget.js * KB;
    const totalOk = total <= budget.total * KB;
    if (!jsOk || !totalOk) over++;
    console.log(
      `${jsOk && totalOk ? "ok  " : "OVER"} ${label}: total ${fmt(total)} (budget ${budget.total} KB), ` +
        `JS ${fmt(sizes.js)} (budget ${budget.js} KB) | HTML ${fmt(sizes.html)}, CSS ${fmt(sizes.css)}, ` +
        `fonts ${fmt(sizes.font)}, images ${fmt(sizes.media)}`,
    );
    for (const f of files.filter((f) => f.type === "js").sort((a, b) => b.size - a.size))
      console.log(
        `       js ${fmt(f.size).padStart(9)}  ${f.url}${/ui-core|pagefind/.test(f.url) ? "  (Starlight search UI, idle-loaded)" : ""}`,
      );
    await page.close();
  }
} finally {
  await browser.close();
  stop();
}
process.exit(over ? 1 : 0);
