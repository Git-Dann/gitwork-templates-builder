/**
 * Style presets — the same site, in a different design system.
 *
 * A style is a set of CSS custom properties and nothing else. That is possible
 * because every block was written against tokens rather than against colours, so
 * changing the tokens on a wrapper changes 22 blocks at once with no rebuild, no
 * per-block work and no re-render. It is the same mechanism the builder's theme
 * editor uses; this file is the curated end of it.
 *
 * One constraint worth stating, because it shaped all three palettes: the blocks
 * hardcode dark text on the `lime` slot (`text-ink` on `bg-lime`). So the accent
 * in that slot has to stay light enough to carry ink at 4.5:1 — which is why the
 * corporate style's buttons are a pale azure rather than the saturated blue you
 * would expect. The saturated blue lives in the `violet` slot, which is the one
 * the blocks pair with white. Flipping a button to white-on-blue needs a change to
 * the blocks, not to a token.
 *
 * Every pairing here is checked by the axe sweep in e2e/tests/styles.spec.ts,
 * which walks each style on each demo site.
 */
export type StyleId = "house" | "afterdesk" | "bloom" | "corporate";

export type Style = {
  id: StyleId;
  name: string;
  /** One line, shown under the picker. */
  note: string;
  /** What the two faces are, for the label. */
  fonts: string;
  /** Swatches for the picker chip, in order. */
  swatch: [string, string, string];
  /** Custom properties applied to the wrapper. */
  vars: Record<string, string>;
  /**
   * What to set the builder's radius slider to when this style is applied.
   *
   * The presets carry a hand-written eight-step ramp; the builder scales its whole
   * ramp from one number. Rather than teach the builder a second radius model, a
   * style names the base that comes closest — the slider stays one control, and
   * moving it after picking a style does the obvious thing.
   */
  builderRadius: number;
};

/**
 * Radius, written out rather than derived from one number.
 *
 * The builder scales the whole ramp from a single slider, which is the right
 * control for exploring. A curated style wants the ratios chosen: an enterprise
 * system has softened buttons and barely-rounded cards, a warm editorial one has
 * the opposite, and multiplying one base by a fixed factor cannot express either.
 * Order is xs, sm, md, lg, xl, 2xl, 3xl, 4xl.
 */
function radius(...steps: [number, number, number, number, number, number, number, number]) {
  const names = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"];
  return Object.fromEntries(steps.map((px, i) => [`--radius-${names[i]}`, `${px}px`]));
}

const HOUSE: Style = {
  id: "house",
  name: "Launch Kit",
  note: "The house style. Warm paper, plum-black ink, three loud accents, square corners.",
  fonts: "Fraunces · Instrument Sans",
  swatch: ["#17121f", "#c8f250", "#ff5a3c"],
  builderRadius: 1,
  // No overrides: this is what globals.css already sets.
  vars: {},
};

/**
 * Dark product SaaS, in the register afterdesk.ai uses: near-black navy ground,
 * a light blue that does the work of an accent, slate-blue body copy, and mono
 * eyebrows over very large tight-set grotesque headings.
 */
const AFTERDESK: Style = {
  id: "afterdesk",
  name: "Deep product",
  note: "Dark navy, light-blue accent, mono eyebrows over big tight headlines. The register a technical product site sits in.",
  fonts: "Inter · JetBrains Mono",
  swatch: ["#0a1628", "#7eb3f0", "#1d4ed8"],
  builderRadius: 5,
  vars: {
    "--color-ink": "#0a1628",
    "--color-ink-soft": "#13233d",
    "--color-ink-line": "#26385a",
    "--color-cream": "#edf2f9",
    "--color-cream-deep": "#dbe6f4",
    "--color-paper": "#ffffff",
    "--color-muted": "#4d5f7d",
    "--color-muted-dark": "#a8b8d0",
    "--color-lime": "#7eb3f0",
    "--color-lime-deep": "#5b9ae8",
    "--color-coral": "#f7a072",
    "--color-coral-deep": "#dd7a44",
    "--color-violet": "#1d4ed8",
    "--color-violet-deep": "#1739a8",
    "--color-sky": "#38bdf8",
    "--font-display": "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    "--font-sans": "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    // A grotesque at display size wants far tighter setting than the serif does.
    "--tracking-display": "-0.02em",
    "--tracking-display-1": "-0.04em",
    "--tracking-display-2": "-0.032em",
    "--tracking-display-3": "-0.02em",
    "--tracking-display-4": "-0.01em",
    "--weight-display": "800",
    ...radius(2, 6, 6, 8, 10, 12, 14, 16),
  },
};

/**
 * Warm editorial — the register beauty, wellness and lifestyle brands work in.
 * Named for what it is rather than who it is for: a design system does not have a
 * gender, and "blush serif on warm paper" is a description someone can act on.
 */
const BLOOM: Style = {
  id: "bloom",
  name: "Bloom",
  note: "Warm editorial. Blush and terracotta on soft paper, a high-contrast serif, generous corners.",
  fonts: "Playfair Display · Karla",
  swatch: ["#3a2430", "#f6c9d5", "#e4826d"],
  builderRadius: 10,
  vars: {
    "--color-ink": "#3a2430",
    "--color-ink-soft": "#52333f",
    "--color-ink-line": "#6d4a58",
    "--color-cream": "#fdf6f2",
    "--color-cream-deep": "#f6e4dc",
    "--color-paper": "#ffffff",
    "--color-muted": "#7b5966",
    "--color-muted-dark": "#d5b3bd",
    "--color-lime": "#f6c9d5",
    "--color-lime-deep": "#eeb0c1",
    "--color-coral": "#e4826d",
    "--color-coral-deep": "#c95a46",
    "--color-violet": "#7a4463",
    "--color-violet-deep": "#5e3049",
    "--color-sky": "#9ec9c2",
    "--font-display": "var(--font-playfair), ui-serif, Georgia, serif",
    "--font-sans": "var(--font-karla), ui-sans-serif, system-ui, sans-serif",
    // Playfair is already tightly fitted; the house values close it up too far.
    "--tracking-display": "-0.005em",
    "--tracking-display-1": "-0.012em",
    "--tracking-display-2": "-0.008em",
    "--tracking-display-3": "0em",
    "--tracking-display-4": "0.005em",
    ...radius(4, 10, 12, 14, 18, 22, 26, 30),
  },
};

/** The safe one. Slate, white and a corporate blue, moderate corners. */
const CORPORATE: Style = {
  id: "corporate",
  name: "Enterprise",
  note: "Slate and blue on white, restrained corners, a neutral grotesque. What procurement expects to see.",
  fonts: "Plus Jakarta Sans · Inter",
  swatch: ["#0f172a", "#bfdbfe", "#2563eb"],
  builderRadius: 4,
  vars: {
    "--color-ink": "#0f172a",
    "--color-ink-soft": "#1e293b",
    "--color-ink-line": "#334155",
    "--color-cream": "#f8fafc",
    "--color-cream-deep": "#eef2f7",
    "--color-paper": "#ffffff",
    "--color-muted": "#475569",
    "--color-muted-dark": "#94a3b8",
    "--color-lime": "#bfdbfe",
    "--color-lime-deep": "#a5cbfb",
    "--color-coral": "#fbbf24",
    "--color-coral-deep": "#f59e0b",
    "--color-violet": "#2563eb",
    "--color-violet-deep": "#1d4ed8",
    "--color-sky": "#38bdf8",
    "--font-display": "var(--font-jakarta), ui-sans-serif, system-ui, sans-serif",
    "--font-sans": "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    "--tracking-display": "-0.018em",
    "--tracking-display-1": "-0.03em",
    "--tracking-display-2": "-0.024em",
    "--tracking-display-3": "-0.014em",
    "--tracking-display-4": "-0.008em",
    "--weight-display": "800",
    ...radius(2, 6, 6, 8, 10, 12, 12, 14),
  },
};

export const styles: Style[] = [HOUSE, AFTERDESK, BLOOM, CORPORATE];

export const styleById = (id: StyleId) => styles.find((style) => style.id === id) ?? HOUSE;

/** The colour slots a style sets, as the builder's palette shape. */
export function styleColors(style: Style, fallback: Record<string, string>) {
  return Object.fromEntries(
    Object.keys(fallback).map((key) => [key, style.vars[`--color-${key}`] ?? fallback[key]]),
  );
}

/** Only the parts a style contributes that the builder does not model itself. */
export function styleTypography(style: Style): Record<string, string> {
  return Object.fromEntries(
    Object.entries(style.vars).filter(
      ([name]) =>
        name.startsWith("--font-") || name.startsWith("--tracking-") || name === "--weight-display",
    ),
  );
}
