// After the build, removes image and video files in dist/_astro that no built page, stylesheet,
// script or sitemap refers to. src/lib/images.ts globs every image under src/content/docs so MDX
// can use plain paths; Vite then emits all of them, including images of draft pages. This keeps
// those out of the deploy. It only touches generated files in the build output.
import { readdirSync, readFileSync, statSync, unlinkSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const media = /\.(png|jpe?g|webp|avif|gif|svg|mp4|webm)$/i;
const text = /\.(html|css|js|mjs|xml|json|txt)$/i;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

export function pruneAssets() {
  return {
    name: "prune-assets",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = walk(root);
        const corpus = files
          .filter((f) => text.test(f))
          .map((f) => readFileSync(f, "utf8"))
          .join("\n");
        let removed = 0;
        let bytes = 0;
        for (const file of files) {
          if (!media.test(file) || !relative(root, file).startsWith("_astro")) continue;
          const name = file.split(/[\\/]/).pop();
          if (corpus.includes(name)) continue;
          bytes += statSync(file).size;
          unlinkSync(file);
          removed++;
        }
        logger.info(`removed ${removed} unreferenced media files (${(bytes / 1e6).toFixed(1)} MB)`);
      },
    },
  };
}
