import { ArrowRight, Play } from "lucide-react";
import { z } from "zod";

import { CtaButton } from "@/components/blocks/cta-button";
import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { ctaSchema, defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Hero with a metric row.
 *
 * The mini dashboard on the right is drawn with divs and a small inline SVG
 * rather than a screenshot: it stays crisp at any size, costs no image request,
 * and never goes stale when the product UI changes. Its own figures are not
 * content, for the reason the spotlight's are not — see spotlight-panels.tsx.
 * The metric row under the copy *is* content, because those three numbers are the
 * client's claims about their own product.
 *
 * Both CTAs are `ctaSchema`, which is how the second one keeps working. There is
 * no tour to play on a demo and there may be none on a real build either, so it
 * carries an explanation instead of a destination and says so when pressed.
 */

const content = z.object({
  eyebrow: z.string().max(32).optional(),
  heading: z.string().min(1).max(120),
  blurb: z.string().max(280).optional(),
  primary: ctaSchema,
  secondary: ctaSchema.optional(),
  metrics: z
    .array(
      z.object({
        value: z.string().min(1).max(10),
        label: z.string().min(1).max(30),
      }),
    )
    .min(2)
    .max(3)
    .optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  panel: {
    label: "Dashboard panel",
    hint: "The drawn chart beside the copy.",
    options: ["shown", "hidden"],
    default: "shown",
  },
} as const;

// Illustration, not content: a client does not author a bar chart in a form.
const bars = [38, 52, 44, 68, 61, 82, 74, 96];

function SaasHero({ content: c, variant, headingLevel = 1 }: BlockProps<Content, typeof variants>) {
  const withPanel = variant.panel === "shown";

  return (
    <div className="@container grain bg-ink px-5 py-12 text-cream @xl:px-8 @xl:py-16">
      <div
        className={cn(
          "mx-auto grid max-w-5xl items-center gap-10",
          withPanel && "@3xl:grid-cols-[1.1fr_0.9fr]",
        )}
      >
        <div>
          {c.eyebrow && <Badge variant="lime">{c.eyebrow}</Badge>}
          <BlockHeading
            level={headingLevel}
            className={cn(
              "font-display text-[2.1rem] font-bold leading-[1.05] @xl:text-5xl",
              c.eyebrow && "mt-5",
            )}
          >
            {c.heading}
          </BlockHeading>
          {c.blurb && (
            <p className="mt-5 max-w-lg text-base leading-relaxed text-cream/70 @xl:text-lg">
              {c.blurb}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 @sm:flex-row @sm:items-center">
            <CtaButton cta={c.primary} variant="lime" icon={<ArrowRight aria-hidden="true" />} />
            {c.secondary && (
              <CtaButton
                cta={c.secondary}
                variant="outlineLight"
                icon={<Play aria-hidden="true" />}
              />
            )}
          </div>

          {c.metrics && c.metrics.length > 0 && (
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-ink-line pt-6">
              {c.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt className="sr-only">{metric.label}</dt>
                  <dd>
                    <span className="opsz-md block font-display text-2xl font-bold @xl:text-3xl">
                      {metric.value}
                    </span>
                    <span className="mt-1 block font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cream/50">
                      {metric.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {withPanel && (
          <div className="rounded-3xl border-2 border-ink-line bg-ink-soft p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-cream/50">
                Deploys · last 8 days
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-xs bg-lime/15 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-lime">
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                live
              </span>
            </div>

            {/* Bars are a real chart of the numbers above them, labelled for
                screen readers rather than left as decoration. */}
            <div
              className="mt-6 flex h-32 items-end gap-2"
              role="img"
              aria-label="Bar chart showing deploys rising from 38 to 96 over the last eight days."
            >
              {bars.map((height, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md"
                  style={{
                    height: `${height}%`,
                    // Tokens, not hexes: a hardcoded colour here is a bar that
                    // stays chartreuse when the whole design system changes under it.
                    background:
                      i === bars.length - 1
                        ? "var(--color-lime)"
                        : "color-mix(in oklab, var(--color-cream) 22%, transparent)",
                  }}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-ink-line pt-5">
              <div>
                <p className="font-display text-xl font-bold">96</p>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cream/50">
                  deploys today
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-lime">+31%</p>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cream/50">
                  vs last week
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const saasHeroBlock = defineBlock({
  id: "saas-hero",
  name: "Metric hero",
  summary: "Headline, two calls to action, and the numbers a product leads with.",
  kits: ["saas"],
  content,
  variants,
  Component: SaasHero,
  defaults: {
    eyebrow: "Now in public beta",
    heading: "Ship your product site before the standup ends.",
    blurb:
      "Connect the repo, pick a layout, and Northwind builds and hosts the whole thing. No pipeline to maintain, no infra to name.",
    primary: { label: "Start building", href: "#pricing" },
    secondary: {
      label: "Watch the 2-min tour",
      wouldDo:
        "Opens the product tour — a real recording on a real build. Nothing has been filmed for an invented company, so there is no video to play here.",
    },
    metrics: [
      { value: "2.4k", label: "sites deployed" },
      { value: "180ms", label: "median TTFB" },
      { value: "99.98%", label: "uptime" },
    ],
  } satisfies Content,
});

export type { Content as SaasHeroContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const SaasHeroBlock = withDefaults(saasHeroBlock);
