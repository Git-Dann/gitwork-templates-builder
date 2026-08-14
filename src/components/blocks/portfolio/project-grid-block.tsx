import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import {
  ART_NAMES,
  MOTIF_NAMES,
  ProjectCards,
} from "@/components/blocks/portfolio/project-cards";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, hrefSchema, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Portfolio · Filterable project grid.
 *
 * The definition and the copy; the filter and the cards are a client island in
 * project-cards.tsx, which is where the thumbnails and the naming of them are
 * explained.
 *
 * Two things the schema enforces that types alone would not. Every project's
 * discipline has to be one of the declared ones, or it becomes a project no filter
 * can reach — visible under "All" and nowhere else, which looks like a filtering
 * bug rather than a data one. And the count template has to contain both of its
 * placeholders, because a counter that has lost one silently reports the wrong
 * number rather than failing.
 *
 * Each card carries its own destination. It was one prop for the whole block
 * before, on the argument that a demo has a single case study to point at, which
 * was true of the demo and not of any real portfolio.
 */

const content = z
  .object({
    eyebrow: z.string().max(24).optional(),
    heading: z.string().min(1).max(90),
    /** The filter buttons, after the "all" one. Order is preserved. */
    disciplines: z.array(z.string().min(1).max(24)).min(1).max(6),
    /** The unfiltered option. Its own field because it is not a discipline. */
    allLabel: z.string().min(1).max(16),
    /** Names the filter group for screen readers. */
    filterLabel: z.string().min(1).max(40),
    /** On every card. The same phrase six times over if it were per-project. */
    readMore: z.string().min(1).max(40),
    /** Must contain {shown} and {total}. */
    countTemplate: z.string().min(1).max(80),
    projects: z
      .array(
        z.object({
          title: z.string().min(1).max(120),
          client: z.string().min(1).max(60),
          year: z.string().min(1).max(12),
          discipline: z.string().min(1).max(24),
          art: z.enum(ART_NAMES),
          motif: z.enum(MOTIF_NAMES),
          href: hrefSchema,
        }),
      )
      .min(1)
      .max(24),
  })
  .refine(
    (value) => value.projects.every((project) => value.disciplines.includes(project.discipline)),
    { message: "Every project's discipline must be one of the declared disciplines", path: ["projects"] },
  )
  .refine(
    (value) =>
      value.countTemplate.includes("{shown}") && value.countTemplate.includes("{total}"),
    { message: "The count needs both {shown} and {total}", path: ["countTemplate"] },
  );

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
  3: "@xl:grid-cols-2 @3xl:grid-cols-3",
};

function ProjectGrid({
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
        <ProjectCards
          projects={c.projects}
          disciplines={c.disciplines}
          columnClass={COLUMN_CLASS[variant.columns as number]}
          labels={{
            allLabel: c.allLabel,
            filterLabel: c.filterLabel,
            readMore: c.readMore,
            countTemplate: c.countTemplate,
          }}
        >
          {/* Passed as children so the heading stays on the server even though it
              shares a row with the filter, which cannot. */}
          <div>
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
        </ProjectCards>
      </div>
    </div>
  );
}

export const projectGridBlock = defineBlock({
  id: "portfolio-grid",
  name: "Project grid",
  summary: "Selected work, filterable by discipline, each card linking to its case study.",
  kits: ["portfolio"],
  content,
  variants,
  Component: ProjectGrid,
  defaults: {
    eyebrow: "Selected work",
    heading: "Eighteen years, six things worth showing",
    disciplines: ["Brand", "Web", "Editorial"],
    allLabel: "All",
    filterLabel: "Filter by discipline",
    readMore: "Read the case study",
    countTemplate: "Showing {shown} of {total} projects",
    projects: [
      {
        title: "A wayfinding system for a converted mill",
        client: "Northbank Studio",
        year: "2026",
        discipline: "Brand",
        art: "violet-sky",
        motif: "arcs",
        href: "/preview/portfolio#top",
      },
      {
        title: "Booking flow rebuilt around one screen",
        client: "Pennine Dental",
        year: "2025",
        discipline: "Web",
        art: "coral-lime",
        motif: "grid",
        href: "/preview/portfolio#top",
      },
      {
        title: "A quarterly journal that reads on a phone",
        client: "Halcyon Labs",
        year: "2025",
        discipline: "Editorial",
        art: "ink",
        motif: "wave",
        href: "/preview/portfolio#top",
      },
      {
        title: "Identity for a coffee roaster going wholesale",
        client: "Foundry Coffee",
        year: "2024",
        discipline: "Brand",
        art: "lime-sky",
        motif: "grid",
        href: "/preview/portfolio#top",
      },
      {
        title: "A pricing page that finally converted",
        client: "Tessellate",
        year: "2024",
        discipline: "Web",
        art: "sky-violet",
        motif: "arcs",
        href: "/preview/portfolio#top",
      },
      {
        title: "Annual report as a scrolling essay",
        client: "Brightwater",
        year: "2024",
        discipline: "Editorial",
        art: "coral-violet",
        motif: "wave",
        href: "/preview/portfolio#top",
      },
    ],
  } satisfies Content,
});

export type { Content as ProjectGridContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const ProjectGridBlock = withDefaults(projectGridBlock);
