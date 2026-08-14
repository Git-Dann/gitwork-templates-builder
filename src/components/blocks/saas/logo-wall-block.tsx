import { z } from "zod";

import { withDefaults } from "@/components/blocks/render";
import {
  defineBlock,
  wordmarkTreatment,
  type BlockProps,
  type WordmarkTreatment,
} from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Logo wall.
 *
 * Wordmarks set in type rather than fetched as SVGs. A client's real logos
 * arrive as files and will go in an `img` once media lands; a demo has none to
 * fetch, and six grey rectangles would say nothing. Each is drawn with a
 * different weight, tracking and case so the row reads as six companies.
 *
 * `treatment` is a closed set rather than a class string, because content that
 * can name a class can name any class, and a client would be handed a CSS API
 * by accident. Six options is enough to make a row look varied. The set is
 * shared with the sponsor tiers; the class map below is not, because this block
 * sizes every mark alike and that one sizes by rank.
 */

const content = z.object({
  eyebrow: z.string().max(40).optional(),
  marks: z
    .array(
      z.object({
        name: z.string().min(1).max(28),
        treatment: wordmarkTreatment.default("sans"),
      }),
    )
    .min(2)
    .max(8),
  /** Says the names are invented. Drop it once they are real. */
  note: z.string().max(60).optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse.",
    options: [3, 4, 6],
    default: 6,
  },
  frame: { label: "Frame", options: ["boxed", "plain"], default: "boxed" },
} as const;

const TREATMENT_CLASS: Record<WordmarkTreatment, string> = {
  serif: "font-display text-xl font-bold tracking-tight",
  mono: "font-mono text-base tracking-[0.24em]",
  italic: "font-display text-xl italic",
  lowercase: "font-sans text-lg font-semibold tracking-tight lowercase",
  tracked: "font-display text-lg font-bold tracking-[0.14em]",
  sans: "font-sans text-lg font-medium",
};

const COLUMN_CLASS: Record<number, string> = {
  3: "grid-cols-2 @xl:grid-cols-3",
  4: "grid-cols-2 @xl:grid-cols-4",
  6: "grid-cols-2 @xl:grid-cols-3 @3xl:grid-cols-6",
};

function LogoWall({ content: c, variant }: BlockProps<Content, typeof variants>) {
  const boxed = variant.frame === "boxed";

  return (
    <div className="@container on-ink bg-ink px-5 py-10 text-cream @xl:px-8 @xl:py-12">
      <div className="mx-auto max-w-5xl">
        {c.eyebrow && (
          <p className="text-center font-mono text-[0.68rem] uppercase tracking-[0.16em] text-cream/60">
            {c.eyebrow}
          </p>
        )}

        <ul
          className={cn(
            "mt-7 grid",
            COLUMN_CLASS[variant.columns as number],
            boxed
              ? "gap-px overflow-hidden rounded-3xl border-2 border-ink-line bg-ink-line"
              : "gap-6",
          )}
        >
          {c.marks.map((mark) => (
            <li
              key={mark.name}
              className={cn(
                "flex items-center justify-center px-4 py-6",
                boxed && "bg-ink transition-colors duration-200 hover:bg-ink-soft",
              )}
            >
              <span
                className={cn("whitespace-nowrap text-cream/80", TREATMENT_CLASS[mark.treatment])}
              >
                {mark.name}
              </span>
            </li>
          ))}
        </ul>

        {c.note && (
          <p className="mt-5 text-center font-mono text-[0.62rem] uppercase tracking-[0.14em] text-cream/55">
            {c.note}
          </p>
        )}
      </div>
    </div>
  );
}

export const logoWallBlock = defineBlock({
  id: "saas-logos",
  name: "Logo wall",
  summary: "A row of customer wordmarks, with a line saying who they are.",
  kits: ["saas"],
  content,
  variants,
  Component: LogoWall,
  defaults: {
    eyebrow: "Shipping on Northwind",
    marks: [
      { name: "Tessellate", treatment: "serif" },
      { name: "HALCYON", treatment: "mono" },
      { name: "Rivet & Co", treatment: "italic" },
      { name: "northbank", treatment: "lowercase" },
      { name: "FOUNDRY", treatment: "tracked" },
      { name: "Brightwater", treatment: "sans" },
    ],
    note: "Placeholder client names",
  } satisfies Content,
});

/** Bound to its defaults for the block workbench. See render.tsx. */
export const LogoWallBlock = withDefaults(logoWallBlock);
export type { Content as LogoWallContent };
