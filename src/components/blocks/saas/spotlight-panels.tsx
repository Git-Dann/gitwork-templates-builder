"use client";

import * as React from "react";

import { BlockIcon } from "@/components/blocks/icon";
import type { IconName } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * The interactive half of the feature spotlight.
 *
 * Split from the definition because a block definition has to stay
 * server-importable — see faq-accordion.tsx for the failure that rule comes
 * from.
 *
 * The tabs are buttons with aria-pressed rather than a div-and-onClick pattern, so
 * they are reachable by Tab and announce their state. A single panel below them is
 * swapped rather than three panels hidden — there is one region, and its contents
 * change.
 *
 * The three panels are drawn with divs and inline SVG rather than being
 * screenshots: they cost no image request, stay crisp at any width, and cannot go
 * stale when the product UI changes.
 *
 * Their figures stay here, in the component, and are not content. They are an
 * illustration of a product interface, not the client's copy — nobody is going to
 * author a bar chart in a CMS field, and a `visual` name is the same closed-set
 * arrangement as an icon. The copy beside each panel *is* content, which is the
 * half a client would actually want to change.
 */

export const VISUAL_NAMES = ["deploys", "regions", "roster"] as const;
export type VisualName = (typeof VISUAL_NAMES)[number];

export type SpotlightPanel = {
  label: string;
  icon: IconName;
  heading: string;
  body: string;
  points: readonly string[];
  visual: VisualName;
};

const bars = [42, 58, 51, 74, 66, 88, 79, 96];

const regions = [
  { name: "London", ms: 38, width: "34%" },
  { name: "Frankfurt", ms: 46, width: "42%" },
  { name: "New York", ms: 61, width: "56%" },
  { name: "Singapore", ms: 88, width: "82%" },
];

const roster = [
  { name: "erin@tessellate.io", role: "Admin", tone: "bg-lime text-ink" },
  { name: "sam@halcyon.dev", role: "Deploy", tone: "bg-sky text-ink" },
  { name: "priya@rivet.co", role: "Read only", tone: "bg-cream/15 text-cream" },
  { name: "ci-bot", role: "Token", tone: "bg-cream/15 text-cream" },
];

function DeploysVisual() {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="opsz-md font-display text-3xl font-bold">96</p>
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/55">
          deploys today
        </span>
      </div>
      <div
        className="mt-5 flex h-28 items-end gap-1.5"
        role="img"
        aria-label="Bar chart of deploys per day rising from 42 to 96 across eight days."
      >
        {bars.map((height, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-md"
            style={{
              height: `${height}%`,
              background:
                i === bars.length - 1
                  ? "var(--color-lime)"
                  : "color-mix(in oklab, var(--color-cream) 20%, transparent)",
            }}
          />
        ))}
      </div>
      <ul className="mt-5 space-y-2 border-t border-ink-line pt-4">
        {["main → production · 41s", "feat/pricing → preview · 38s", "fix/nav → preview · 44s"].map(
          (line) => (
            <li
              key={line}
              className="flex items-center gap-2 font-mono text-[0.68rem] text-cream/60"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
              {line}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

function RegionsVisual() {
  return (
    <div>
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/55">
        p75 response, by region
      </p>
      <ul className="mt-5 space-y-4">
        {regions.map((region) => (
          <li key={region.name}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">{region.name}</span>
              <span className="font-mono text-[0.7rem] text-cream/60">{region.ms}ms</span>
            </div>
            <div className="mt-2 h-2 rounded-sm bg-cream/12">
              <div
                className="h-full rounded-sm bg-sky"
                style={{ width: region.width }}
                aria-hidden="true"
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 border-t border-ink-line pt-4 font-mono text-[0.68rem] text-cream/60">
        Sampled from real visitors, not a lab run.
      </p>
    </div>
  );
}

function RosterVisual() {
  return (
    <div>
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/55">
        Who can touch production
      </p>
      <ul className="mt-4 divide-y divide-ink-line">
        {roster.map((row) => (
          <li key={row.name} className="flex items-center justify-between gap-3 py-3">
            <span className="truncate font-mono text-[0.72rem] text-cream/75">{row.name}</span>
            <span
              className={cn(
                "shrink-0 rounded-xs px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em]",
                row.tone,
              )}
            >
              {row.role}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t border-ink-line pt-4 font-mono text-[0.68rem] text-cream/60">
        Every change is written to an audit log you can export.
      </p>
    </div>
  );
}

const VISUALS: Record<VisualName, () => React.ReactNode> = {
  deploys: DeploysVisual,
  regions: RegionsVisual,
  roster: RosterVisual,
};

export function SpotlightPanels({
  panels,
  tabsLabel,
  children,
}: {
  panels: readonly SpotlightPanel[];
  tabsLabel: string;
  children: React.ReactNode;
}) {
  const [active, setActive] = React.useState(0);
  const panel = panels[active] ?? panels[0];
  const Visual = VISUALS[panel.visual];

  return (
    <>
      <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
        {children}

        <div
          role="group"
          aria-label={tabsLabel}
          className="inline-flex w-fit shrink-0 items-center gap-1 rounded-sm border-2 border-ink bg-paper p-1"
        >
          {panels.map((item, index) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={index === active}
              className={cn(
                "inline-flex items-center gap-2 rounded-xs px-3 py-1.5 text-sm font-semibold transition-colors",
                index === active ? "bg-ink text-cream" : "text-muted hover:text-ink",
              )}
            >
              <BlockIcon name={item.icon} className="size-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-9 grid items-start gap-8 @3xl:grid-cols-[0.95fr_1.05fr]">
        <div>
          <h3 className="font-display text-2xl leading-snug @xl:text-3xl">{panel.heading}</h3>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{panel.body}</p>
          <ul className="mt-6 space-y-3">
            {panel.points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm">
                <span
                  className="mt-1.5 size-2 shrink-0 rounded-xs border-2 border-ink bg-lime"
                  aria-hidden="true"
                />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* One live region, redrawn — not three panels with two hidden. */}
        <div
          className="on-ink grain rounded-3xl border-2 border-ink bg-ink p-6 text-cream"
          aria-live="polite"
        >
          <Visual />
        </div>
      </div>
    </>
  );
}
