import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import {
  defineBlock,
  wordmarkTreatment,
  type BlockProps,
  type WordmarkTreatment,
} from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Sponsors, by tier.
 *
 * Same reasoning as the SaaS logo wall — the wordmarks are set in type, because a
 * demo has no logo files and grey rectangles say nothing — but the job here is
 * different: sponsor tiers are a hierarchy, so the type scale changes with the
 * tier rather than every mark sitting at one size.
 *
 * The scale comes from the tier's position in the list, not from a field on the
 * mark. That way a client reordering their tiers gets the hierarchy right for
 * that same reason, and cannot end up with a coffee-cart sponsor set larger than
 * the headline one. `treatment` carries only the typeface, which is why this
 * block's class map has no sizes in it.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  tiers: z
    .array(
      z.object({
        tier: z.string().min(1).max(28),
        marks: z
          .array(
            z.object({
              name: z.string().min(1).max(28),
              treatment: wordmarkTreatment.default("sans"),
            }),
          )
          .min(1)
          .max(8),
      }),
    )
    .min(1)
    .max(4),
  /** Says the names are invented. Drop it once they are real. */
  note: z.string().max(60).optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["warm", "plain"], default: "warm" },
  hierarchy: {
    label: "Hierarchy",
    hint: "Whether the type scale carries the tiers.",
    options: ["scaled", "flat"],
    default: "scaled",
  },
} as const;

// Typeface only. Size is the tier's job, below.
const TREATMENT_CLASS: Record<WordmarkTreatment, string> = {
  serif: "font-display font-bold tracking-tight",
  mono: "font-mono tracking-[0.2em]",
  italic: "font-display italic",
  lowercase: "font-sans font-semibold lowercase",
  tracked: "font-display font-bold tracking-[0.14em]",
  sans: "font-sans font-medium",
};

// Static strings: Tailwind scans source and never sees an interpolated class.
const TIER_SCALE = [
  "text-2xl @xl:text-3xl",
  "text-lg @xl:text-xl",
  "text-base",
  "text-sm",
] as const;

const FLAT_SCALE = "text-lg";

function Sponsors({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const warm = variant.tone === "warm";
  const scaled = variant.hierarchy === "scaled";

  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        warm ? "bg-cream-deep" : "bg-paper",
      )}
    >
      <div className="mx-auto max-w-4xl">
        <div className="max-w-lg">
          {c.eyebrow && <Badge variant="outline">{c.eyebrow}</Badge>}
          <BlockHeading
            level={headingLevel}
            className={cn(
              "font-display text-3xl leading-tight @xl:text-4xl",
              c.eyebrow && "mt-4",
            )}
          >
            {c.heading}
          </BlockHeading>
        </div>

        <div className="mt-9 space-y-6">
          {c.tiers.map((tier, index) => (
            <section key={tier.tier} className="border-t-2 border-ink/15 pt-5">
              <h3 className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                {tier.tier}
              </h3>
              <ul className="mt-4 flex flex-wrap items-center gap-3">
                {tier.marks.map((mark) => (
                  <li
                    key={mark.name}
                    className={cn(
                      "rounded-2xl border-2 border-ink px-5 py-3 transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-hard-sm",
                      warm ? "bg-paper" : "bg-cream",
                    )}
                  >
                    <span
                      className={cn(
                        "whitespace-nowrap",
                        TREATMENT_CLASS[mark.treatment],
                        scaled
                          ? (TIER_SCALE[index] ?? TIER_SCALE[TIER_SCALE.length - 1])
                          : FLAT_SCALE,
                      )}
                    >
                      {mark.name}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {c.note && (
          <p className="mt-7 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
            {c.note}
          </p>
        )}
      </div>
    </div>
  );
}

export const sponsorsBlock = defineBlock({
  id: "marketing-sponsors",
  name: "Sponsor tiers",
  summary: "Sponsors grouped by tier, with the type scale carrying the ranking.",
  kits: ["marketing"],
  content,
  variants,
  Component: Sponsors,
  defaults: {
    eyebrow: "Sponsors",
    heading: "Paid for by people who wanted it to exist",
    tiers: [
      {
        tier: "Headline",
        marks: [
          { name: "Northwind", treatment: "serif" },
          { name: "TESSELLATE", treatment: "mono" },
        ],
      },
      {
        tier: "Supporting",
        marks: [
          { name: "Halcyon Labs", treatment: "serif" },
          { name: "Rivet & Co", treatment: "italic" },
          { name: "foundry", treatment: "lowercase" },
        ],
      },
      {
        tier: "Coffee cart",
        marks: [
          { name: "Brightwater", treatment: "sans" },
          { name: "NORTHBANK", treatment: "mono" },
          { name: "Pennine", treatment: "serif" },
        ],
      },
    ],
    note: "Placeholder sponsor names",
  } satisfies Content,
});

export type { Content as SponsorsContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const SponsorsBlock = withDefaults(sponsorsBlock);
