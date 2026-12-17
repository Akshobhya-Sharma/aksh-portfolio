/* global document, getComputedStyle, innerHeight, scrollTo, NodeFilter */ // measure() runs in the browser
// Advisory geometry check for the background circles: along their whole path (the landing circles
// float up and down the right side, the wiki cluster turns about a corner point) does a circle's
// visible radius reach text that is not on an opaque surface? There, text sits on a circle's
// gradient, which scripts/contrast-check.mjs (still the authority on contrast) covers with its
// worst case, so an overlap is a design warning, not a failure.
//   npm run circles                 warnings only, exit 0 (dev server: drafts and cards included)
//   npm run circles -- --strict     exit 1 when there are warnings
//   npm run circles -- --build      the built site (run `npm run build` first)
//   npm run circles -- --url=http://localhost:4321   a dev server that is already running
//
// Visible radius = 72% of the circle's radius (where its gradient has 18% of the peak left), plus
// 1.5cqw for the pointer parallax of the landing layer. The path is sampled by pausing the CSS
// animations and stepping them through one full cycle. Text on an opaque surface (cards, header,
// prev/next, footer plate, toggle) is ignored. Wiki circles are fixed to the window, so they are
// checked at several scroll positions.
import puppeteer from "puppeteer-core";
import { findChrome, startServer, useTheme } from "./lib/browser.mjs";

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const strict = args.includes("--strict");
const widths = [320, 768, 1024, 1280, 1920];
const themes = ["light", "dark"];
const routes = ["/", "/portfolio/", "/about/"];

const VISIBLE = 0.72; // share of the radius where 18% of the peak is left
const PARALLAX_CQW = 1.5;
const STEPS = 24; // samples along one animation cycle

const external = option("url");
const server = external
  ? { url: external, stop: () => {} }
  : await startServer({ dev: !args.includes("--build"), port: 4397 });
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });

/** Runs in the page: sampled circle centres and text boxes off opaque surfaces, in window pixels. */
function measure({ VISIBLE, PARALLAX_CQW, STEPS }) {
  const box = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });

  const animations = document
    .getAnimations()
    .filter((a) => ["fx-float", "wiki-rotate"].includes(a.animationName));
  animations.forEach((a) => a.pause());
  const duration = (a) => a.effect.getTiming().duration;

  const circles = [
    ...document.querySelectorAll(".fx:not([data-demo]) .fx__circle, .wiki-glow__circle, .orb"),
  ].filter((el) => el.offsetWidth > 0);
  const discs = circles.map((el, i) => {
    const layer = el.closest(".fx, .wiki-glow, .site-footer__orbs");
    const landing = layer.classList.contains("fx");
    const fixed = layer.classList.contains("wiki-glow");
    const cqw = landing || !fixed ? layer.getBoundingClientRect().width / 100 : 0;
    return {
      name: `${landing ? "landing" : fixed ? "wiki" : "footer"} circle ${i + 1}`,
      radius: (el.offsetWidth / 2) * VISIBLE + (landing ? PARALLAX_CQW * cqw : 0),
      clipped: !fixed,
      layer,
      el,
      path: [],
    };
  });
  for (let k = 0; k < STEPS; k++) {
    animations.forEach((a) => {
      a.currentTime = (k / (STEPS - 1)) * duration(a);
    });
    for (const d of discs) {
      const r = d.el.getBoundingClientRect();
      d.path.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }
  }
  const out = discs.map((d) => ({
    name: d.name,
    radius: d.radius,
    path: d.path,
    clip: d.clipped ? box(d.layer.getBoundingClientRect()) : null,
  }));

  const opaque = (el) => {
    for (
      let e = el;
      e && e !== document.body && e !== document.documentElement;
      e = e.parentElement
    ) {
      const m = getComputedStyle(e).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (!m) continue;
      const parts = m[1].split(/[ ,/]+/).filter(Boolean);
      if (parts.length < 4 || Number(parts[3]) >= 0.99) return true; // rgb() or alpha ~1
    }
    return false;
  };
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el.checkVisibility() || el.closest("script, style, [hidden]"))
      continue;
    if (getComputedStyle(el).position === "fixed" || opaque(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight)
        texts.push({ ...box(r), text: n.textContent.trim().slice(0, 40) });
    }
  }
  return { discs: out, texts };
}

const warnings = new Set();
for (const theme of themes) {
  for (const width of widths) {
    for (const route of routes) {
      const page = await browser.newPage();
      await useTheme(page, theme);
      await page.setViewport({ width, height: 900 });
      // ?fx=light forces the animated tier so the paths can be sampled
      await page.goto(`${server.url}${route}?fx=light`, { waitUntil: "networkidle0" });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      // Window-fixed circles move over the text as the page scrolls: look at start, middle, end
      const scrolls = [0, Math.max(0, (height - 900) / 2), Math.max(0, height - 900)];
      let found = 0;
      let nearest = Infinity;
      for (const y of scrolls) {
        await page.evaluate((y) => scrollTo(0, y), y);
        const { discs, texts } = await page.evaluate(measure, { VISIBLE, PARALLAX_CQW, STEPS });
        for (const d of discs) {
          for (const t of texts) {
            const l = d.clip ? Math.max(t.l, d.clip.l) : t.l;
            const r = d.clip ? Math.min(t.r, d.clip.r) : t.r;
            const top = d.clip ? Math.max(t.t, d.clip.t) : t.t;
            const b = d.clip ? Math.min(t.b, d.clip.b) : t.b;
            if (l >= r || top >= b) continue;
            const gap = Math.min(
              ...d.path.map(
                (p) =>
                  Math.hypot(Math.max(l - p.x, 0, p.x - r), Math.max(top - p.y, 0, p.y - b)) -
                  d.radius,
              ),
            );
            nearest = Math.min(nearest, gap);
            if (gap < 0) {
              found++;
              warnings.add(
                `${theme} ${width}px ${route}: ${d.name} reaches "${t.text}" (${Math.round(-gap)}px)`,
              );
            }
          }
        }
      }
      console.log(
        `${found ? "warn" : "ok  "} ${theme} ${width}px ${route}: ` +
          (nearest === Infinity
            ? "no text in reach"
            : `closest text ${Math.round(nearest)}px clear`) +
          (found ? `, ${found} overlap(s)` : ""),
      );
      await page.close();
    }
  }
}
await browser.close();
server.stop();

if (warnings.size) {
  console.warn(`\n${warnings.size} overlap(s) (advisory):\n${[...warnings].join("\n")}`);
  if (strict) process.exit(1);
} else {
  console.log("\nNo circle reaches text that is not on an opaque surface.");
}
