/* global document, getComputedStyle, innerHeight, scrollTo, NodeFilter */ // page.evaluate callbacks run in the browser
// Advisory check for the background circles. The circle layer is fixed to the window, so a
// circle's path is the same in window coordinates whatever the scroll position; only the text
// moves under it. For every route, viewport and theme the script samples the path once (pausing
// the CSS animation and stepping it through one cycle), then scrolls the page in half-window
// steps and, at each step, checks whether the visible radius of any circle reaches body text
// (p, li, h1 to h3) that is not on a surface that mutes it. Some overlap while scrolling is
// expected; scripts/contrast-check.mjs stays the authority on contrast, so this flags regressions
// in size or placement, not single overlaps. Per case it reports the share of scroll samples with
// an overlap and the closest clear distance, and warns when that share passes 25%.
//   npm run circles                 warnings only, exit 0 (dev server: drafts and cards included)
//   npm run circles -- --strict     exit 1 when there are warnings
//   npm run circles -- --build      the built site (run `npm run build` first)
//   npm run circles -- --url=http://localhost:4321   a dev server that is already running
//   npm run circles -- --route=/about/   one route only
//
// Visible radius = 72% of the circle's radius (where 18% of the peak is left), plus 1.5cqw for
// the pointer parallax. Text on opaque or glass surfaces (cards, header, prev/next, toggle, rails,
// content column, wiki footer: a backdrop blur, or a background that is at least 85% opaque) is
// ignored.
import puppeteer from "puppeteer-core";
import { findChrome, startServer, useTheme } from "./lib/browser.mjs";

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const strict = args.includes("--strict");
const viewports = [
  [390, 844],
  [844, 390],
  [768, 1024],
  [1280, 800],
  [1920, 1080],
  [2560, 1440],
];
const themes = ["light", "dark"];
const routes = option("route")
  ? [`/${option("route").replace(/^\/+/, "")}`]
  : ["/", "/portfolio/", "/about/"];

const VISIBLE = 0.72; // share of the radius where 18% of the peak is left
const PARALLAX_CQW = 1.5;
const STEPS = 24; // samples along one animation cycle
const SHARE_LIMIT = 0.25;

const external = option("url");
const server = external
  ? { url: external, stop: () => {} }
  : await startServer({ dev: !args.includes("--build"), port: 4397 });
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });

/** In the page: each circle's visible radius and sampled centres, in window pixels. */
function circlePaths({ VISIBLE, PARALLAX_CQW, STEPS }) {
  const animations = document.getAnimations().filter((a) => a.animationName === "fx-float");
  animations.forEach((a) => a.pause());
  const duration = (a) => a.effect.getTiming().duration;
  const layer = document.querySelector(".fx:not([data-demo])");
  const cqw = layer.getBoundingClientRect().width / 100;
  const circles = [...layer.querySelectorAll(".fx__circle")].filter((el) => el.offsetWidth > 0);
  const discs = circles.map((el, i) => ({
    name: `circle ${i + 1}`,
    radius: (el.offsetWidth / 2) * VISIBLE + PARALLAX_CQW * cqw,
    el,
    path: [],
  }));
  for (let k = 0; k < STEPS; k++) {
    animations.forEach((a) => {
      a.currentTime = (k / (STEPS - 1)) * duration(a);
    });
    for (const d of discs) {
      const r = d.el.getBoundingClientRect();
      d.path.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }
  }
  return discs.map(({ name, radius, path }) => ({ name, radius, path }));
}

/** In the page: body text boxes (window pixels) that are not on a muting surface. */
function bodyText() {
  const muting = (el) => {
    for (
      let e = el;
      e && e !== document.body && e !== document.documentElement;
      e = e.parentElement
    ) {
      const cs = getComputedStyle(e);
      if (cs.backdropFilter !== "none") return true; // glass with blur
      // rgb(), rgba() or color(srgb ... / alpha) (what color-mix() computes to)
      const m = cs.backgroundColor.match(/(?:rgba?|color)\(([^)]+)\)/);
      if (!m) continue;
      const parts = m[1].split(/[ ,/]+/).filter(Boolean);
      const alpha =
        m[1].includes("/") || cs.backgroundColor.startsWith("rgba") ? Number(parts.at(-1)) : 1;
      if (alpha >= 0.85) return true; // opaque or near-opaque glass
    }
    return false;
  };
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el.checkVisibility() || el.closest("script, style, [hidden]"))
      continue;
    if (!el.closest("p, li, h1, h2, h3")) continue;
    if (getComputedStyle(el).position === "fixed" || muting(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0)
        texts.push({
          l: r.left,
          t: r.top,
          r: r.right,
          b: r.bottom,
          text: n.textContent.trim().slice(0, 40),
        });
    }
  }
  return texts;
}

const warnings = [];
for (const theme of themes) {
  for (const [width, height] of viewports) {
    for (const route of routes) {
      const page = await browser.newPage();
      await useTheme(page, theme);
      await page.setViewport({ width, height });
      // ?fx=light forces the animated tier so the paths can be sampled
      await page.goto(`${server.url}${route}?fx=light`, { waitUntil: "networkidle0" });
      const discs = await page.evaluate(circlePaths, { VISIBLE, PARALLAX_CQW, STEPS });
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      const scrolls = [];
      for (let y = 0; y < total - height; y += height / 2) scrolls.push(y);
      scrolls.push(Math.max(0, total - height));

      let overlapping = 0;
      let nearest = Infinity;
      let example = "";
      for (const y of scrolls) {
        await page.evaluate((y) => scrollTo(0, y), y);
        const texts = await page.evaluate(bodyText);
        let hit = false;
        for (const d of discs) {
          for (const t of texts) {
            const gap = Math.min(
              ...d.path.map(
                (p) =>
                  Math.hypot(Math.max(t.l - p.x, 0, p.x - t.r), Math.max(t.t - p.y, 0, p.y - t.b)) -
                  d.radius,
              ),
            );
            nearest = Math.min(nearest, gap);
            if (gap < 0) {
              hit = true;
              example ||= `${d.name} reaches "${t.text}" (${Math.round(-gap)}px)`;
            }
          }
        }
        if (hit) overlapping++;
      }
      const share = overlapping / scrolls.length;
      const label = `${theme} ${width}x${height} ${route}`;
      const line =
        `${label}: ${overlapping}/${scrolls.length} scroll samples overlap (${Math.round(share * 100)}%), ` +
        (nearest === Infinity ? "no text in reach" : `closest text ${Math.round(nearest)}px clear`);
      if (share > SHARE_LIMIT) {
        warnings.push(`${line}; e.g. ${example}`);
        console.log(`warn ${line}`);
      } else {
        console.log(`ok   ${line}`);
      }
      await page.close();
    }
  }
}
await browser.close();
server.stop();

if (warnings.length) {
  console.warn(
    `\n${warnings.length} case(s) over ${SHARE_LIMIT * 100}% of scroll samples (advisory):\n${warnings.join("\n")}`,
  );
  if (strict) process.exit(1);
} else {
  console.log(`\nNo case has circles reaching body text in over ${SHARE_LIMIT * 100}% of samples.`);
}
