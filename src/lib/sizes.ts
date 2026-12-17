// Content column widths and the `sizes` attribute for content images. Pure (no Astro imports),
// so scripts/image-audit.mjs uses the same numbers as the components.
//
// The content column is 45rem (720px), or 60rem (960px) on `width: wide` pages
// (--layout-content-width, --layout-content-width-wide). Generated widths cover a third, a half
// and the full column at 1x and 2x, plus phones at 3x (about 1080px).

export const COLUMN_PX = 720;
export const COLUMN_WIDE_PX = 960;
export const WIDTHS = [360, 480, 720, 960, 1080, 1440, 1920];

// Starlight's layout (rem, as its own media queries): below 50rem the content takes the screen
// less 1rem padding a side. From 50rem the 18.75rem sidebar shows and padding is 1.5rem a side.
// From 72rem the 18.75rem table of contents shows too.
const LAYOUT = [
  { from: 72, chrome: 18.75 * 2 + 3 },
  { from: 50, chrome: 18.75 + 3 },
  { from: 0, chrome: 2 },
];
const GAP_REM = 1; // --space-16, the gap in ImageGrid

/** `sizes` for an image in the content column: full width, one of `columns` grid cells
 *  (a grid stacks below `stackBelow` rem), or a `scale` of the column (Carousel 0.9, ZoomCanvas 3). */
export function contentSizes({
  wide = false,
  columns = 1,
  stackBelow = 42,
  scale = 1,
}: { wide?: boolean; columns?: number; stackBelow?: number; scale?: number } = {}): string {
  const column = (wide ? COLUMN_WIDE_PX : COLUMN_PX) / 16; // rem
  const cell = (width: string, n: number) =>
    n === 1 ? width : `calc((${width} - ${(n - 1) * GAP_REM}rem) / ${n})`;
  const scaled = (width: string) => (scale === 1 ? width : `calc(${width} * ${scale})`);

  // Breakpoints: layout bands, where a grid stops stacking, and where the column reaches its
  // full width inside each band. Between two breakpoints one formula holds.
  const bandAt = (rem: number) => LAYOUT.find((band) => rem >= band.from)!;
  const points = new Set([...LAYOUT.map((band) => band.from), columns > 1 ? stackBelow : 0]);
  LAYOUT.forEach((band, i) => {
    const full = column + band.chrome;
    if (full >= band.from && (i === 0 || full < LAYOUT[i - 1].from)) points.add(full);
  });

  const parts: string[] = [];
  let previous = "";
  for (const point of [...points].sort((a, b) => b - a)) {
    const { chrome } = bandAt(point);
    const width = point >= column + chrome ? `${column}rem` : `calc(100vw - ${chrome}rem)`;
    const value = scaled(cell(width, point >= stackBelow ? columns : 1));
    const entry = point ? `(min-width: ${point}rem) ${value}` : value;
    // Same value as the wider entry: widen that entry down to here instead of repeating it
    if (value === previous) parts[parts.length - 1] = entry;
    else parts.push(entry);
    previous = value;
  }
  return parts.join(", ");
}
