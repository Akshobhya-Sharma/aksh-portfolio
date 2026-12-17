/* global document, scrollY */ // page.evaluate callbacks run in the browser
// Regression check for the wiki frame: the left rail, the content column and the "On this page"
// column must all end where the frame ends, which is the top of the site footer (its hairline),
// on a short page and a long one, at every width where the columns exist. Fails with a message
// naming the column that is off. The same columns, same rule set: see "Frame" in src/styles/wiki.css.
//   npm run rails                 dev server (drafts included, so /work/ exists)
//   npm run rails -- --build      the built site (run `npm run build` first; needs /about/ and /portfolio/)
//   npm run rails -- --url=http://localhost:4321   a dev server that is already running
import puppeteer from "puppeteer-core";
import { findChrome, startServer } from "./lib/browser.mjs";

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const build = args.includes("--build");
// A short page and a long one; /work/ is a draft, so a built site uses /portfolio/ as the short one
const routes = build ? ["/portfolio/", "/about/"] : ["/work/", "/about/"];
const viewports = [
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];
const TOLERANCE = 1; // px

const external = option("url");
const server = external
  ? { url: external, stop: () => {} }
  : await startServer({ dev: !build, port: 4396 });
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });

let failures = 0;
try {
  for (const [width, height] of viewports) {
    for (const route of routes) {
      const page = await browser.newPage();
      await page.setViewport({ width, height });
      await page.goto(`${server.url}${route}`, { waitUntil: "networkidle0" });
      const bottoms = await page.evaluate(() => {
        const bottom = (selector) => {
          const el = document.querySelector(selector);
          return el ? el.getBoundingClientRect().bottom + scrollY : null;
        };
        return {
          "left rail (.sidebar)": bottom(".sidebar"),
          "content column (.main-pane)": bottom(".main-pane"),
          "TOC column (.right-sidebar-container)": bottom(".right-sidebar-container"),
          footer: document.querySelector(".site-footer")?.getBoundingClientRect().top + scrollY,
        };
      });
      const { footer, ...columns } = bottoms;
      const problems = Object.entries(columns)
        .filter(([, y]) => y === null || Math.abs(y - footer) > TOLERANCE)
        .map(([name, y]) =>
          y === null ? `${name} not found` : `${name} ends at ${Math.round(y)}px`,
        );
      const label = `${width}x${height} ${route}`;
      if (problems.length) {
        failures++;
        console.error(
          `FAIL ${label}: the footer starts at ${Math.round(footer)}px but ${problems.join("; ")}`,
        );
      } else {
        console.log(`ok   ${label}: all three columns end at the footer (${Math.round(footer)}px)`);
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.stop();
}
if (failures) {
  console.error(
    `\n${failures} case(s) failed: a rail or the content column does not reach the footer.`,
  );
  process.exit(1);
}
