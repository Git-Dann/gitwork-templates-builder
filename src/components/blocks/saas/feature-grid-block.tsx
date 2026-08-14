import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { BlockIcon } from "@/components/blocks/icon";
import { Badge } from "@/components/ui/badge";
import { withDefaults } from "@/components/blocks/render";
import { defineBlock, iconName, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Feature grid.
 *
 * The first block converted off module constants, and the one the shape was
 * designed against. Everything a client would want to change is in `content`;
 * everything about how it is arranged is a `variant` with a fixed option list.
 *
 * Columns are a maximum. Container queries still collapse the grid in a narrow
 * frame, so `columns: 4` in a phone-width preview is one column, not four
 * squashed ones. That is the property that makes every variant combination safe
 * to hand to someone who is not a designer.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  blurb: z.string().max(240).optional(),
  features: z
    .array(
      z.object({
        icon: iconName,
        title: z.string().min(1).max(60),
        body: z.string().min(1).max(200),
      }),
    )
    .min(2)
    .max(8),
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse.",
    options: [2, 3, 4],
    default: 3,
  },
  density: {
    label: "Density",
    options: ["comfortable", "compact"],
    default: "comfortable",
  },
} as const;

// Static strings: Tailwind scans source and never sees an interpolated class.
const COLUMN_CLASS: Record<number, string> = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-2 @3xl:grid-cols-3",
  4: "@xl:grid-cols-2 @3xl:grid-cols-4",
};

function FeatureGrid({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const compact = variant.density === "compact";

  return (
    <div
      className={cn(
        "@container bg-paper px-5 @xl:px-8",
        compact ? "py-9 @xl:py-12" : "py-12 @xl:py-16",
      )}
    >
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
          {c.eyebrow && <Badge variant="violet">{c.eyebrow}</Badge>}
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

        <ul
          className={cn(
            "grid",
            compact ? "mt-7 gap-4" : "mt-10 gap-5",
            COLUMN_CLASS[variant.columns as number],
          )}
        >
          {c.features.map((feature) => (
            <li
              key={feature.title}
              className={cn(
                "rounded-2xl border-2 border-ink bg-cream",
                compact ? "p-4" : "p-5",
              )}
            >
              <span className="inline-grid size-9 place-items-center rounded-sm border-2 border-ink bg-lime">
                <BlockIcon name={feature.icon} className="size-4 text-ink" />
              </span>
              <h3 className="mt-4 font-display text-lg leading-snug">{feature.title}</h3>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-muted">{feature.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const featureGridBlock = defineBlock({
  id: "saas-features",
  name: "Feature grid",
  summary: "A short intro and a grid of features, each with an icon.",
  kits: ["saas"],
  content,
  variants,
  Component: FeatureGrid,
  defaults: {
    eyebrow: "Platform",
    heading: "Everything the deploy pipeline used to do",
    blurb:
      "Six things you would otherwise wire together yourself, maintained by someone whose job it is.",
    features: [
      {
        icon: "branch",
        title: "Preview per branch",
        body: "Every push gets its own URL with the branch name in it. Share it, get comments, merge.",
      },
      {
        icon: "bolt",
        title: "Edge rendering",
        body: "Pages are served from the nearest region. Cold starts measured in single-digit milliseconds.",
      },
      {
        icon: "lock",
        title: "SSO and audit trails",
        body: "SAML, SCIM provisioning, and an export of who changed what, available on every plan tier.",
      },
      {
        icon: "chart",
        title: "Real-user vitals",
        body: "LCP, INP and CLS from actual visitors, broken down by route and device class.",
      },
      {
        icon: "globe",
        title: "Domains without tickets",
        body: "Add a domain, get the DNS records, and certificates renew themselves quietly.",
      },
      {
        icon: "boxes",
        title: "Block library",
        body: "Typed components that compose. Drop one in and it inherits your tokens.",
      },
    ],
  } satisfies Content,
});

export type { Content as FeatureGridContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const FeatureGridBlock = withDefaults(featureGridBlock);
