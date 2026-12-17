/* global document, matchMedia, requestAnimationFrame, addEventListener, location */
// Motion tier. Inlined in <head> of every page (astro.config.mjs) so the tier is set before the
// first paint. Sets <html data-fx="static | light | full">:
//   static  no motion: reduced motion, or the reader turned motion off (remembered), or no JS
//   light   default: soft circles drift with CSS transforms only
//   full    earned: a capable device (no Save-Data, 4+ GB memory, 4+ cores) that also renders
//           a 1 s probe after load at 50+ fps with few long frames. Adds pointer drift.
// Testing: ?fx=static, ?fx=light or ?fx=full forces a tier (in dev the probe often fails: Vite
// loads modules during it). Reduced motion still wins.
// Keep it small: it blocks rendering. Effects.astro reads the result; the toggle writes "fx".
(() => {
  const root = document.documentElement;
  let stored = null;
  try {
    stored = localStorage.getItem("fx");
  } catch {
    /* storage blocked: default to motion on */
  }
  const forced = new URLSearchParams(location.search).get("fx");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && (forced === "static" || forced === "light" || forced === "full")) {
    root.dataset.fx = forced;
    return;
  }
  if (reduced || stored === "off") {
    root.dataset.fx = "static";
    return;
  }
  root.dataset.fx = "light";
  // Only the landing page can use the "full" tier (pointer drift): skip the frame probe elsewhere
  if (location.pathname !== "/") return;

  const nav = navigator;
  if (nav.connection && nav.connection.saveData) return;
  if ((nav.deviceMemory || 4) < 4 || (nav.hardwareConcurrency || 4) < 4) return;

  addEventListener("load", () => {
    let start = 0;
    let last = 0;
    let frames = 0;
    let long = 0;
    const tick = (t) => {
      if (!start) start = last = t;
      else {
        frames++;
        if (t - last > 34) long++; // a frame over two 60 Hz frames
        last = t;
      }
      if (t - start < 1000) return requestAnimationFrame(tick);
      const fps = (frames * 1000) / (t - start);
      if (fps >= 50 && long <= 3 && root.dataset.fx === "light") root.dataset.fx = "full";
    };
    // Measure only while the page is visible; a hidden tab does not run frames anyway
    if (document.visibilityState === "visible") requestAnimationFrame(tick);
  });
})();
