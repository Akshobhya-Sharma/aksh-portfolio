// Confirms archive/case-studies/ is a byte-for-byte copy of the original case studies on `main`.
// Compares git blob hashes (sha1 of the raw bytes) of each archived file against the file on main.
// Usage: npm run check:archive  (needs the `main` branch locally; set ARCHIVE_REF to compare another ref)
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ref = process.env.ARCHIVE_REF ?? "main";
const root = "archive/case-studies";
// archive path prefix -> original path prefix on `ref`
const map = [
  ["archive/case-studies/figwrite.mdx", "src/content/work/figwrite.mdx"],
  ["archive/case-studies/huana.mdx", "src/content/work/huana.mdx"],
  ["archive/case-studies/work/", "src/assets/work/"],
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const archived = walk(root).map((p) => relative(".", p).split(sep).join("/"));
const originals = git("ls-tree", "-r", "--name-only", ref, "src/assets/work/")
  .split("\n")
  .concat(["src/content/work/figwrite.mdx", "src/content/work/huana.mdx"]);

const toOriginal = (path) => {
  for (const [from, to] of map) if (path.startsWith(from)) return to + path.slice(from.length);
  return null;
};

let failures = 0;
const seen = new Set();
for (const path of archived) {
  const original = toOriginal(path);
  if (!original) {
    console.error(`✗ unexpected file in archive: ${path}`);
    failures++;
    continue;
  }
  seen.add(original);
  const expected = git("rev-parse", `${ref}:${original}`);
  // --no-filters hashes the bytes on disk exactly, with no line-ending conversion
  const actual = git("hash-object", "--no-filters", path);
  if (expected !== actual) {
    console.error(`✗ ${path} differs from ${ref}:${original}`);
    failures++;
  }
}
for (const original of originals) {
  if (!seen.has(original)) {
    console.error(`✗ missing from archive: ${original}`);
    failures++;
  }
}

if (failures) {
  console.error(`\nArchive check failed: ${failures} problem(s).`);
  process.exit(1);
}
console.log(`Archive check passed: ${archived.length} files match ${ref} byte for byte.`);
