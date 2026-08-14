import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Gitwork's logo, as a placed asset — never as type.
 *
 * The brand is unusually firm about this and it is worth restating rather than
 * quietly working around: the wordmark is always a placed PNG or SVG, the purple
 * dot is never recoloured, and the artwork is never reconstructed. Setting
 * "Gitwork." in Fraunces gets close enough to fool the person doing it and no
 * one else, and once it is in a component it becomes the version everybody
 * copies.
 *
 * The files are not in the repository yet (see public/brand/README.md). So until
 * they are, this renders something that is visibly a gap rather than something
 * that is nearly the logo. That is deliberate. A placeholder gets replaced; a
 * good-enough approximation ships.
 */
const VARIANTS = {
  /** Roundel — the circular G. Page headers, compact chrome. */
  "roundel-ink": { file: "gitwork-roundel-ink.svg", label: "G" },
  "roundel-paper": { file: "gitwork-roundel-paper.svg", label: "G" },
  /** Wordmark — "Gitwork." with its purple full stop. */
  "wordmark-ink": { file: "gitwork-wordmark-ink.svg", label: "Gitwork" },
  "wordmark-paper": { file: "gitwork-wordmark-paper.svg", label: "Gitwork" },
  "wordmark-white": { file: "gitwork-wordmark-white.svg", label: "Gitwork" },
  /** Lockup — roundel plus wordmark. Covers and sign-in. */
  "lockup-ink": { file: "gitwork-lockup-ink.svg", label: "Gitwork" },
  "lockup-paper": { file: "gitwork-lockup-paper.svg", label: "Gitwork" },
} as const;

export type MarkVariant = keyof typeof VARIANTS;

/**
 * Set to true once the files in public/brand exist. One flag rather than a
 * per-instance prop, because they arrive as a set and the placeholder should
 * vanish everywhere at once.
 */
export const BRAND_ASSETS_PRESENT = false;

export function GitworkMark({
  variant,
  /** Rendered height in px. Brand minimums: wordmark 90 wide, roundel 24. */
  height,
  className,
}: {
  variant: MarkVariant;
  height: number;
  className?: string;
}) {
  const { file, label } = VARIANTS[variant];

  if (!BRAND_ASSETS_PRESENT) {
    const onDark = variant.endsWith("paper") || variant.endsWith("white");
    return (
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-dashed px-3 font-gw-mono text-[0.6rem] tracking-[0.16em] uppercase",
          onDark ? "border-gw-ink-rule text-gw-ink-muted" : "border-gw-paper-rule text-gw-muted",
          className,
        )}
        style={{ height }}
        // The name is the accessible name, so the page still reads correctly to
        // a screen reader while the artwork is missing.
        role="img"
        aria-label={label}
      >
        <span aria-hidden="true">{label} asset</span>
      </span>
    );
  }

  // A fixed-height SVG needs no optimisation pipeline, and next/image would wrap
  // a plain placed asset in a layout container we do not want here.
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={`/brand/${file}`}
      alt={label}
      height={height}
      style={{ height }}
      className={cn("w-auto", className)}
    />
  );
}
