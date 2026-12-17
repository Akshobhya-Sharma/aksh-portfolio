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

/** Starlight's current entry, or undefined. Starlight's getter throws until a page sets the route,
 *  and Astro may render a StarlightPage slot (the styleguide) before that happens. */
export function routeEntry(locals: App.Locals): unknown {
  try {
    return locals.starlightRoute?.entry;
  } catch {
    return undefined;
  }
}

/** The MDX file being rendered, as "/src/content/docs/...", from Starlight's route data
 *  (or locals.contentFile, see src/env.d.ts). */
export function currentFile(locals: App.Locals): string | undefined {
  const path =
    locals.contentFile ?? (routeEntry(locals) as { filePath?: string } | undefined)?.filePath;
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

// Dark-mode variants sit beside the image with ".dark" before the extension:
// images/flow.png and images/flow.dark.png. They are picked up automatically.
const DARK = /\.dark(\.[^./]+)$/;
const darkKeyOf = (key: string) => key.replace(/(\.[^./]+)$/, ".dark$1");

/** The glob key of an image: from its path, or for an already-resolved image (plain Markdown
 *  images arrive resolved) from the file path Astro keeps on it. */
function keyOf(src: ImageSource, from: string | undefined): string | undefined {
  if (typeof src === "string") return join(from, src);
  const fsPath = (src as { fsPath?: string }).fsPath?.replaceAll("\\", "/");
  const at = fsPath?.indexOf("/src/content/docs/") ?? -1;
  return at >= 0 ? fsPath!.slice(at) : undefined;
}

/** The dark sibling of an image (flow.png -> flow.dark.png), if there is one. */
export async function findDark(
  src: ImageSource,
  from: string | undefined,
): Promise<ImageMetadata | undefined> {
  const key = keyOf(src, from);
  if (!key || DARK.test(key)) return undefined;
  const load = images[darkKeyOf(key)];
  return load ? load() : undefined;
}

/** One image with its optional dark variant, both resolved. */
export interface ImagePair {
  src: ImageMetadata;
  dark?: ImageMetadata;
}

/** Every image directly inside a folder, sorted by file name (numbers in natural order).
 *  Dark variants are paired with their light image, not listed on their own. */
export async function imagesIn(folder: string, from: string | undefined): Promise<ImagePair[]> {
  const dir = join(from, folder);
  const keys = Object.keys(images)
    .filter((k) => k.startsWith(`${dir}/`) && !k.slice(dir.length + 1).includes("/"))
    .filter((k) => !DARK.test(k))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!keys.length) notFound("Image folder", `${dir}/*`, Object.keys(images));
  return Promise.all(
    keys.map(async (k) => {
      const dark = images[darkKeyOf(k)];
      return { src: await images[k](), dark: dark ? await dark() : undefined };
    }),
  );
}

/** Images for ImageGrid and Carousel: either a list, or a folder plus one alt per file. */
export interface GalleryProps {
  images?: { src: ImageSource; dark?: ImageSource; alt: string; caption?: string }[];
  folder?: string; // "./images/screens": every image in it, sorted by file name
  alts?: string[]; // with folder: one per image, in file-name order ("" only for decoration)
  captions?: string[]; // with folder: optional, in file-name order
}
export interface GalleryItem extends ImagePair {
  alt: string;
  caption?: string;
}

export async function galleryItems(
  props: GalleryProps,
  from: string | undefined,
  component: string,
): Promise<GalleryItem[]> {
  const { images: list, folder, alts, captions } = props;
  if (folder) {
    const pairs = await imagesIn(folder, from);
    if (!alts || alts.length !== pairs.length) {
      const names = pairs.map((p) => p.src.src.split("/").pop()?.split("?")[0]).join(", ");
      throw new Error(
        `${component}: folder "${folder}" has ${pairs.length} images but ${alts?.length ?? 0} alts. ` +
          `Give one alt per image, in file-name order: ${names}`,
      );
    }
    return pairs.map((pair, i) => ({ ...pair, alt: alts[i], caption: captions?.[i] }));
  }
  if (!list?.length) throw new Error(`${component}: give images, or folder and alts`);
  if (list.some((image) => typeof image.alt !== "string"))
    throw new Error(`${component}: alt is required on every image (empty only for decoration)`);
  return Promise.all(
    list.map(async (image) => ({
      src: await resolveImage(image.src, from),
      dark: image.dark ? await resolveImage(image.dark, from) : await findDark(image.src, from),
      alt: image.alt,
      caption: image.caption,
    })),
  );
}

/** Resolves a video path to its built URL. */
export function resolveVideo(src: string, from: string | undefined): string {
  const key = join(from, src);
  const url = videos[key];
  if (!url) notFound("Video", key, Object.keys(videos));
  return url;
}
