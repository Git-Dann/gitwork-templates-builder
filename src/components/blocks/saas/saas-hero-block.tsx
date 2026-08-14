import { ArrowRight, Play } from "lucide-react";

import { DemoActionButton } from "@/components/blocks/demo-action-button";
import { BlockHeading, type HeadingLevel } from "@/components/blocks/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * SaaS · Hero with a metric row.
 *
 * The mini dashboard on the right is drawn with divs and a small inline SVG
 * rather than a screenshot: it stays crisp at any size, costs no image request,
 * and never goes stale when the product UI changes.
 */
const metrics = [
  { value: "2.4k", label: "sites deployed" },
  { value: "180ms", label: "median TTFB" },
  { value: "99.98%", label: "uptime" },
];

const bars = [38, 52, 44, 68, 61, 82, 74, 96];

/**
 * `primaryHref` exists so the first CTA can point at the next step when the host
 * page has one — the SaaS demo site passes "#pricing". Without it the button is a
 * plain button: there is no signup behind this demo, and a button that visibly
 * does nothing is more honest than a link that appears to go somewhere.
 */
export function SaasHeroBlock({
  headingLevel = 1,
  primaryHref,
}: {
  headingLevel?: HeadingLevel;
  primaryHref?: string;
}) {
  return (
    <div className="@container grain bg-ink px-5 py-12 text-cream @xl:px-8 @xl:py-16">
      <div className="mx-auto grid max-w-5xl items-center gap-10 @3xl:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Badge variant="lime">Now in public beta</Badge>
          <BlockHeading
            level={headingLevel}
            className="mt-5 font-display text-[2.1rem] font-bold leading-[1.05] @xl:text-5xl"
          >
            Ship your product site before the standup ends.
          </BlockHeading>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-cream/70 @xl:text-lg">
            Connect the repo, pick a layout, and Northwind builds and hosts the whole thing. No
            pipeline to maintain, no infra to name.
          </p>

          <div className="mt-8 flex flex-col gap-3 @sm:flex-row @sm:items-center">
            {primaryHref ? (
              <Button asChild variant="lime" size="lg">
                <a href={primaryHref}>
                  Start building
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
            ) : (
              <DemoActionButton
                variant="lime"
                size="lg"
                wouldDo="Sign-up, on the client’s own auth. Shown on its own the block has no page to send you to; on the assembled site this scrolls to the pricing table."
                icon={<ArrowRight aria-hidden="true" />}
              >
                Start building
              </DemoActionButton>
            )}
            {/* There is no tour to play, so the button says that when pressed
                rather than sitting inert — the same answer Add to Figma gives. */}
            <DemoActionButton
              variant="outlineLight"
              size="lg"
              wouldDo="Opens the product tour — a real recording on a real build. Nothing has been filmed for an invented company, so there is no video to play here."
              icon={<Play aria-hidden="true" />}
            >
              Watch the 2-min tour
            </DemoActionButton>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-ink-line pt-6">
            {metrics.map((metric) => (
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
        </div>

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
      </div>
    </div>
  );
}
