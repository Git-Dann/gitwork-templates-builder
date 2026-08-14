import { z } from "zod";

import { withDefaults } from "@/components/blocks/render";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Figures band.
 *
 * A definition list, so each figure is bound to what it measures rather than
 * being a large number with a caption near it. Deliberately short: this sits
 * directly under a hero and its job is to be read in about two seconds.
 *
 * `figure` is a string, not a number. Clients write "£95", "2.4x" and "48h",
 * and a number field would force every one of those into a separate prefix and
 * suffix field for no gain.
 */

const content = z.object({
  figures: z
    .array(
      z.object({
        figure: z.string().min(1).max(8),
        label: z.string().min(1).max(40),
      }),
    )
    .min(2)
    .max(4),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["ink", "lime"], default: "ink" },
  size: { label: "Figure size", options: ["large", "modest"], default: "large" },
} as const;

function StatsBand({ content: c, variant }: BlockProps<Content, typeof variants>) {
  const onInk = variant.tone === "ink";
  const large = variant.size === "large";

  // Static classes: an interpolated grid-cols-N compiles to nothing.
  const columns =
    c.figures.length === 2
      ? "grid-cols-2"
      : c.figures.length === 3
        ? "grid-cols-2 @3xl:grid-cols-3"
        : "grid-cols-2 @3xl:grid-cols-4";

  return (
    <div
      className={cn(
        "@container px-5 py-10 @xl:px-8 @xl:py-14",
        onInk ? "on-ink grain bg-ink text-cream" : "bg-lime text-ink",
      )}
    >
      <dl className={cn("mx-auto grid max-w-5xl gap-8", columns)}>
        {c.figures.map((item) => (
          <div key={item.label}>
            <dt className="sr-only">{item.label}</dt>
            <dd>
              <span
                className={cn(
                  "opsz-lg block font-display font-bold leading-none",
                  large ? "text-4xl @xl:text-6xl" : "text-3xl @xl:text-4xl",
                )}
              >
                {item.figure}
              </span>
              <span
                className={cn(
                  "mt-3 block font-mono text-[0.65rem] uppercase tracking-[0.12em]",
                  onInk ? "text-cream/60" : "text-ink/70",
                )}
              >
                {item.label}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const statsBandBlock = defineBlock({
  id: "marketing-stats",
  name: "Figures band",
  summary: "Two to four numbers, each bound to what it measures.",
  kits: ["marketing"],
  content,
  variants,
  Component: StatsBand,
  defaults: {
    figures: [
      { figure: "8", label: "talks, no panels" },
      { figure: "220", label: "seats, one room" },
      { figure: "1", label: "day, no track clashes" },
      { figure: "£95", label: "all in, lunch included" },
    ],
  } satisfies Content,
});

/** Bound to its defaults for the block workbench. See render.tsx. */
export const StatsBandBlock = withDefaults(statsBandBlock);
export type { Content as StatsBandContent };
