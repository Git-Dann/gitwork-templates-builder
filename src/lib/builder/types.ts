import type { KitId } from "@/lib/kits";
import { styleById, styleTypography, type StyleId } from "@/lib/styles";

/**
 * The builder's document model.
 *
 * Deliberately small and serialisable: a document is an ordered list of block
 * instances, a palette, and a radius. That is the whole thing. It fits in a URL,
 * it fits in localStorage, and it can be diffed, undone and code-generated
 * without any of those features needing to know what a block is.
 *
 * Text edits are the interesting part. The kit blocks hold their own copy in
 * module constants — that is right for a kit, and wrong for a builder — so rather
 * than rewriting 22 components to accept content props, an instance carries a map
 * of overrides keyed by the *position* of a text run inside the rendered block.
 * See editable-block.tsx for how those keys are derived and why they survive a
 * block changing shape underneath them.
 */
export type BlockInstance = {
  /** Unique within the document. */
  id: string;
  /** Block id from the demo registry. */
  block: string;
  /** Text overrides, keyed by the run's structural path. */
  text: Record<string, string>;
};

/** Palette tokens the canvas can override. Keys match the CSS custom properties. */
export type ThemeColors = {
  ink: string;
  "ink-soft": string;
  "ink-line": string;
  cream: string;
  "cream-deep": string;
  paper: string;
  muted: string;
  lime: string;
  "lime-deep": string;
  coral: string;
  "coral-deep": string;
  violet: string;
  "violet-deep": string;
  sky: string;
};

export type Theme = {
  colors: ThemeColors;
  /** Drives the whole named radius scale, in px. 1 is the house style. */
  radius: number;
  /**
   * Which style preset this document is in.
   *
   * Colours and radius are modelled here and editable; the fonts and heading
   * tracking are not, so they come from the preset. Keeping the id means a
   * document can say "Bloom, with these three colours changed" rather than losing
   * the typography the moment someone touches a swatch.
   */
  style: StyleId;
};

export type Doc = {
  name: string;
  /** Which kit the document started from — only used for labelling. */
  kit: KitId | "blank";
  theme: Theme;
  blocks: BlockInstance[];
};

export const THEME_COLOR_KEYS: (keyof ThemeColors)[] = [
  "ink",
  "ink-soft",
  "ink-line",
  "cream",
  "cream-deep",
  "paper",
  "muted",
  "lime",
  "lime-deep",
  "coral",
  "coral-deep",
  "violet",
  "violet-deep",
  "sky",
];

/** The palette as shipped, and the reset target. */
export const HOUSE_THEME: Theme = {
  colors: {
    ink: "#17121f",
    "ink-soft": "#2a2233",
    "ink-line": "#3a3145",
    cream: "#fbf7f0",
    "cream-deep": "#f2ebdf",
    paper: "#ffffff",
    muted: "#5b5266",
    lime: "#c8f250",
    "lime-deep": "#a9d92f",
    coral: "#ff5a3c",
    "coral-deep": "#e6421f",
    violet: "#6c4cf2",
    "violet-deep": "#5433e0",
    sky: "#3fc6e8",
  },
  radius: 1,
  style: "house",
};

/**
 * Which colours are worth putting in front of someone first. The full fourteen
 * are all editable, but a palette editor that opens with fourteen swatches is a
 * settings screen; these five are the ones that change the character of a page.
 */
export const PRIMARY_COLOR_KEYS: (keyof ThemeColors)[] = [
  "ink",
  "cream",
  "lime",
  "coral",
  "violet",
];

/**
 * The radius scale, derived from one number.
 *
 * The house style redefines Tailwind's whole named scale to 1–5px so nothing is
 * round. One slider drives all of it, so a design can go from the shipped square
 * geometry to fully rounded without touching a component.
 */
export function radiusScale(radius: number): Record<string, string> {
  const steps: [string, number][] = [
    ["xs", 0.25],
    ["sm", 0.5],
    ["md", 0.75],
    ["lg", 1],
    ["xl", 1.5],
    ["2xl", 2],
    ["3xl", 2.5],
    ["4xl", 3],
  ];
  return Object.fromEntries(
    steps.map(([name, factor]) => [
      `--radius-${name}`,
      `${Math.round(radius * factor * 10) / 10}px`,
    ]),
  );
}

/**
 * Theme as CSS custom properties, for the canvas root and for export.
 *
 * The style's typography goes on first and the document's own colours and radius
 * go on top, because those two are the parts the builder lets you edit — a swatch
 * you changed must win over the preset you started from.
 */
export function themeVars(theme: Theme): Record<string, string> {
  return {
    ...styleTypography(styleById(theme.style)),
    ...Object.fromEntries(THEME_COLOR_KEYS.map((key) => [`--color-${key}`, theme.colors[key]])),
    ...radiusScale(theme.radius),
  };
}
