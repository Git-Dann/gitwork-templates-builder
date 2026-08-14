import { Check, Minus } from "lucide-react";
import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * SaaS · Plan comparison table.
 *
 * Included because tables are where responsive layouts usually break. The table
 * keeps its shape and scrolls inside its own container at narrow widths — the
 * page itself never scrolls sideways — and the first column stays sticky so the
 * row you are reading keeps its label.
 *
 * The schema refuses a row whose values do not line up with the columns. A table
 * is the one block where content of the right *type* can still be wrong: drop a
 * plan and every row silently shifts one cell left, which reads as a real answer
 * rather than as a fault. Length is the only thing that catches it.
 */

/** A cell: true for included, false for not, or a value like "10" or "99.9%". */
const cellSchema = z.union([z.boolean(), z.string().min(1).max(24)]);

const content = z
  .object({
    eyebrow: z.string().max(24).optional(),
    heading: z.string().min(1).max(90),
    /** Heads the sticky first column. */
    featureLabel: z.string().min(1).max(24),
    columns: z.array(z.string().min(1).max(24)).min(2).max(5),
    rows: z
      .array(
        z.object({
          label: z.string().min(1).max(60),
          values: z.array(cellSchema).min(2).max(5),
        }),
      )
      .min(2)
      .max(20),
    /** Announced to screen readers in place of the tick and the dash. */
    includedLabel: z.string().min(1).max(24),
    excludedLabel: z.string().min(1).max(24),
    /** Names the scrollable region, and the table for screen readers. */
    scrollLabel: z.string().min(1).max(60),
    caption: z.string().min(1).max(160),
  })
  .refine((value) => value.rows.every((row) => row.values.length === value.columns.length), {
    message: "Every row needs exactly one value per column",
    path: ["rows"],
  });

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["warm", "plain"], default: "warm" },
  zebra: {
    label: "Row banding",
    options: ["on", "off"],
    default: "on",
  },
} as const;

function Cell({
  value,
  includedLabel,
  excludedLabel,
}: {
  value: boolean | string;
  includedLabel: string;
  excludedLabel: string;
}) {
  if (value === true)
    return (
      <>
        <Check className="mx-auto size-4" aria-hidden="true" />
        <span className="sr-only">{includedLabel}</span>
      </>
    );
  if (value === false)
    return (
      <>
        <Minus className="mx-auto size-4 text-ink/25" aria-hidden="true" />
        <span className="sr-only">{excludedLabel}</span>
      </>
    );
  return <span className="text-sm">{value}</span>;
}

function Comparison({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const banded = variant.zebra === "on";

  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        variant.tone === "warm" ? "bg-cream-deep" : "bg-paper",
      )}
    >
      <div className="mx-auto max-w-4xl">
        <div className="max-w-lg">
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

        {/* A scrollable region has to be reachable by keyboard, or someone
            without a mouse simply cannot see the columns that are off-screen.
            tabIndex makes it focusable and scrollable with the arrow keys; the
            role and label mean the focus stop announces what it is. */}
        {/*
          contain:paint is not decoration. Without it the table's 34rem min-width
          leaks into the *document's* scroll extent even though this wrapper clips
          it — and a mobile browser answers that by widening its layout viewport to
          fit, so a 375px phone renders a 486px page and every word on it comes out
          at 77% of the size it was designed at. Nothing looks broken; it just
          looks small, which is why it survived this long. Paint containment stops
          the contribution escaping. overflow-x:auto alone does not, and neither
          does an overflow-hidden ancestor — the demo gallery's device frame has
          one and /demo was widening to 522px.

          e2e/tests/layout.spec.ts asserts the layout viewport never widens.
        */}
        <div
          role="region"
          aria-label={c.scrollLabel}
          tabIndex={0}
          className="mt-8 overflow-x-auto rounded-3xl border-2 border-ink bg-paper [contain:paint]"
        >
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">{c.caption}</caption>
            <thead>
              <tr className="border-b-2 border-ink">
                <th
                  scope="col"
                  className="sticky left-0 bg-paper px-5 py-4 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted"
                >
                  {c.featureLabel}
                </th>
                {c.columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-4 py-4 text-center font-display text-base"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.rows.map((row, i) => {
                const shaded = banded && i % 2 === 1;
                return (
                  <tr key={row.label} className={cn(shaded && "bg-cream/60")}>
                    <th
                      scope="row"
                      className={cn(
                        "sticky left-0 px-5 py-3.5 text-sm font-semibold",
                        shaded ? "bg-cream" : "bg-paper",
                      )}
                    >
                      {row.label}
                    </th>
                    {row.values.map((value, j) => (
                      <td key={j} className="px-4 py-3.5 text-center">
                        <Cell
                          value={value}
                          includedLabel={c.includedLabel}
                          excludedLabel={c.excludedLabel}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const comparisonBlock = defineBlock({
  id: "saas-comparison",
  name: "Comparison table",
  summary: "Plan-by-plan features, scrolling inside its own frame rather than the page.",
  kits: ["saas"],
  content,
  variants,
  Component: Comparison,
  defaults: {
    eyebrow: "Compare",
    heading: "What you get on each plan",
    featureLabel: "Feature",
    columns: ["Starter", "Studio", "Enterprise"],
    rows: [
      { label: "Projects", values: ["1", "10", "Unlimited"] },
      { label: "Team seats", values: ["1", "8", "Unlimited"] },
      { label: "Preview deploys", values: [true, true, true] },
      { label: "Custom design tokens", values: [false, true, true] },
      { label: "Client review links", values: [false, true, true] },
      { label: "SSO and SCIM", values: [false, false, true] },
      { label: "Uptime SLA", values: [false, false, "99.9%"] },
      { label: "Support", values: ["Community", "Priority", "Dedicated engineer"] },
    ],
    includedLabel: "Included",
    excludedLabel: "Not included",
    scrollLabel: "Plan comparison, scrollable",
    caption: "Feature comparison across the Starter, Studio and Enterprise plans",
  } satisfies Content,
});

export type { Content as ComparisonContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const ComparisonBlock = withDefaults(comparisonBlock);
