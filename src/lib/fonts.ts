import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";

/**
 * Display face. Bricolage has real character in its heavy weights — the wide
 * optical size is what gives the headlines their swagger.
 */
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
  // Variable across weight and optical size — headings lean on 700–800.
  axes: ["opsz"],
});

/** Body face — quietly opinionated, pairs with Bricolage without competing. */
export const instrument = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument",
});

/** Used only for code affordances and small eyebrow labels. */
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
  weight: ["400", "500"],
});

export const fontVariables = `${bricolage.variable} ${instrument.variable} ${jetbrains.variable}`;
