// Verifies the component registry (src/data/components.ts) against what MDX can use:
// - every auto-imported component (ours and Starlight's) has a registry entry, and back,
//   except those listed in `undocumented` (kept off the styleguide on purpose)
// - every custom entry's file exists
// - snippets have no import lines (components are global)
// - image paths in snippets exist in src/content/docs/kitchen-sink/ (where snippets are tested)
import { existsSync } from "node:fs";
import { basename } from "node:path";
import { components } from "../src/data/components.ts";
import {
  mdxComponents,
  starlightComponents,
  undocumented,
} from "../src/integrations/mdx-globals.mjs";

let failed = 0;
const fail = (message) => {
  failed++;
  console.log(`FAIL ${message}`);
};

// Names an MDX file can use: ours (file name = tag name) and Starlight's.
const custom = new Set(mdxComponents.map((path) => basename(path, ".astro")));
const builtIns = new Set(starlightComponents);
const available = new Set([...custom, ...builtIns]);
// Names the registry documents. An entry may cover both kinds (Card is ours, CardGrid Starlight's).
const documented = new Set(
  components.filter((c) => c.source !== "markdown").flatMap((c) => c.covers ?? [c.name]),
);
const skip = new Set(undocumented);

for (const name of available)
  if (!documented.has(name) && !skip.has(name))
    fail(`${name} is auto-imported but has no registry entry (or add it to undocumented)`);
for (const name of documented) {
  if (skip.has(name)) fail(`${name} is in undocumented but has a registry entry`);
  if (!available.has(name)) fail(`${name} has a registry entry but is not auto-imported`);
}
for (const name of custom)
  if (!existsSync(`src/components/mdx/${name}.astro`))
    fail(`src/components/mdx/${name}.astro is missing`);

for (const entry of components) {
  for (const { name, snippet } of entry.variants) {
    if (/^\s*import\s/m.test(snippet)) fail(`${entry.name} / ${name}: snippet has an import line`);
    for (const [, path] of snippet.matchAll(/["'(](\.\/(?:images|videos)\/[^"')]+)["')]/g)) {
      if (!existsSync(`src/content/docs/kitchen-sink/${path.slice(2)}`))
        fail(`${entry.name} / ${name}: ${path} not found in src/content/docs/kitchen-sink/`);
    }
  }
}

if (failed) process.exit(1);
console.log(
  `Registry OK: ${components.length} entries, ${custom.size} custom and ${builtIns.size} Starlight components (${skip.size} left off the styleguide).`,
);
