import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Numbered steps.
 *
 * An ordered list, because the order is the content — a screen reader should
 * announce "1 of 3", and it should still read as a sequence with CSS off. The
 * connecting rule is a border on the list item rather than a decorative element,
 * so there is nothing to hide from assistive technology.
 *
 * `columns` stops at three rather than offering four like the feature grid. A
 * sequence stops reading as a sequence the moment it wraps, and three steps in
 * four columns wraps at every width this is used at.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  steps: z
    .array(
      z.object({
        title: z.string().min(1).max(60),
        body: z.string().min(1).max(240),
        /** How long the step takes. Optional, because for some the honest answer varies. */
        meta: z.string().max(40).optional(),
      }),
    )
    .min(2)
    .max(6),
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse.",
    options: [2, 3],
    default: 3,
  },
  marker: {
    label: "Marker",
    hint: "The list is ordered either way.",
    options: ["number", "plain"],
    default: "number",
  },
} as const;

// Static strings: Tailwind scans source and never sees an interpolated class.
const COLUMN_CLASS: Record<number, string> = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-3",
};

function Steps({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const numbered = variant.marker === "number";

  return (
    <div className="@container bg-paper px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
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

        <ol className={cn("mt-10 grid gap-6 @xl:gap-5", COLUMN_CLASS[variant.columns as number])}>
          {c.steps.map((step, index) => {
            const hasRail = numbered || Boolean(step.meta);

            return (
              <li key={step.title} className="border-t-2 border-ink pt-5">
                {hasRail && (
                  <div className="flex items-center gap-3">
                    {/* Hidden from assistive technology: the ol already carries the
                        position, and announcing it twice is worse than not at all. */}
                    {numbered && (
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-sm border-2 border-ink bg-lime font-display text-base font-bold"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                    )}
                    {step.meta && (
                      <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                        {step.meta}
                      </span>
                    )}
                  </div>
                )}
                <h3
                  className={cn("font-display text-xl leading-snug", hasRail && "mt-4")}
                >
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export const stepsBlock = defineBlock({
  id: "saas-steps",
  name: "Three steps",
  summary: "A short sequence of steps, each with a duration against it.",
  kits: ["saas"],
  content,
  variants,
  Component: Steps,
  defaults: {
    eyebrow: "How it works",
    heading: "Live in three steps, none of them a meeting",
    steps: [
      {
        title: "Point it at the repo",
        body: "Authorise once. Northwind reads the framework, the package manager and the build command, and tells you what it found before it runs anything.",
        meta: "about 40 seconds",
      },
      {
        title: "Open the preview",
        body: "The first build lands on a URL you can send to anyone. Every branch after that gets its own, named after the branch.",
        meta: "first build under a minute",
      },
      {
        title: "Promote to production",
        body: "The same artefact you have been looking at goes live, on your domain, with certificates handled. Roll back to any earlier deploy from the same screen.",
        meta: "one click, no rebuild",
      },
    ],
  } satisfies Content,
});

export type { Content as StepsContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const StepsBlock = withDefaults(stepsBlock);
