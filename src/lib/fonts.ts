import {
  Fraunces,
  Instrument_Sans,
  JetBrains_Mono,
  Inter,
  Karla,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";

/**
 * Font budget note: the LCP element on both pages is a hero paragraph, so
 * webfont bytes sit directly on the LCP path. Keep the *house* faces to three.
 *
 * The four below them belong to the style presets and are all `preload: false`.
 * next/font emits their @font-face rules at build time but a browser fetches a
 * face only when something on the page is actually set in it — so a visitor who
 * never switches style pays for the declaration and nothing else. That is the
 * whole reason a style can be a wrapper and a variable rather than a rebuild.
 */

/**
 * Display face — a high-contrast variable serif carrying every heading.
 *
 * The `opsz` axis is requested deliberately, and it is not free: it takes the
 * file from 36KB to 66KB. Fraunces is drawn to change character with optical
 * size — at opsz 144 the serifs sharpen and the thick/thin contrast opens right
 * up, which is the entire reason to pick it for display. Pinned per size in
 * globals.css. `SOFT` is left at its 0 default so terminals stay crisp rather
 * than rounded, which is the point of the whole visual direction here.
 */
export const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["opsz"],
});

/** Body face — quietly opinionated, and the counterweight to the serif. */
export const instrument = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument",
});

/**
 * Eyebrow labels and code affordances only — never body copy, and never the LCP
 * element. `preload: false` keeps it off the critical path; it swaps in a moment
 * later, which is imperceptible on 11px uppercase labels.
 */
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
  weight: ["400", "500"],
  preload: false,
});

/**
 * Gitwork's own body and UI face, per docs/BRAND.md §1.2 — so it is preloaded
 * rather than deferred like the other preset faces below it. Every screen a
 * signed-in user sees is set in this, which puts it on the critical path.
 *
 * It doubles as the Deep Product style preset's face for client sites. Same
 * file either way, so the platform's preload is a straight win there.
 */
export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

/* ---------------------------------------------------------------------------
   Style-preset faces. Loaded, not preloaded — see the note at the top.
--------------------------------------------------------------------------- */

/**
 * The warm style's display face for client sites, and Gitwork's step numerals
 * (i. ii. iii.) and nothing else — the brand is emphatic about that. Not
 * preloaded: numerals are decorative and below the fold wherever they appear.
 */
export const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
  preload: false,
});

/** Its counterweight: a humanist sans with a bit of warmth in the terminals. */
export const karla = Karla({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-karla",
  preload: false,
});

/** Geometric-ish grotesque for the corporate style's headings. */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
  preload: false,
});

export const fontVariables = [
  display.variable,
  instrument.variable,
  jetbrains.variable,
  inter.variable,
  playfair.variable,
  karla.variable,
  jakarta.variable,
].join(" ");
