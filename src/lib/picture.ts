// How content images are sized and encoded. One place, so every component stays crisp at 2x.
//
// Widths and sizes: src/lib/sizes.ts.
// Quality: AVIF 75 and WebP 90. Measured on the case-study screenshots: AVIF 75 is about 30%
// smaller than AVIF 90 with no visible change to small UI text. Sharp's default (50) smears it.
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import { routeEntry } from "./images";
import { WIDTHS } from "./sizes";

export const QUALITY = { avif: 75, webp: 90 } as const;

/** AVIF and WebP sources at the standard widths (capped to the source by Astro). */
export async function pictureSources(src: ImageMetadata, widths: number[] = WIDTHS) {
  const [avif, webp] = await Promise.all([
    getImage({ src, format: "avif", quality: QUALITY.avif, widths }),
    getImage({ src, format: "webp", quality: QUALITY.webp, widths }),
  ]);
  return { avif, webp };
}

/** True on pages with `width: wide` in their frontmatter. */
export function isWide(locals: App.Locals): boolean {
  const entry = routeEntry(locals) as { data?: { width?: string } } | undefined;
  return entry?.data?.width === "wide";
}
