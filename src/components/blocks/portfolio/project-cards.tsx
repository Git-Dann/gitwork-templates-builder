"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The interactive half of the project grid.
 *
 * Split from the definition because a block definition has to stay
 * server-importable — see faq-accordion.tsx for the failure that rule comes
 * from.
 *
 * Thumbnails are CSS gradients plus an inline SVG motif rather than photographs:
 * a real portfolio swaps them for next/image, but shipping a demo full of stock
 * photos would be dishonest about what the block contains, and the gradients stay
 * sharp at every container width.
 *
 * Both the gradient and the motif are named, and the names resolve to the real
 * values here. A gradient string in content is a style API handed to a client by
 * accident, which is the same mistake as a class string and slightly worse: it
 * reaches `style` rather than `class`, so no build step ever sees it.
 */

export const ART_NAMES = [
  "violet-sky",
  "coral-lime",
  "ink",
  "lime-sky",
  "sky-violet",
  "coral-violet",
] as const;

export const MOTIF_NAMES = ["arcs", "grid", "wave"] as const;

export type ArtName = (typeof ART_NAMES)[number];
export type MotifName = (typeof MOTIF_NAMES)[number];

const ART: Record<ArtName, string> = {
  "violet-sky": "linear-gradient(140deg,var(--color-violet),var(--color-sky))",
  "coral-lime": "linear-gradient(140deg,var(--color-coral),var(--color-lime))",
  ink: "linear-gradient(140deg,var(--color-ink),var(--color-ink-line))",
  "lime-sky": "linear-gradient(140deg,var(--color-lime),var(--color-sky))",
  "sky-violet": "linear-gradient(140deg,var(--color-sky),var(--color-violet))",
  "coral-violet": "linear-gradient(140deg,var(--color-coral-deep),var(--color-violet))",
};

export type Project = {
  title: string;
  client: string;
  year: string;
  discipline: string;
  art: ArtName;
  motif: MotifName;
  href: string;
};

export type GridLabels = {
  allLabel: string;
  filterLabel: string;
  readMore: string;
  /** Carries {shown} and {total}. */
  countTemplate: string;
};

function Motif({ kind }: { kind: MotifName }) {
  const common = {
    fill: "none",
    stroke: "color-mix(in oklab, var(--color-cream) 55%, transparent)",
    strokeWidth: 2,
  } as const;

  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 size-full" aria-hidden="true">
      {kind === "arcs" && (
        <>
          <circle cx="120" cy="78" r="26" {...common} />
          <circle cx="120" cy="78" r="44" {...common} />
          <circle cx="120" cy="78" r="62" {...common} />
        </>
      )}
      {kind === "grid" && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <line key={`v${i}`} x1={34 + i * 32} y1="14" x2={34 + i * 32} y2="86" {...common} />
          ))}
          {[0, 1, 2].map((i) => (
            <line key={`h${i}`} x1="26" y1={26 + i * 24} x2="146" y2={26 + i * 24} {...common} />
          ))}
        </>
      )}
      {kind === "wave" && (
        <>
          <path d="M-4 70 Q40 34 80 62 T164 46" {...common} />
          <path d="M-4 84 Q40 48 80 76 T164 60" {...common} />
        </>
      )}
    </svg>
  );
}

export function ProjectCards({
  projects,
  disciplines,
  labels,
  columnClass,
  children,
}: {
  projects: readonly Project[];
  disciplines: readonly string[];
  labels: GridLabels;
  columnClass: string;
  children: React.ReactNode;
}) {
  const [active, setActive] = React.useState(labels.allLabel);
  const shown =
    active === labels.allLabel
      ? projects
      : projects.filter((project) => project.discipline === active);

  const count = labels.countTemplate
    .replace("{shown}", String(shown.length))
    .replace("{total}", String(projects.length));

  return (
    <>
      <div className="flex flex-col gap-5 @xl:flex-row @xl:items-end @xl:justify-between">
        {children}

        {/* Genuine filtering — the grid below re-renders from state. */}
        <div role="group" aria-label={labels.filterLabel} className="flex flex-wrap gap-2">
          {[labels.allLabel, ...disciplines].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActive(filter)}
              aria-pressed={active === filter}
              className={cn(
                "rounded-xs border-2 px-3.5 py-1.5 text-sm font-semibold transition-colors",
                active === filter
                  ? "border-ink bg-ink text-cream"
                  : "border-ink/20 text-muted hover:border-ink hover:text-ink",
              )}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <ul className={cn("mt-9 grid gap-5", columnClass)}>
        {shown.map((project) => (
          <li key={project.title}>
            <a
              href={project.href}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-ink bg-paper transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard"
            >
              <div
                className="relative aspect-[16/10] overflow-hidden border-b-2 border-ink"
                style={{ background: ART[project.art] }}
              >
                <Motif kind={project.motif} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">
                  {project.client} · {project.year} · {project.discipline}
                </p>
                <h3 className="mt-2.5 flex-1 font-display text-lg leading-snug">{project.title}</h3>
                <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet">
                  {labels.readMore}
                  <ArrowUpRight
                    className="size-4 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>

      <p
        aria-live="polite"
        className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted"
      >
        {count}
      </p>
    </>
  );
}
