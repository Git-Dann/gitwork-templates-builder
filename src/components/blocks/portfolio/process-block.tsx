import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Portfolio · How a project runs.
 *
 * The thing a prospective client actually wants from this section is when they
 * are needed and for how long, so each phase carries a duration and what is
 * expected of them. An ordered list, since the sequence is the point.
 *
 * `needsLabel` is one field on the block rather than a line on every phase. It
 * is the same sentence four times over, and asking a client to retype it four
 * times is how three of them end up worded differently.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  /** Heads the "what I need from you" note on every phase. */
  needsLabel: z.string().min(1).max(40),
  phases: z
    .array(
      z.object({
        name: z.string().min(1).max(60),
        length: z.string().min(1).max(24),
        body: z.string().min(1).max(280),
        needs: z.string().min(1).max(160),
      }),
    )
    .min(2)
    .max(8),
});

type Content = z.infer<typeof content>;

const variants = {
  layout: {
    label: "Layout",
    hint: "Where the note sits, where there is room.",
    options: ["beside", "under"],
    default: "beside",
  },
  note: {
    label: "Note style",
    options: ["dashed", "ruled"],
    default: "dashed",
  },
} as const;

/**
 * The "what I need from you" note.
 *
 * Its own component because `layout` moves it between two places in the grid —
 * beside the phase or under its body — and the same markup written twice is the
 * same markup that drifts.
 */
function NeedsNote({
  label,
  needs,
  dashed,
  className,
}: {
  label: string;
  needs: string;
  dashed: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-sm leading-relaxed",
        dashed
          ? "rounded-2xl border-2 border-dashed border-ink/20 bg-paper/60 p-4"
          : "border-l-2 border-ink/25 pl-4",
        className,
      )}
    >
      <span className="block font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
        {label}
      </span>
      <span className="mt-1.5 block">{needs}</span>
    </p>
  );
}

function Process({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const beside = variant.layout === "beside";
  const dashed = variant.note === "dashed";

  return (
    <div className="@container bg-cream-deep px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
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

        <ol className="mt-9">
          {c.phases.map((phase, index) => (
            <li
              key={phase.name}
              className={cn(
                "grid gap-3 border-t-2 border-ink/15 py-6 @xl:gap-7",
                beside ? "@xl:grid-cols-[auto_1fr_1fr]" : "@xl:grid-cols-[auto_1fr]",
              )}
            >
              <div className="flex items-center gap-3 @xl:block">
                {/* Hidden from assistive technology: the ol already carries the
                    position, and announcing it twice is worse than not at all. */}
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-sm border-2 border-ink bg-paper font-display text-base font-bold"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted @xl:mt-3 @xl:block">
                  {phase.length}
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl leading-snug">{phase.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{phase.body}</p>

                {!beside && (
                  <NeedsNote
                    label={c.needsLabel}
                    needs={phase.needs}
                    dashed={dashed}
                    className="mt-4"
                  />
                )}
              </div>

              {beside && (
                <NeedsNote label={c.needsLabel} needs={phase.needs} dashed={dashed} />
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export const processBlock = defineBlock({
  id: "portfolio-process",
  name: "How it runs",
  summary: "The phases of a project, each with a duration and what the client owes.",
  kits: ["portfolio"],
  content,
  variants,
  Component: Process,
  defaults: {
    eyebrow: "How it runs",
    heading: "Six weeks, and you know what happens in each of them",
    needsLabel: "What I need from you",
    phases: [
      {
        name: "Read the situation",
        length: "week 1",
        body: "Half a day together, then I go away and write back what I think the problem is. If we disagree at this stage it costs a day, not a build.",
        needs: "Two hours of your time, and access to whatever analytics exist.",
      },
      {
        name: "Design in the open",
        length: "weeks 2–3",
        body: "Layouts in the browser rather than a deck, at real widths with real words. You see it the day it exists, not at a reveal.",
        needs: "Copy, or a decision that I am writing it.",
      },
      {
        name: "Build it properly",
        length: "weeks 3–5",
        body: "Typed components, tested, deployed to a preview URL from the first day. Nothing is held back for a big handover.",
        needs: "Nothing, unless something changes.",
      },
      {
        name: "Hand it over",
        length: "week 6",
        body: "The repository transfers to you, along with a written handover and a walkthrough recording. Thirty days of fixes are included.",
        needs: "An hour, and somewhere to put the repository.",
      },
    ],
  } satisfies Content,
});

export type { Content as ProcessContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const ProcessBlock = withDefaults(processBlock);
