"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Portfolio · Filterable project grid.
 *
 * Thumbnails are CSS gradients plus an inline SVG motif rather than photographs:
 * a real portfolio swaps them for next/image, but shipping a demo full of stock
 * photos would be dishonest about what the block contains, and the gradients
 * stay sharp at every container width.
 */
type Discipline = "Brand" | "Web" | "Editorial";

const projects: {
  title: string;
  client: string;
  year: string;
  discipline: Discipline;
  art: string;
  motif: "arcs" | "grid" | "wave";
}[] = [
  {
    title: "A wayfinding system for a converted mill",
    client: "Northbank Studio",
    year: "2026",
    discipline: "Brand",
    art: "linear-gradient(140deg,var(--color-violet),var(--color-sky))",
    motif: "arcs",
  },
  {
    title: "Booking flow rebuilt around one screen",
    client: "Pennine Dental",
    year: "2025",
    discipline: "Web",
    art: "linear-gradient(140deg,var(--color-coral),var(--color-lime))",
    motif: "grid",
  },
  {
    title: "A quarterly journal that reads on a phone",
    client: "Halcyon Labs",
    year: "2025",
    discipline: "Editorial",
    art: "linear-gradient(140deg,var(--color-ink),var(--color-ink-line))",
    motif: "wave",
  },
  {
    title: "Identity for a coffee roaster going wholesale",
    client: "Foundry Coffee",
    year: "2024",
    discipline: "Brand",
    art: "linear-gradient(140deg,var(--color-lime),var(--color-sky))",
    motif: "grid",
  },
  {
    title: "A pricing page that finally converted",
    client: "Tessellate",
    year: "2024",
    discipline: "Web",
    art: "linear-gradient(140deg,var(--color-sky),var(--color-violet))",
    motif: "arcs",
  },
  {
    title: "Annual report as a scrolling essay",
    client: "Brightwater",
    year: "2024",
    discipline: "Editorial",
    art: "linear-gradient(140deg,var(--color-coral-deep),var(--color-violet))",
    motif: "wave",
  },
];

const filters = ["All", "Brand", "Web", "Editorial"] as const;

function Motif({ kind }: { kind: "arcs" | "grid" | "wave" }) {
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

/**
 * Where a card goes when you click it.
 *
 * In a client build each project carries its own case-study URL. Here there is
 * one case study to point at, so the destination is a single prop: the portfolio
 * demo site passes "#top", which is its own case-study header, and anywhere else
 * the card links to that page. It used to be `href="#"` with preventDefault —
 * a link that looked live and went nowhere, which is the one thing these demos
 * are not allowed to do.
 */
const DEFAULT_CASE_STUDY = "/preview/portfolio#top";

export function ProjectGridBlock({
  caseStudyHref = DEFAULT_CASE_STUDY,
}: {
  caseStudyHref?: string;
}) {
  const [active, setActive] = React.useState<(typeof filters)[number]>("All");
  const shown = active === "All" ? projects : projects.filter((p) => p.discipline === active);

  return (
    <div className="@container bg-cream px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-5 @xl:flex-row @xl:items-end @xl:justify-between">
          <div>
            <Badge variant="outline">Selected work</Badge>
            <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
              Eighteen years, six things worth showing
            </h2>
          </div>

          {/* Genuine filtering — the grid below re-renders from state. */}
          <div role="group" aria-label="Filter by discipline" className="flex flex-wrap gap-2">
            {filters.map((filter) => (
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

        <ul className="mt-9 grid gap-5 @xl:grid-cols-2 @3xl:grid-cols-3">
          {shown.map((project) => (
            <li key={project.title}>
              <a
                href={caseStudyHref}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-ink bg-paper transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard"
              >
                <div
                  className="relative aspect-[16/10] overflow-hidden border-b-2 border-ink"
                  style={{ background: project.art }}
                >
                  <Motif kind={project.motif} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">
                    {project.client} · {project.year} · {project.discipline}
                  </p>
                  <h3 className="mt-2.5 flex-1 font-display text-lg leading-snug">
                    {project.title}
                  </h3>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet">
                    Read the case study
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
          Showing {shown.length} of {projects.length} projects
        </p>
      </div>
    </div>
  );
}
