import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";

/**
 * Font budget note: the LCP element on both pages is a hero paragraph, so
 * webfont bytes sit directly on the LCP path. Measured on a throttled mobile
 * profile, the three faces originally cost 136KB — the single biggest item on
 * the critical path. Two changes below cut that roughly in half.
 */

/**
 * Display face. Bricolage has real character in its heavy weights.
 *
 * Deliberately *not* requesting the `opsz` axis: a two-axis variable font is
 * ~75KB against ~38KB for weight alone, and the optical-size difference is
 * invisible at the sizes this site actually sets.
 */
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

/** Body face — quietly opinionated, pairs with Bricolage without competing. */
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

export const fontVariables = `${bricolage.variable} ${instrument.variable} ${jetbrains.variable}`;
