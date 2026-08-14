import { z } from "zod";

import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Portfolio · Client pull quote with outcomes.
 *
 * figure/blockquote/figcaption rather than a styled div, so the attribution is
 * associated with the quote instead of merely sitting near it.
 *
 * Ink on coral is the one place coral carries body text: it measures 5.3:1, and
 * the rule is that coral never carries *small* text, which this does not. The
 * attribution is full-strength ink rather than an alpha for the same reason —
 * `text-ink/75` on coral lands at 3.76 against a 4.5 requirement, which is a
 * failure nobody sees. That is why `tone` has two options and not five.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  quote: z.string().min(1).max(320),
  author: z.string().min(1).max(60),
  role: z.string().max(80).optional(),
  /** Two or three characters. Drawn, not an image, so it never 404s. */
  initials: z.string().min(1).max(3),
  outcomes: z
    .array(
      z.object({
        figure: z.string().min(1).max(8),
        label: z.string().min(1).max(40),
      }),
    )
    .max(3)
    .optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["coral", "cream"], default: "coral" },
} as const;

function PullQuote({ content: c, variant }: BlockProps<Content, typeof variants>) {
  const onCoral = variant.tone === "coral";
  const rule = onCoral ? "border-ink/25" : "border-ink/15";

  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        onCoral ? "bg-coral" : "bg-cream-deep",
      )}
    >
      <div className="mx-auto max-w-4xl">
        {c.eyebrow && <Badge variant="ink">{c.eyebrow}</Badge>}

        <figure className={cn(c.eyebrow && "mt-7")}>
          <blockquote className="opsz-lg font-display text-[1.75rem] font-bold leading-[1.14] text-ink @xl:text-[2.6rem]">
            &ldquo;{c.quote}&rdquo;
          </blockquote>
          <figcaption
            className={cn("mt-7 flex items-center gap-3.5 border-t-2 pt-6", rule)}
          >
            <span
              className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-ink font-display text-sm font-bold text-cream"
              aria-hidden="true"
            >
              {c.initials}
            </span>
            <span className="text-sm leading-snug text-ink">
              <span className="block font-semibold">{c.author}</span>
              {c.role && <span className="block">{c.role}</span>}
            </span>
          </figcaption>
        </figure>

        {c.outcomes && c.outcomes.length > 0 && (
          <dl className={cn("mt-10 grid grid-cols-3 gap-4 border-t-2 pt-7", rule)}>
            {c.outcomes.map((outcome) => (
              <div key={outcome.label}>
                <dt className="sr-only">{outcome.label}</dt>
                <dd>
                  <span className="opsz-md block font-display text-2xl font-bold text-ink @xl:text-4xl">
                    {outcome.figure}
                  </span>
                  <span className="mt-1.5 block font-mono text-[0.62rem] uppercase tracking-[0.1em] text-ink">
                    {outcome.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

export const pullQuoteBlock = defineBlock({
  id: "portfolio-quote",
  name: "Pull quote",
  summary: "A client quote, who said it, and up to three outcomes.",
  kits: ["portfolio"],
  content,
  variants,
  Component: PullQuote,
  defaults: {
    eyebrow: "In their words",
    quote:
      "We had been told the booking flow was as good as it could get. It turned out the problem was that it existed at all.",
    author: "Rachel Coombe",
    role: "Practice manager, Pennine Dental",
    initials: "RC",
    outcomes: [
      { figure: "6 → 1", label: "screens to book" },
      { figure: "−34%", label: "no-show rate" },
      { figure: "2.1s", label: "median booking" },
    ],
  } satisfies Content,
});

/** Bound to its defaults for the block workbench. See render.tsx. */
export const PullQuoteBlock = withDefaults(pullQuoteBlock);
export type { Content as PullQuoteContent };
