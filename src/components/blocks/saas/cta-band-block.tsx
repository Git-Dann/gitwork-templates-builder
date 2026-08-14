import { ArrowRight } from "lucide-react";
import { z } from "zod";

import { CtaButton } from "@/components/blocks/cta-button";
import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { ctaSchema, defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Closing CTA band.
 *
 * The CTAs were optional `primaryHref`/`secondaryHref` props, on the reasoning
 * that a page with somewhere to send people passes them and a specimen leaves
 * them off. That reasoning was right about the problem and wrong about where the
 * answer lives: a destination the client owns cannot arrive from the page, because
 * the page is ours and the signup is theirs. Both are `ctaSchema` in content now,
 * which also means a CTA cannot end up with neither a link nor an explanation.
 */

const content = z.object({
  eyebrow: z.string().max(32).optional(),
  heading: z.string().min(1).max(120),
  blurb: z.string().max(240).optional(),
  primary: ctaSchema,
  secondary: ctaSchema.optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["lime", "cream"], default: "lime" },
  decoration: {
    label: "Offset blocks",
    hint: "The rotated squares behind the copy.",
    options: ["on", "off"],
    default: "on",
  },
} as const;

function CtaBand({ content: c, variant, headingLevel = 2 }: BlockProps<Content, typeof variants>) {
  const onLime = variant.tone === "lime";

  return (
    <div
      className={cn(
        "@container relative overflow-hidden px-5 py-14 @xl:px-8 @xl:py-20",
        onLime ? "bg-lime" : "bg-cream-deep",
      )}
    >
      {variant.decoration === "on" && (
        <>
          <div
            className="pointer-events-none absolute -right-16 -top-20 size-56 rotate-12 rounded-sm border-2 border-ink bg-sky"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-14 size-48 -rotate-6 rounded-sm border-2 border-ink bg-cream"
            aria-hidden="true"
          />
        </>
      )}

      <div className="relative mx-auto max-w-2xl text-center">
        {c.eyebrow && <Badge variant="ink">{c.eyebrow}</Badge>}
        <BlockHeading
          level={headingLevel}
          className={cn(
            "font-display text-[2rem] font-bold leading-[1.05] text-ink @xl:text-5xl",
            c.eyebrow && "mt-6",
          )}
        >
          {c.heading}
        </BlockHeading>
        {c.blurb && (
          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-ink/75">{c.blurb}</p>
        )}

        <div className="mt-9 flex flex-col items-center justify-center gap-3 @sm:flex-row">
          <CtaButton cta={c.primary} variant="primary" icon={<ArrowRight aria-hidden="true" />} />
          {c.secondary && <CtaButton cta={c.secondary} variant="outline" />}
        </div>
      </div>
    </div>
  );
}

export const ctaBandBlock = defineBlock({
  id: "saas-cta",
  name: "Closing CTA band",
  summary: "A full-width sign-off with one or two calls to action.",
  kits: ["saas"],
  content,
  variants,
  Component: CtaBand,
  defaults: {
    eyebrow: "At no charge while you try it",
    heading: "Your first deploy is about a minute away.",
    blurb:
      "No card, no sales call, no trial countdown. Connect a repository and see what the preview URL looks like.",
    primary: { label: "See the plans", href: "#pricing" },
    secondary: { label: "Compare features", href: "#compare" },
  } satisfies Content,
});

export type { Content as CtaBandContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const CtaBandBlock = withDefaults(ctaBandBlock);
