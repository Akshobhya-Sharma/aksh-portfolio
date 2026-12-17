// Per-project accent names. Each maps to the semantic token --accent-<name> (light and dark values
// in src/styles/tokens/semantic.css). Frontmatter `accent: figwrite` -> var(--accent-figwrite).
// To add one: add the name here, add --accent-<name> in both themes, run `npm run contrast`.
export const accents = ["home", "huana", "figwrite"] as const;
export type Accent = (typeof accents)[number];
