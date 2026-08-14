import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Portfolio · Case-study header.
 *
 * The metadata list is a real definition list, so a screen reader reads
 * "Client: Pennine Dental" rather than two unrelated fragments — the sort of
 * detail that is easy to skip and annoying to retrofit.
 *
 * The lead figure takes the accent from its position in the list rather than
 * from a colour field, so a client cannot accidentally highlight three figures
 * at once and lose the emphasis entirely. Put the best number first.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(140),
  blurb: z.string().min(1).max(360),
  meta: z
    .array(
      z.object({
        term: z.string().min(1).max(24),
        detail: z.string().min(1).max(80),
      }),
    )
    .min(2)
    .max(4),
  figures: z
    .array(
      z.object({
        value: z.string().min(1).max(12),
        label: z.string().min(1).max(40),
      }),
    )
    .min(2)
    .max(3)
    .optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  meta: {
    label: "Metadata",
    hint: "Across the width, or stacked.",
    options: ["across", "stacked"],
    default: "across",
  },
  emphasis: {
    label: "Lead figure",
    hint: "Whether the first figure takes the accent.",
    options: ["accent", "even"],
    default: "accent",
  },
} as const;

// Static strings: an interpolated grid-cols-N compiles to nothing.
const META_CLASS: Record<number, string> = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-3",
  4: "@xl:grid-cols-4",
};

const FIGURE_CLASS: Record<number, string> = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-3",
};

function CaseStudyHeader({
  content: c,
  variant,
  headingLevel = 1,
}: BlockProps<Content, typeof variants>) {
  const accentLead = variant.emphasis === "accent";

  return (
    <div className="@container grain bg-ink px-5 py-12 text-cream @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        {c.eyebrow && <Badge variant="coral">{c.eyebrow}</Badge>}

        <BlockHeading
          level={headingLevel}
          className={cn(
            "font-display text-[2rem] font-bold leading-[1.06] @xl:text-5xl",
            c.eyebrow && "mt-6",
          )}
        >
          {c.heading}
        </BlockHeading>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/70 @xl:text-lg">
          {c.blurb}
        </p>

        <dl
          className={cn(
            "mt-10 grid gap-6 border-t border-ink-line pt-8",
            variant.meta === "across" && META_CLASS[c.meta.length],
          )}
        >
          {c.meta.map((item) => (
            <div key={item.term}>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-cream/45">
                {item.term}
              </dt>
              <dd className="mt-1.5 text-[0.95rem] font-semibold">{item.detail}</dd>
            </div>
          ))}
        </dl>

        {c.figures && c.figures.length > 0 && (
          <div className={cn("mt-10 grid gap-4", FIGURE_CLASS[c.figures.length])}>
            {c.figures.map((figure, index) => (
              <div
                key={figure.label}
                className="rounded-2xl border border-ink-line bg-ink-soft/70 px-5 py-4"
              >
                <p
                  className={cn(
                    "opsz-md font-display text-2xl font-bold",
                    accentLead && index === 0 ? "text-lime" : "text-cream",
                  )}
                >
                  {figure.value}
                </p>
                <p className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cream/50">
                  {figure.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const caseStudyHeaderBlock = defineBlock({
  id: "portfolio-case-study",
  name: "Case-study header",
  summary: "The project, what it changed, and the metadata as a definition list.",
  kits: ["portfolio"],
  content,
  variants,
  Component: CaseStudyHeader,
  defaults: {
    eyebrow: "Case study",
    heading: "We cut a six-screen booking flow down to one, and no-shows fell by a third.",
    blurb:
      "Pennine Dental were losing bookings at the third step. We rebuilt the flow around a single screen with a live calendar, then rewrote the reminder emails to match.",
    meta: [
      { term: "Client", detail: "Pennine Dental" },
      { term: "Year", detail: "2025" },
      { term: "Role", detail: "Design and build" },
      { term: "Scope", detail: "Booking flow, design system, CMS" },
    ],
    figures: [
      { value: "−34%", label: "no-show rate" },
      { value: "1 screen", label: "down from six" },
      { value: "2.1s", label: "median booking time" },
    ],
  } satisfies Content,
});

export type { Content as CaseStudyHeaderContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const CaseStudyHeaderBlock = withDefaults(caseStudyHeaderBlock);
