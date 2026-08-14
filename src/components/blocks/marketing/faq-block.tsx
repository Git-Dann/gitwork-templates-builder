import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { FaqAccordion } from "@/components/blocks/marketing/faq-accordion";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · FAQ accordion.
 *
 * The first interactive block converted, and the one the split was worked out
 * on. This file has no "use client": the definition below has to be readable on
 * the server, because the registry enumerates its variants there. The accordion
 * itself is a client island in faq-accordion.tsx, which has the reasoning.
 *
 * The intro copy and the questions render on the server as a result, so the only
 * thing this block ships to the browser is the toggle.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  blurb: z.string().max(240).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string().min(1).max(120),
        answer: z.string().min(1).max(480),
      }),
    )
    .min(2)
    .max(12),
});

type Content = z.infer<typeof content>;

const variants = {
  layout: {
    label: "Layout",
    hint: "Intro beside the list, or above it.",
    options: ["beside", "above"],
    default: "beside",
  },
  first: {
    label: "First answer",
    hint: "Whether the first one starts open.",
    options: ["open", "closed"],
    default: "open",
  },
} as const;

function Faq({ content: c, variant, headingLevel = 2 }: BlockProps<Content, typeof variants>) {
  return (
    <div className="@container bg-cream px-5 py-12 @xl:px-8 @xl:py-16">
      <div
        className={cn(
          "mx-auto grid max-w-4xl gap-9",
          variant.layout === "beside" && "@3xl:grid-cols-[0.8fr_1.2fr]",
        )}
      >
        <div>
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
          {c.blurb && (
            <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{c.blurb}</p>
          )}
        </div>

        <FaqAccordion faqs={c.faqs} startOpen={variant.first === "open"} />
      </div>
    </div>
  );
}

export const faqBlock = defineBlock({
  id: "marketing-faq",
  name: "FAQ accordion",
  summary: "Questions that open one at a time, with the answers searchable in page.",
  kits: ["marketing"],
  content,
  variants,
  Component: Faq,
  defaults: {
    eyebrow: "FAQ",
    heading: "The five things everyone asks",
    blurb: "Still stuck on something? Reply to any of our emails and a person answers.",
    faqs: [
      {
        question: "How long does a build actually take?",
        answer:
          "Two to four weeks from kickoff for a standard marketing site, assuming content is ready. The first shareable preview URL usually lands within four days.",
      },
      {
        question: "Who owns the code at the end?",
        answer:
          "You do, outright. The repository is transferred to your organisation on the final invoice, along with the deploy configuration and a written handover.",
      },
      {
        question: "Can we edit the content ourselves?",
        answer:
          "Yes. Copy and images live in typed content files by default, and we can wire a CMS in if your team would rather not touch a repository.",
      },
      {
        question: "What happens if something breaks after launch?",
        answer:
          "Thirty days of fixes are included for anything that shipped broken. After that we offer a monthly retainer covering monitoring, dependency updates and small changes.",
      },
      {
        question: "Do you work with our existing brand guidelines?",
        answer:
          "Usually, yes — we translate them into design tokens so the site stays consistent with print and product. If the guidelines are thin, we extend them and hand back the additions.",
      },
    ],
  } satisfies Content,
});

export type { Content as FaqContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const FaqBlock = withDefaults(faqBlock);
