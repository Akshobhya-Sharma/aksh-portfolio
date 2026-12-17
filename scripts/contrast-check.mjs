// Checks every text/surface pair in both themes, resolved from the token files, plus the two
// code-block themes. Fails (exit 1) on any pair under its minimum.
//   text 7:1 (AAA aim), links in tinted boxes 7:1, large/decorative accents 4.5:1, UI borders and focus 3:1.
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const css = read("src/styles/tokens/primitives.css") + read("src/styles/tokens/semantic.css");

// Last declaration wins, except the dark-only overrides block, which only matters for numbers.
const tokens = {};
for (const [, name, value] of css.matchAll(/(--[\w-]+):\s*([^;]+);/g))
  tokens[name] ??= value.trim();

function resolve(value, theme, seen = new Set()) {
  value = value.replace(
    /light-dark\(\s*((?:[^,()]|\([^()]*\))+),\s*((?:[^()]|\([^()]*\))+)\)/g,
    (_, l, d) => (theme === "light" ? l.trim() : d.trim()),
  );
  return value.replace(/var\((--[\w-]+)\)/g, (_, name) => {
    if (seen.has(name)) throw new Error(`cycle at ${name}`);
    if (!(name in tokens)) throw new Error(`unknown token ${name}`);
    return resolve(tokens[name], theme, new Set([...seen, name]));
  });
}

/** Parses #rrggbb or rgb(r g b / a) into [r, g, b, a]. */
function parse(color) {
  const hex = color.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hex) {
    const n = (i) => parseInt(hex[1].slice(i, i + 2), 16);
    return [n(0), n(2), n(4), hex[2] ? parseInt(hex[2], 16) / 255 : 1];
  }
  const rgb = color.match(/^rgb\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/);
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 1 : +rgb[4]];
  throw new Error(`cannot parse colour "${color}"`);
}
const over = ([r, g, b, a], [R, G, B]) => [
  r * a + R * (1 - a),
  g * a + G * (1 - a),
  b * a + B * (1 - a),
  1,
];
const lum = ([r, g, b]) => {
  const c = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (fg, bg) => {
  const [hi, lo] = [lum(over(fg, bg)), lum(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const color = (token, theme) => parse(resolve(`var(${token})`, theme));

// ---- Pairs: [foreground, [backgrounds], minimum, what it is] ----
const surfaces = ["--surface-page", "--surface-raised", "--surface-tint", "--surface-nav"];
const tones = ["note", "insight", "warning", "danger", "success", "muted"];
const toneSurfaces = tones.map((t) => `--tone-${t}-surface`);
const accents = Object.keys(tokens).filter((n) => /^--accent-(?!brand)/.test(n));

const pairs = [
  ["--text-strong", surfaces, 7, "headings"],
  [
    "--text-primary",
    [...surfaces, "--surface-code-inline", "--accent-brand-surface"],
    7,
    "body text",
  ],
  ["--text-primary", toneSurfaces, 7, "body text in callouts and asides"],
  ["--text-secondary", [...surfaces, "--surface-code-inline"], 7, "secondary text"],
  ["--text-link", surfaces, 7, "links"],
  ["--text-link", toneSurfaces, 7, "links in callouts"],
  ["--text-on-accent", ["--accent-brand"], 7, "button text"],
  ["--text-on-inverse", ["--surface-inverse"], 7, "skip link text"],
  ...tones.map((t) => [
    `--tone-${t}-text`,
    [`--tone-${t}-surface`, "--surface-page"],
    7,
    `${t} tone label`,
  ]),
  ...accents.map((a) => [
    a,
    ["--surface-page", "--surface-raised"],
    4.5,
    "project accent (large text, decoration)",
  ]),
  ["--border-strong", [...surfaces, ...toneSurfaces], 3, "UI borders"],
  ["--border-focus", [...surfaces, ...toneSurfaces, "--accent-brand-surface"], 3, "focus ring"],
];

let failures = 0;
const report = (pass, value, min, label) => {
  if (!pass) failures++;
  console.log(`${pass ? "PASS" : "FAIL"} ${value.toFixed(2)}:1 (min ${min})  ${label}`);
};

for (const theme of ["light", "dark"]) {
  console.log(`\n== ${theme} theme ==`);
  for (const [fg, backgrounds, min, what] of pairs) {
    for (const bg of backgrounds) {
      const value = ratio(color(fg, theme), color(bg, theme));
      report(value >= min, value, min, `${what}: ${fg} on ${bg}`);
    }
  }
  // "focus" gradient (Hero.astro): every stop, and the blend halfway between neighbours, as text
  // on the page. Order: mint, teal, plum, rust, mint.
  const hue = ["--accent-mint", "--accent-hue-teal", "--accent-hue-plum", "--accent-hue-rust"];
  const ring = [...hue, hue[0]];
  for (const stop of hue)
    report(
      ratio(color(stop, theme), color("--surface-page", theme)) >= 7,
      ratio(color(stop, theme), color("--surface-page", theme)),
      7,
      `"focus" gradient stop: ${stop} on --surface-page`,
    );
  for (let i = 0; i < ring.length - 1; i++) {
    const [a, b] = [color(ring[i], theme), color(ring[i + 1], theme)];
    const mid = [0, 1, 2].map((k) => (a[k] + b[k]) / 2).concat(1);
    const value = ratio(mid, color("--surface-page", theme));
    report(
      value >= 7,
      value,
      7,
      `"focus" gradient blend: ${ring[i]} to ${ring[i + 1]} on --surface-page`,
    );
  }
  // Landing text over the effects, worst case: the three circles stacked at full strength, then
  // grain at its densest in the text colour (it darkens in light, lightens in dark).
  let fx = color("--surface-page", theme);
  for (const c of ["--fx-circle-1", "--fx-circle-2", "--fx-circle-3"])
    fx = over(color(c, theme), fx);
  const grain = [...css.matchAll(/--fx-grain-opacity:\s*([\d.]+)/g)].map((m) => +m[1]);
  const [r, g, b] = color("--text-strong", theme);
  // The grain mask peaks at 0.6 alpha (feColorMatrix in .site-grain, base.css)
  fx = over([r, g, b, 0.6 * (theme === "light" ? grain[0] : grain.at(-1))], fx);
  for (const fg of ["--text-strong", "--text-primary", "--text-secondary", "--text-link"]) {
    const value = ratio(color(fg, theme), fx);
    report(value >= 7, value, 7, `landing text over effects (worst case): ${fg}`);
  }
  // Every page: body text over the page colour plus grain alone (no circles)
  const pageGrain = over(
    [r, g, b, 0.6 * (theme === "light" ? grain[0] : grain.at(-1))],
    color("--surface-page", theme),
  );
  report(
    ratio(color("--text-primary", theme), pageGrain) >= 7,
    ratio(color("--text-primary", theme), pageGrain),
    7,
    "body text over page and grain: --text-primary",
  );
}

// ---- Code blocks: every token colour against its theme background ----
const codeThemes = [
  ["dark", JSON.parse(read("src/styles/code-theme-dark.json"))],
  ["light", JSON.parse(read("src/styles/code-theme-light.json"))],
];
console.log("\n== code themes ==");
const hex6 = (h) => parse(h.length === 4 ? `#${[...h.slice(1)].map((x) => x + x).join("")}` : h);
for (const [name, theme] of codeThemes) {
  const editorBg = theme.colors["editor.background"];
  // Shiki and Expressive Code ignore token backgrounds, so every colour sits on the editor background
  const pairs = new Set([`${theme.colors["editor.foreground"]}|${editorBg}`]);
  for (const rule of theme.tokenColors ?? [])
    if (rule.settings?.foreground) pairs.add(`${rule.settings.foreground}|${editorBg}`);
  let worst = Infinity;
  for (const pair of pairs) {
    const [fg, bg] = pair.split("|").map(hex6);
    worst = Math.min(worst, ratio(fg, bg));
  }
  report(worst >= 7, worst, 7, `${name} code theme: lowest of ${pairs.size} colour pairs`);
}

if (failures) {
  console.error(`\n${failures} pair(s) below minimum.`);
  process.exit(1);
}
console.log("\nAll pairs pass.");
