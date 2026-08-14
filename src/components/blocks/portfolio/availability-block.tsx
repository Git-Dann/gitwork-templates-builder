import { Mail } from "lucide-react";
import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Button } from "@/components/ui/button";
import { defineBlock, linkSchema, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Portfolio · About and availability strip.
 *
 * The availability status is the one thing on a freelance site that has to be
 * current, so it is the first field in the schema rather than a string buried in
 * the prose. An editor showing it first is an editor that gets it changed.
 *
 * The contact CTA is an email address rather than a link, because `linkSchema`
 * deliberately refuses anything that is not a path, a fragment or http(s) — and
 * widening it to admit `mailto:` would admit a good deal else besides. The block
 * builds the `mailto:` itself, so the only thing stored is an address.
 *
 * `deck` is optional and absent from the defaults on purpose. The button here
 * used to say "Download the deck" and do nothing when pressed, which reads as
 * broken rather than as unfinished. Now it appears only when there is a file for
 * it to reach.
 */

const content = z.object({
  status: z.object({
    open: z.boolean(),
    /** When work starts, if it is not now. "March", "the spring", "Q3". */
    from: z.string().max(24).optional(),
  }),
  heading: z.string().min(1).max(120),
  blurb: z.string().min(1).max(420),
  contact: z.object({
    label: z.string().min(1).max(40),
    email: z.email().max(120),
  }),
  /** A real file, or nothing. Never a button that goes nowhere. */
  deck: linkSchema.optional(),
  servicesHeading: z.string().min(1).max(40),
  services: z.array(z.string().min(1).max(40)).min(2).max(10),
});

type Content = z.infer<typeof content>;

const variants = {
  layout: {
    label: "Layout",
    hint: "Side by side where there is room.",
    options: ["split", "stacked"],
    default: "split",
  },
  panel: {
    label: "Services panel",
    options: ["card", "bare"],
    default: "card",
  },
} as const;

function Availability({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const open = c.status.open;
  const carded = variant.panel === "card";

  const status = open
    ? c.status.from
      ? `Available from ${c.status.from}`
      : "Available now"
    : "Fully booked";

  return (
    <div className="@container bg-paper px-5 py-12 @xl:px-8 @xl:py-16">
      <div
        className={cn(
          "mx-auto grid max-w-4xl gap-10",
          variant.layout === "split" && "@3xl:grid-cols-[1.15fr_0.85fr]",
        )}
      >
        <div>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-xs border-2 border-ink px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em]",
              open ? "bg-lime text-ink" : "bg-cream-deep text-muted",
            )}
          >
            <span
              className={cn("size-2 rounded-full", open ? "bg-ink" : "bg-muted")}
              aria-hidden="true"
            />
            {status}
          </span>

          <BlockHeading
            level={headingLevel}
            className="mt-6 font-display text-3xl leading-tight @xl:text-4xl"
          >
            {c.heading}
          </BlockHeading>

          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">{c.blurb}</p>

          <div className="mt-8 flex flex-col gap-3 @sm:flex-row @sm:items-center">
            <Button variant="primary" size="lg" asChild>
              <a href={`mailto:${c.contact.email}`}>
                <Mail aria-hidden="true" />
                {c.contact.label}
              </a>
            </Button>
            {c.deck && (
              <Button variant="outline" size="lg" asChild>
                <a href={c.deck.href}>{c.deck.label}</a>
              </Button>
            )}
          </div>
        </div>

        <div
          className={cn(
            carded ? "rounded-3xl border-2 border-ink bg-cream p-6" : "border-t-2 border-ink pt-6",
          )}
        >
          <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            {c.servicesHeading}
          </h3>
          <ul className="mt-4 flex flex-col divide-y-2 divide-dashed divide-ink/10">
            {c.services.map((service) => (
              <li key={service} className="py-2.5 text-[0.95rem] font-semibold">
                {service}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export const availabilityBlock = defineBlock({
  id: "portfolio-availability",
  name: "Availability strip",
  summary: "About copy, a services list and a status pill that says whether you are free.",
  kits: ["portfolio"],
  content,
  variants,
  Component: Availability,
  defaults: {
    status: { open: true, from: "March" },
    heading: "I design and build the whole thing, not the pretty part.",
    blurb:
      "Fifteen years between an agency and my own studio, mostly for people who make physical things and need the website to be as considered as the product. Taking two projects for the spring.",
    contact: { label: "Start a conversation", email: "studio@example.com" },
    servicesHeading: "What I take on",
    services: [
      "Brand identity",
      "Design systems",
      "Next.js builds",
      "Art direction",
      "Editorial layout",
      "Accessibility audits",
    ],
  } satisfies Content,
});

export type { Content as AvailabilityContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const AvailabilityBlock = withDefaults(availabilityBlock);
