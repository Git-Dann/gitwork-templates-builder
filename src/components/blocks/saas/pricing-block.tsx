import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { PricingTiers } from "@/components/blocks/saas/pricing-tiers";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, linkSchema, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Pricing table with a billing-period switch.
 *
 * The definition and the intro copy; the switch and the tiers are a client island
 * in pricing-tiers.tsx, which is where the reasoning about the split lives.
 *
 * Prices are numbers and the annual total is computed, not stored. A stored total
 * is a second source of truth for a figure a client will change and forget to
 * recalculate, and the version that disagrees with the monthly price is the one
 * they will not notice.
 *
 * Each tier's CTA is a link the client owns, not a button. The old block rendered
 * `type="button"` with no handler, so pressing it did nothing at all — which reads
 * as broken rather than as unfinished. On this kit's own page the defaults point at
 * the closing CTA band, which is a section that genuinely exists.
 */

const tierSchema = z.object({
  name: z.string().min(1).max(30),
  /** Per month, in whole units of `currency`. */
  monthly: z.number().int().min(0).max(99999),
  /** Per month when billed annually. The yearly figure is this times twelve. */
  annual: z.number().int().min(0).max(99999),
  blurb: z.string().min(1).max(120),
  features: z.array(z.string().min(1).max(60)).min(1).max(10),
  cta: linkSchema,
  /** The recommended plan. Takes the accent fill. */
  highlight: z.boolean().default(false),
  /** Short label on the highlighted tier, like "Popular". */
  badge: z.string().max(16).optional(),
});

const base = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  blurb: z.string().max(240).optional(),
  billing: z.object({
    /** Names the switch for screen readers. */
    label: z.string().min(1).max(40),
    monthly: z.string().min(1).max(24),
    annual: z.string().min(1).max(24),
    /** Shown on the annual option, like "−20%". */
    saveNote: z.string().max(12).optional(),
    currency: z.string().min(1).max(3),
    /** After the price, like "/ month". */
    perMonth: z.string().min(1).max(16),
    billedMonthly: z.string().min(1).max(40),
    /** Must contain {total}, which becomes the currency and the yearly figure. */
    billedAnnually: z.string().min(1).max(40),
  }),
  tiers: z.array(tierSchema).min(2).max(4),
});

/**
 * The yearly line is a template rather than a prefix and a suffix, so the sentence
 * stays one editable string in whatever order a language needs it. Checked here
 * because a template that has lost its placeholder does not fail — it quietly
 * prints a billing line with no amount in it.
 */
const content = base.refine((value) => value.billing.billedAnnually.includes("{total}"), {
  message: "The yearly billing line needs {total}",
  path: ["billing", "billedAnnually"],
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse.",
    options: [2, 3],
    default: 3,
  },
  tone: { label: "Tone", options: ["cream", "plain"], default: "cream" },
} as const;

// Static strings: Tailwind scans source and never sees an interpolated class.
const COLUMN_CLASS: Record<number, string> = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-3",
};

function Pricing({ content: c, variant, headingLevel = 2 }: BlockProps<Content, typeof variants>) {
  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        variant.tone === "cream" ? "bg-cream" : "bg-paper",
      )}
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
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
            <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">
              {c.blurb}
            </p>
          )}
        </div>

        <PricingTiers
          tiers={c.tiers}
          columnClass={COLUMN_CLASS[variant.columns as number]}
          labels={{
            switchLabel: c.billing.label,
            monthly: c.billing.monthly,
            annual: c.billing.annual,
            saveNote: c.billing.saveNote,
            currency: c.billing.currency,
            perMonth: c.billing.perMonth,
            billedMonthly: c.billing.billedMonthly,
            billedAnnually: c.billing.billedAnnually,
          }}
        />
      </div>
    </div>
  );
}

export const pricingBlock = defineBlock({
  id: "saas-pricing",
  name: "Pricing table",
  summary: "Tiers with a monthly and annual price, and one plan recommended.",
  kits: ["saas"],
  content,
  variants,
  Component: Pricing,
  defaults: {
    eyebrow: "Pricing",
    heading: "Simple plans, no surprises",
    blurb:
      "Every plan includes the full component library. You pay for projects and support, not for features.",
    billing: {
      label: "Billing period",
      monthly: "Monthly",
      annual: "Annual",
      saveNote: "−20%",
      currency: "£",
      perMonth: "/ month",
      billedMonthly: "billed monthly",
      billedAnnually: "billed {total} yearly",
    },
    tiers: [
      {
        name: "Starter",
        monthly: 19,
        annual: 15,
        blurb: "For a single site and one editor.",
        features: ["1 project", "Preview deploys", "Community support", "Core block library"],
        cta: { label: "Start a trial", href: "#start" },
        highlight: false,
      },
      {
        name: "Studio",
        monthly: 49,
        annual: 39,
        blurb: "For agencies running several clients at once.",
        features: [
          "10 projects",
          "Custom design tokens",
          "Priority support",
          "Full block library",
          "Client review links",
        ],
        cta: { label: "Start a trial", href: "#start" },
        highlight: true,
        badge: "Popular",
      },
      {
        name: "Enterprise",
        monthly: 129,
        annual: 105,
        blurb: "For teams with procurement and an SLA.",
        features: [
          "Unlimited projects",
          "SSO & audit log",
          "Dedicated engineer",
          "99.9% uptime SLA",
        ],
        cta: { label: "Talk to sales", href: "#start" },
        highlight: false,
      },
    ],
  } satisfies Content,
});

export type { Content as PricingContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const PricingBlock = withDefaults(pricingBlock);
