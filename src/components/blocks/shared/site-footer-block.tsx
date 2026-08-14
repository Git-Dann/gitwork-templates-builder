import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { defineBlock, linkSchema, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Shared · Site footer.
 *
 * The block that made the case for variants rather than copies. "A footer with
 * one, two, three or four columns" is four files if you build it the obvious
 * way and one file with a `columns` axis if you do not — and the second version
 * is the one where fixing the focus ring fixes it everywhere.
 *
 * `columns` is a maximum, not a promise. The grid is driven by container
 * queries, so four columns means four *where there is room* and one on a phone.
 * That is what stops any combination of variant and viewport producing a broken
 * block, which is the constraint that lets a client be handed the keys at all.
 */

const columnSchema = z.object({
  heading: z.string().min(1).max(30),
  links: z.array(linkSchema).min(1).max(8),
});

const content = z.object({
  /** Usually the client's name. Set as display type, so keep it short. */
  name: z.string().min(1).max(40),
  blurb: z.string().max(200).optional(),
  columns: z.array(columnSchema).min(1).max(4),
  legal: z.string().max(120).optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse to one.",
    options: [1, 2, 3, 4],
    default: 3,
  },
  tone: {
    label: "Tone",
    options: ["ink", "paper"],
    default: "ink",
  },
} as const;

/**
 * Static class strings, not interpolation.
 *
 * `@xl:grid-cols-${n}` would compile to nothing: Tailwind scans source text and
 * never sees the assembled string. This lookup is the boring version that
 * actually ships CSS, and the reason it is a lookup and not a template.
 */
const COLUMN_CLASS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 @lg:grid-cols-2",
  3: "grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3",
  4: "grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-4",
};

function SiteFooter({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const onInk = variant.tone === "ink";

  return (
    <footer
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        onInk ? "on-ink bg-ink text-cream" : "bg-cream-deep text-ink",
      )}
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-8 @3xl:flex-row @3xl:items-start @3xl:justify-between">
          <div className="max-w-sm">
            <BlockHeading
              level={headingLevel}
              className="font-display text-2xl leading-tight @xl:text-3xl"
            >
              {c.name}
            </BlockHeading>
            {c.blurb && (
              <p
                className={cn(
                  "mt-3 text-[0.95rem] leading-relaxed",
                  onInk ? "text-cream/70" : "text-muted",
                )}
              >
                {c.blurb}
              </p>
            )}
          </div>

          <nav
            aria-label={`${c.name} footer`}
            className={cn("grid flex-1 gap-8 @3xl:max-w-2xl", COLUMN_CLASS[variant.columns as number])}
          >
            {c.columns.map((column) => (
              <div key={column.heading}>
                <p
                  className={cn(
                    "font-mono text-[0.62rem] uppercase tracking-[0.14em]",
                    onInk ? "text-cream/55" : "text-muted",
                  )}
                >
                  {column.heading}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {column.links.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <a
                        href={link.href}
                        className={cn(
                          "rounded-xs text-[0.92rem] transition-colors",
                          onInk ? "text-cream/80 hover:text-lime" : "text-ink hover:text-violet",
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {c.legal && (
          <p
            className={cn(
              "mt-10 border-t pt-6 text-[0.8rem]",
              onInk ? "border-ink-line text-cream/55" : "border-ink/12 text-muted",
            )}
          >
            {c.legal}
          </p>
        )}
      </div>
    </footer>
  );
}

export const siteFooterBlock = defineBlock({
  id: "shared-footer",
  name: "Site footer",
  summary: "Name, a short line, and up to four columns of links.",
  kits: ["saas", "portfolio", "marketing"],
  content,
  variants,
  Component: SiteFooter,
  defaults: {
    name: "Northwind",
    blurb: "Ship to production without the pipeline being your problem.",
    columns: [
      {
        heading: "Product",
        links: [
          { label: "Features", href: "#features" },
          { label: "Pricing", href: "#pricing" },
          { label: "Changelog", href: "#top" },
        ],
      },
      {
        heading: "Company",
        links: [
          { label: "About", href: "#top" },
          { label: "Careers", href: "#top" },
        ],
      },
      {
        heading: "Legal",
        links: [
          { label: "Privacy", href: "#top" },
          { label: "Terms", href: "#top" },
        ],
      },
    ],
    legal: "© Northwind Ltd. An invented company, used to demonstrate the block.",
  } satisfies Content,
});

export type { Content as SiteFooterContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const SiteFooterBlock = withDefaults(siteFooterBlock);
