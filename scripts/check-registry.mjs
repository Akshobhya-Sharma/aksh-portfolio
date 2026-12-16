// Verifies the component registry (src/data/components.ts) against what MDX can use:
// - every auto-imported custom component has a registry entry, and every entry's file exists
// - snippets have no import lines (components are global)
// - image paths in snippets exist in src/content/docs/kitchen-sink/ (where snippets are tested)
import { existsSync } from "node:fs";
import { basename } from "node:path";
import { components } from "../src/data/components.ts";
import { mdxComponents } from "../src/integrations/mdx-globals.mjs";

let failed = 0;
const fail = (message) => {
  failed++;
  console.log(`FAIL ${message}`);
};

const global = new Set(mdxComponents.map((path) => basename(path, ".astro")));
const documented = new Set(
  components.filter((c) => c.source === "custom").flatMap((c) => c.covers ?? [c.name]),
);

for (const name of global)
  if (!documented.has(name)) fail(`${name} is auto-imported but has no registry entry`);
for (const name of documented) {
  if (!global.has(name)) fail(`${name} has a registry entry but is not in mdxComponents`);
  if (!existsSync(`src/components/mdx/${name}.astro`))
    fail(`src/components/mdx/${name}.astro is missing`);
}

for (const entry of components) {
  for (const { name, snippet } of entry.variants) {
    if (/^\s*import\s/m.test(snippet)) fail(`${entry.name} / ${name}: snippet has an import line`);
    for (const [, path] of snippet.matchAll(/["'](\.\/images\/[^"']+)["']/g)) {
      if (!existsSync(`src/content/docs/kitchen-sink/${path.slice(2)}`))
        fail(`${entry.name} / ${name}: ${path} not found in src/content/docs/kitchen-sink/`);
    }
  }
}

if (failed) process.exit(1);
console.log(`Registry OK: ${components.length} entries, ${global.size} global components.`);
