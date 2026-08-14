import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { SpotlightPanels, VISUAL_NAMES } from "@/components/blocks/saas/spotlight-panels";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, iconName, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Feature spotlight, tabbed.
 *
 * The definition and the copy; the tabs and the drawn panels are a client island
 * in spotlight-panels.tsx, which explains why the panels' own figures are not
 * content.
 *
 * `visual` names one of three drawn illustrations rather than carrying it. This is
 * the one block where the split between content and component needed a judgement
 * rather than a rule: the words beside each panel are plainly the client's, and
 * the bar chart beside them is plainly not something anyone will author in a form.
 * Naming it keeps the choice with the client and the drawing with us, which is the
 * same arrangement icons already have.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  /** Names the tab group for screen readers. */
  tabsLabel: z.string().min(1).max(40),
  panels: z
    .array(
      z.object({
        /** On the tab. Short, because three of them share a row. */
        label: z.string().min(1).max(16),
        icon: iconName,
        heading: z.string().min(1).max(90),
        body: z.string().min(1).max(320),
        points: z.array(z.string().min(1).max(60)).min(1).max(5),
        visual: z.enum(VISUAL_NAMES),
      }),
    )
    .min(2)
    .max(4),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["cream", "plain"], default: "cream" },
} as const;

function Spotlight({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        variant.tone === "cream" ? "bg-cream" : "bg-paper",
      )}
    >
      <div className="mx-auto max-w-5xl">
        <SpotlightPanels panels={c.panels} tabsLabel={c.tabsLabel}>
          {/* Passed as children so the heading stays on the server even though it
              shares a row with the tabs, which cannot. */}
          <div className="max-w-xl">
            {c.eyebrow && <Badge variant="lime">{c.eyebrow}</Badge>}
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
        </SpotlightPanels>
      </div>
    </div>
  );
}

export const spotlightBlock = defineBlock({
  id: "saas-spotlight",
  name: "Feature spotlight",
  summary: "Two to four capabilities, one at a time, each with a drawn panel beside it.",
  kits: ["saas"],
  content,
  variants,
  Component: Spotlight,
  defaults: {
    eyebrow: "Platform",
    heading: "Three things you would otherwise build yourself",
    tabsLabel: "Choose a capability",
    panels: [
      {
        label: "Deploys",
        icon: "bolt",
        heading: "Every push gets a URL before anyone asks for one",
        body: "Branches build in parallel and land on their own preview domain. Production is the same pipeline with a different label, so nothing is special-cased on the day it matters.",
        points: [
          "Median build 41 seconds",
          "Instant rollback to any previous deploy",
          "No YAML to maintain",
        ],
        visual: "deploys",
      },
      {
        label: "Vitals",
        icon: "chart",
        heading: "Numbers from real visitors, not a lab run",
        body: "LCP, INP and CLS collected from the people actually using the site, split by route, region and device class — so a regression shows up with a URL attached.",
        points: ["Per-route budgets", "Alerts when p75 slips", "Thirteen months of history"],
        visual: "regions",
      },
      {
        label: "Access",
        icon: "shield",
        heading: "Permissions that survive an audit",
        body: "SAML and SCIM on every tier, scoped deploy tokens for CI, and a written record of who changed what. Removing someone from your directory removes them here.",
        points: ["SSO on all plans", "Scoped machine tokens", "Exportable audit trail"],
        visual: "roster",
      },
    ],
  } satisfies Content,
});

export type { Content as SpotlightContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const SpotlightBlock = withDefaults(spotlightBlock);
