// Resolves image and video paths written in MDX component props, relative to the MDX file,
// the same way Markdown images resolve: src="./images/flow.png" in work/figwrite/index.mdx
// means src/content/docs/work/figwrite/images/flow.png. No import lines needed.
//
// Paths may also be absolute from the project root ("/src/content/docs/...") for pages that are
// not content entries (the styleguide), or an imported ImageMetadata.
import type { ImageMetadata } from "astro";

// Lazy (not eager) so only images a page actually renders end up in the build.
const images = import.meta.glob<ImageMetadata>(
  "/src/content/docs/**/*.{png,jpg,jpeg,webp,avif,gif,svg}",
  { import: "default" },
);
const videos = import.meta.glob<string>("/src/content/docs/**/*.{mp4,webm}", {
  eager: true,
  query: "?url",
  import: "default",
});

export type ImageSource = ImageMetadata | string;

/** The MDX file being rendered, as "/src/content/docs/...", from Starlight's route data. */
export function currentFile(locals: App.Locals): string | undefined {
  const path = (locals.starlightRoute?.entry as { filePath?: string } | undefined)?.filePath;
  return path ? `/${path.replace(/^\.?\//, "").replaceAll("\\", "/")}` : undefined;
}

function join(from: string | undefined, path: string): string {
  if (path.startsWith("/")) return normalise(path);
  if (!from) throw new Error(`Relative path "${path}" used outside a content page`);
  return normalise(`${from.slice(0, from.lastIndexOf("/"))}/${path}`);
}

function normalise(path: string): string {
  const out: string[] = [];
  for (const part of path.split("/")) {
    if (part === "..") out.pop();
    else if (part !== "." && part !== "") out.push(part);
  }
  return `/${out.join("/")}`;
}

function notFound(kind: string, key: string, pool: string[]): never {
  const dir = key.slice(0, key.lastIndexOf("/"));
  const nearby = pool.filter((k) => k.startsWith(dir)).map((k) => k.slice(dir.length + 1));
  throw new Error(
    `${kind} not found: ${key}` +
      (nearby.length ? `\nFiles in ${dir}: ${nearby.join(", ")}` : `\nNo files in ${dir}`),
  );
}

/** Resolves one image. `from` is currentFile(Astro.locals). */
export async function resolveImage(
  src: ImageSource,
  from: string | undefined,
): Promise<ImageMetadata> {
  if (typeof src !== "string") return src;
  const key = join(from, src);
  const load = images[key] ?? images[decodeURI(key)];
  if (!load) notFound("Image", key, Object.keys(images));
  return load();
}

/** Every image directly inside a folder, sorted by file name (numbers in natural order). */
export async function imagesIn(folder: string, from: string | undefined): Promise<ImageMetadata[]> {
  const dir = join(from, folder);
  const keys = Object.keys(images)
    .filter((k) => k.startsWith(`${dir}/`) && !k.slice(dir.length + 1).includes("/"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!keys.length) notFound("Image folder", `${dir}/*`, Object.keys(images));
  return Promise.all(keys.map((k) => images[k]()));
}

/** Resolves a video path to its built URL. */
export function resolveVideo(src: string, from: string | undefined): string {
  const key = join(from, src);
  const url = videos[key];
  if (!url) notFound("Video", key, Object.keys(videos));
  return url;
}
