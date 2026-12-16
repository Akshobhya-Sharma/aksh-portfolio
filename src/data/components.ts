// Component registry: drives /styleguide/ and `npm run check:registry`.
// Every component in src/components/mdx/ that is auto-imported (src/integrations/mdx-globals.mjs)
// needs an entry here. Snippets are exactly what an author writes in MDX: no import lines.
// Image paths in snippets resolve from src/content/docs/kitchen-sink/, where the placeholders live.

export interface ComponentVariant {
  name: string;
  snippet: string;
}
export interface ComponentEntry {
  id: string;
  name: string;
  /** custom: ours, in src/components/mdx/. starlight: a Starlight built-in. markdown: no component. */
  source: "custom" | "starlight" | "markdown";
  /** Component files this entry documents, if not just `name` (e.g. StatGrid + StatCard). */
  covers?: string[];
  variants: ComponentVariant[];
  howTo: string[];
}

export const components: ComponentEntry[] = [
  {
    id: "callout",
    name: "Callout",
    source: "custom",
    variants: [
      {
        name: "note",
        snippet: `<Callout tone="note">Placeholder text for a note.</Callout>`,
      },
      {
        name: "insight",
        snippet: `<Callout tone="insight" title="Placeholder title">Placeholder text for an insight.</Callout>`,
      },
      {
        name: "warning",
        snippet: `<Callout tone="warning">Placeholder text for a warning.</Callout>`,
      },
      {
        name: "muted",
        snippet: `<Callout tone="muted">Placeholder text for a mild aside.</Callout>`,
      },
    ],
    howTo: [
      "Use a Callout for a point you want readers to stop and notice. Pick a tone: note for context, insight for something you learned, warning for a risk or limit, muted for a mild aside. Keep it to a few sentences. The tone label shows in text, so it works without colour.",
    ],
  },
  {
    id: "statcard",
    name: "StatCard",
    source: "custom",
    covers: ["StatGrid", "StatCard"],
    variants: [
      {
        name: "three in a grid",
        snippet: `<StatGrid>\n  <StatCard value="00" label="Placeholder label" />\n  <StatCard value="00" label="Placeholder label" />\n  <StatCard value="00" label="Placeholder label" />\n</StatGrid>`,
      },
    ],
    howTo: [
      "Use a StatCard for one number and what it measures. Only use values from your own notes or data. Put two or three side by side, no more. If you have no number, do not use one.",
      "Always wrap StatCards in a StatGrid.",
    ],
  },
  {
    id: "datatable",
    name: "DataTable",
    source: "custom",
    variants: [
      {
        name: "markdown table",
        snippet: `<DataTable caption="Placeholder caption">\n\n| Column A | Column B | Column C | Column D |\n| -------- | -------- | -------- | -------- |\n| Placeholder | Placeholder | Placeholder | Placeholder |\n| Placeholder | Placeholder | Placeholder | Placeholder |\n\n</DataTable>`,
      },
    ],
    howTo: [
      "Wrap wide tables in DataTable. A caption is required: it names the table for screen readers. The table scrolls sideways inside its own box, which readers can reach with the keyboard. Use it for tables with three or more columns.",
      "Put a blank line between the tags and the table. Do not write a caption inside the table: DataTable adds it.",
    ],
  },
  {
    id: "figure",
    name: "Figure",
    source: "custom",
    variants: [
      {
        name: "with caption",
        snippet: `<Figure src="./images/placeholder.svg" alt="Placeholder: describe what the image is for" caption="Placeholder caption" />`,
      },
      {
        name: "decorative",
        snippet: `<Figure src="./images/placeholder.svg" alt="" decorative />`,
      },
      {
        name: "dark-mode variant",
        snippet: `<Figure src="./images/theme.png" alt="Placeholder: a screen in the current theme" caption="theme.dark.png sits beside theme.png, so dark mode shows it" />`,
      },
      {
        name: "lightbox",
        snippet: `<Figure src="./images/screens/01.png" alt="Placeholder: a dense screen worth seeing full size" lightbox caption="Select the image to open it full size" />`,
      },
    ],
    howTo: [
      "Use a Figure for any image that needs a caption. Write alt text that says what the image is for, not what it looks like. Use an empty alt only for decoration. Keep the caption to one line where you can.",
      'Dark mode: export the dark version as the same name with .dark before the extension (flow.png and flow.dark.png) and put it beside the light one. It is picked up automatically, here and in ImageGrid, Carousel and plain markdown images. Or pass dark="./images/other.png".',
      "Add lightbox for dense screenshots that readers need to see at full size. Without JavaScript it is a plain link to the full-size image.",
      "Add eager only for an image at the top of the page. The example image is an SVG, which is passed through as is. Photos and screenshots (PNG, JPG) are converted to AVIF and WebP.",
    ],
  },
  {
    id: "quote",
    name: "Quote",
    source: "custom",
    variants: [
      {
        name: "with cite",
        snippet: `<Quote cite="Placeholder name, placeholder role">Placeholder spoken line.</Quote>`,
      },
      {
        name: "statement",
        snippet: `<Quote>Placeholder highlighted statement.</Quote>`,
      },
    ],
    howTo: [
      "Use a Quote to highlight a message or a spoken line. Add cite to credit a person. Without cite, it reads as a highlighted statement.",
    ],
  },
  {
    id: "section",
    name: "Section",
    source: "custom",
    variants: [
      {
        name: "light",
        snippet: `<Section tone="light" labelledby="placeholder-heading">

## Placeholder heading

Placeholder text.

</Section>`,
      },
      {
        name: "tint",
        snippet: `<Section tone="tint">

Placeholder text.

</Section>`,
      },
    ],
    howTo: [
      "Wrap a section in Section to give it a background and separate it from the rest. Unwrapped sections keep the site background. Pick a tone that keeps text readable.",
      "Tones: light and tint. Put a blank line between the tags and the content. Add labelledby with a heading id to make it a named region for screen readers. Without it, Section is a plain wrapper.",
    ],
  },
  {
    id: "imagegrid",
    name: "ImageGrid",
    source: "custom",
    variants: [
      {
        name: "one image",
        snippet: `<ImageGrid images={[{ src: "./images/placeholder.svg", alt: "Placeholder: what this image shows" }]} />`,
      },
      {
        name: "three images",
        snippet: `<ImageGrid
  label="Placeholder group name"
  caption="Placeholder overall caption"
  images={[
    { src: "./images/placeholder.svg", alt: "Placeholder: first image", caption: "Placeholder caption" },
    { src: "./images/placeholder.svg", alt: "Placeholder: second image" },
    { src: "./images/placeholder.svg", alt: "Placeholder: third image" },
  ]}
/>`,
      },
      {
        name: "five images",
        snippet: `<ImageGrid
  images={[
    { src: "./images/placeholder.svg", alt: "Placeholder: first image" },
    { src: "./images/placeholder.svg", alt: "Placeholder: second image" },
    { src: "./images/placeholder.svg", alt: "Placeholder: third image" },
    { src: "./images/placeholder.svg", alt: "Placeholder: fourth image" },
    { src: "./images/placeholder.svg", alt: "Placeholder: fifth image" },
  ]}
/>`,
      },
      {
        name: "from a folder",
        snippet: `<ImageGrid
  folder="./images/screens"
  alts={["Placeholder: screen one", "Placeholder: screen two", "Placeholder: screen three"]}
  label="Placeholder screens"
  lightbox
/>`,
      },
    ],
    howTo: [
      "Use an ImageGrid to show several mockups together. The layout adjusts to the number of images: 1, 2, 3, 4, or 5 and more. Every image needs alt text. Captions are optional.",
      "Write alt text for each image that says what it shows for the reader. Do not repeat the caption. Use an empty alt only for decoration.",
      "List the images in reading order in the images prop, with paths relative to the MDX file. label names the list for screen readers and is optional. On a narrow screen the images stack in one column.",
      "Or point folder at a folder of images: they show in file-name order (name them 01.png, 02.png...). Give alts in the same order, one per image; the build fails and lists the files if the count is wrong. Dark variants (02.dark.png) are paired, not shown twice.",
    ],
  },
  {
    id: "zoomcanvas",
    name: "ZoomCanvas",
    source: "custom",
    variants: [
      {
        name: "wide diagram",
        snippet: `<ZoomCanvas
  id="flow-diagram"
  src="./images/placeholder-wide.svg"
  alt="Placeholder: describe the diagram"
  caption="Placeholder caption"
  height="16rem"
/>`,
      },
    ],
    howTo: [
      "Use a ZoomCanvas for a large image readers may need to inspect. Readers pick Fit, 2x or 3x, then scroll to pan. Set height to size the frame. It works without JavaScript.",
      "id must be unique on the page. height is the frame height, in rem or dvh. The image is centred at Fit.",
    ],
  },
  {
    id: "asciidiagram",
    name: "AsciiDiagram",
    source: "custom",
    variants: [
      {
        name: "sign-up flow",
        snippet:
          '<AsciiDiagram\n  label="Placeholder sign-up flow"\n  description="Placeholder: a three-step sign-up flow. A person signs up, then verifies their email, then sees a welcome page."\n>\n\n```text\n┌──────────┐    ┌──────────┐    ┌──────────┐\n│ Sign up  │───▶│ Verify   │───▶│ Welcome  │\n└──────────┘    └──────────┘    └──────────┘\n```\n\n</AsciiDiagram>',
      },
    ],
    howTo: [
      "Use the ASCII diagram for simple flows. A text description is required: it is what screen readers read instead of the drawing. Describe the steps and how they connect.",
      "Describe the steps and how they connect, in reading order. Start with what the diagram shows. Do not describe the characters. Put the drawing in a fenced text block between the tags, with a blank line around it, so MDX keeps its spaces. The drawing scrolls sideways inside its own box.",
    ],
  },
  {
    id: "plain-markdown",
    name: "Plain markdown",
    source: "markdown",
    variants: [
      {
        name: "table",
        snippet: `| Column A | Column B |\n| -------- | -------- |\n| Placeholder | Placeholder |`,
      },
      {
        name: "code",
        snippet: "```ts\nconst placeholder = true;\n```",
      },
      {
        name: "image",
        snippet: `![Placeholder: a screen in the current theme](./images/theme.png)`,
      },
    ],
    howTo: [
      "Tables and code blocks in plain markdown are styled already. No wrapper needed.",
      "Table: use a plain markdown table for short tables with two or three columns. For wider tables, use DataTable so they scroll without moving the page.",
      "Image: a plain markdown image goes through the same pipeline as Figure (AVIF and WebP, sharp at 2x) and picks up a .dark sibling. Use Figure when it needs a caption or lightbox.",
      "Code: use a fenced code block and add the language after the opening backticks, for example ```ts. Code is highlighted at build time.",
    ],
  },
  {
    id: "carousel",
    name: "Carousel",
    source: "custom",
    variants: [
      {
        name: "from a folder",
        snippet: `<Carousel
  label="Placeholder screens"
  folder="./images/screens"
  alts={["Placeholder: screen one", "Placeholder: screen two", "Placeholder: screen three"]}
  captions={["Placeholder caption one", "Placeholder caption two", "Placeholder caption three"]}
/>`,
      },
      {
        name: "listed images",
        snippet: `<Carousel
  label="Placeholder comparison"
  lightbox
  images={[
    { src: "./images/before.png", alt: "Placeholder: first image" },
    { src: "./images/after.png", alt: "Placeholder: second image" },
  ]}
/>`,
      },
    ],
    howTo: [
      "Use a Carousel for a sequence of screens readers step through, such as a flow. For images to compare at a glance, use ImageGrid.",
      "label is required: it names the carousel for screen readers. Images come from images or folder + alts, as in ImageGrid.",
      "It never moves on its own. Readers scroll sideways, use the arrow keys after tabbing to it, or the previous and next buttons.",
    ],
  },
  {
    id: "video",
    name: "Video",
    source: "custom",
    variants: [
      {
        name: "screen recording",
        snippet: `<Video src="./videos/placeholder.webm" poster="./images/poster.png" label="Placeholder: a square moving across a screen" caption="Placeholder caption" />`,
      },
    ],
    howTo: [
      "Use Video for short, silent screen recordings: MP4 (H.264) or WebM, under about 5 MB. Put them in a videos/ folder beside the MDX file.",
      "label is required: say what the recording shows. Add a poster (a key frame exported as PNG) so the page shows something before it plays.",
      "It plays muted and loops while on screen, never under reduced motion, and the reader can pause it. If it shows something the text does not, describe it in the caption or the text around it.",
    ],
  },
  {
    id: "beforeafter",
    name: "BeforeAfter",
    source: "custom",
    variants: [
      {
        name: "redesign",
        snippet: `<BeforeAfter
  before="./images/before.png"
  after="./images/after.png"
  beforeAlt="Placeholder: the old screen"
  afterAlt="Placeholder: the new screen"
  caption="Placeholder caption"
/>`,
      },
    ],
    howTo: [
      "Use BeforeAfter to compare two versions of the same screen. Export both at the same size.",
      "Readers move the split with the slider under the image or by dragging on it. Without JavaScript the two images show one above the other, labelled. Change the labels with beforeLabel and afterLabel.",
    ],
  },
  {
    id: "details",
    name: "Expandable section",
    source: "markdown",
    variants: [
      {
        name: "details",
        snippet: `<details>
<summary>Placeholder question</summary>

Placeholder answer. Markdown works here.

</details>`,
      },
    ],
    howTo: [
      "Use the native details element for content readers can skip, such as methods or raw data. It works without JavaScript and with every screen reader. There is no Accordion component on purpose.",
      "Leave a blank line after summary and before the closing tag so the content is read as markdown.",
    ],
  },
  {
    id: "entrylist",
    name: "EntryList",
    source: "custom",
    variants: [{ name: "a section", snippet: `<EntryList section="work" />` }],
    howTo: [
      "Lists every published page in a section folder, newest first, as link cards. Each section's index.mdx uses it, so a new page appears without editing anything else.",
    ],
  },
  // Starlight built-ins: documented here so the styleguide and kitchen sink show them themed.
  // Reference: https://starlight.astro.build/components/using-components/
  {
    id: "aside",
    name: "Aside",
    source: "starlight",
    variants: [
      { name: "note", snippet: `:::note\nPlaceholder note, written as a markdown aside.\n:::` },
      { name: "tip", snippet: `:::tip[Placeholder title]\nPlaceholder tip.\n:::` },
      { name: "caution", snippet: `:::caution\nPlaceholder caution.\n:::` },
      { name: "danger", snippet: `:::danger\nPlaceholder danger.\n:::` },
    ],
    howTo: [
      "Starlight's asides, written in markdown with three colons. Use Callout instead when you need the insight or muted tone, or a label plus a title.",
    ],
  },
  {
    id: "tabs",
    name: "Tabs",
    source: "starlight",
    covers: ["Tabs", "TabItem"],
    variants: [
      {
        name: "two tabs",
        snippet: `<Tabs>
  <TabItem label="Placeholder one">Placeholder content one.</TabItem>
  <TabItem label="Placeholder two">Placeholder content two.</TabItem>
</Tabs>`,
      },
    ],
    howTo: [
      "Use Tabs for alternatives a reader picks one of (platforms, versions). Not for content everyone needs: hidden tabs are easy to miss. Without JavaScript every tab shows, one after another.",
    ],
  },
  {
    id: "cards",
    name: "Card and CardGrid",
    source: "starlight",
    covers: ["Card", "CardGrid"],
    variants: [
      {
        name: "grid of two",
        snippet: `<CardGrid>
  <Card title="Placeholder card" icon="star">Placeholder text.</Card>
  <Card title="Placeholder card" icon="rocket">Placeholder text.</Card>
</CardGrid>`,
      },
    ],
    howTo: ["Use cards to group short, parallel points. Icons are Starlight's built-in set."],
  },
  {
    id: "linkcard",
    name: "LinkCard",
    source: "starlight",
    variants: [
      {
        name: "with description",
        snippet: `<LinkCard title="Placeholder link" href="/work/" description="Placeholder description." />`,
      },
    ],
    howTo: ["Use a LinkCard for a prominent link to another page, with a one-line description."],
  },
  {
    id: "linkbutton",
    name: "LinkButton",
    source: "starlight",
    variants: [
      {
        name: "primary and secondary",
        snippet: `<LinkButton href="/work/">Placeholder primary</LinkButton>
<LinkButton href="/about/" variant="secondary">Placeholder secondary</LinkButton>`,
      },
    ],
    howTo: ["A link styled as a button, for the one main action on a page. It is still a link."],
  },
  {
    id: "steps",
    name: "Steps",
    source: "starlight",
    variants: [
      {
        name: "three steps",
        snippet: `<Steps>

1. Placeholder first step.
2. Placeholder second step.
3. Placeholder third step.

</Steps>`,
      },
    ],
    howTo: [
      "Wrap a numbered markdown list in Steps for a process. Leave blank lines around the list.",
    ],
  },
  {
    id: "badge",
    name: "Badge",
    source: "starlight",
    variants: [
      {
        name: "variants",
        snippet: `<Badge text="Placeholder" /> <Badge text="Note" variant="note" /> <Badge text="Tip" variant="tip" /> <Badge text="Caution" variant="caution" /> <Badge text="Success" variant="success" /> <Badge text="Danger" variant="danger" />`,
      },
    ],
    howTo: ["Short status labels. The text carries the meaning; colour only reinforces it."],
  },
  {
    id: "filetree",
    name: "FileTree",
    source: "starlight",
    variants: [
      {
        name: "case study folder",
        snippet: `<FileTree>

- work/
  - figwrite/
    - index.mdx
    - images/
      - cover.png
      - cover.dark.png

</FileTree>`,
      },
    ],
    howTo: ["Shows a folder structure from a nested markdown list."],
  },
  {
    id: "code",
    name: "Code",
    source: "starlight",
    variants: [
      {
        name: "from a string",
        snippet: `<Code code="const placeholder = true;" lang="ts" title="placeholder.ts" />`,
      },
    ],
    howTo: [
      "Use a fenced code block in most cases. Code is for code built from a variable, as on the styleguide.",
    ],
  },
  {
    id: "icon",
    name: "Icon",
    source: "starlight",
    variants: [{ name: "inline", snippet: `<Icon name="star" label="Placeholder icon" />` }],
    howTo: [
      "Starlight's icon set. Give a label when the icon means something on its own; leave it out when text beside it says the same.",
    ],
  },
];
