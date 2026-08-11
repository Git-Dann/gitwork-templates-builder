import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";

/**
 * Font budget note: the LCP element on both pages is a hero paragraph, so
 * webfont bytes sit directly on the LCP path. Keep this to three faces.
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

export const fontVariables = `${display.variable} ${instrument.variable} ${jetbrains.variable}`;
