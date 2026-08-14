import { CalendarDays, MapPin } from "lucide-react";
import { z } from "zod";

import { CtaButton } from "@/components/blocks/cta-button";
import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { ctaSchema, defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Announcement hero.
 *
 * The date is stored as a machine-readable value and a written one, because the
 * two are not derivable from each other in a way anyone wants: "Saturday 14
 * November 2026" is a formatting decision with a language in it, and a client
 * writing "the second Saturday in November" should still get a valid `datetime`
 * on the element.
 *
 * The decorative blocks are absolutely positioned with pointer-events-none so
 * they can never eat a click on the CTA.
 *
 * Both CTAs are `ctaSchema`. The ticket link is the case that schema exists for:
 * no demo can sell a ticket, and on a real build it needs the client's own
 * ticketing account, so until there is one it explains itself rather than going
 * nowhere quietly.
 */

const content = z.object({
  eyebrow: z.string().max(32).optional(),
  heading: z.string().min(1).max(120),
  blurb: z.string().max(280).optional(),
  when: z
    .object({
      /** ISO date for the time element: 2026-11-14. */
      iso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: "Use an ISO date, like 2026-11-14" }),
      /** As it should read: "Saturday 14 November 2026". */
      label: z.string().min(1).max(60),
    })
    .optional(),
  where: z.string().max(60).optional(),
  /** Names the two facts for screen readers, since the icons cannot. */
  whenTerm: z.string().min(1).max(24),
  whereTerm: z.string().min(1).max(24),
  primary: ctaSchema,
  secondary: ctaSchema.optional(),
  /** Under the buttons. Scarcity, capacity, whatever is true. */
  note: z.string().max(80).optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["lime", "sky"], default: "lime" },
  decoration: {
    label: "Offset blocks",
    hint: "The rotated squares behind the copy.",
    options: ["on", "off"],
    default: "on",
  },
} as const;

function AnnouncementHero({
  content: c,
  variant,
  headingLevel = 1,
}: BlockProps<Content, typeof variants>) {
  return (
    <div
      className={cn(
        "@container relative overflow-hidden px-5 py-14 @xl:px-8 @xl:py-20",
        variant.tone === "lime" ? "bg-lime" : "bg-sky",
      )}
    >
      {variant.decoration === "on" && (
        <>
          <div
            className="pointer-events-none absolute -right-12 -top-16 size-52 rotate-12 rounded-sm border-2 border-ink bg-coral"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-10 size-44 -rotate-6 rounded-sm border-2 border-ink bg-violet"
            aria-hidden="true"
          />
        </>
      )}

      <div className="relative mx-auto max-w-3xl text-center">
        {c.eyebrow && <Badge variant="ink">{c.eyebrow}</Badge>}

        <BlockHeading
          level={headingLevel}
          className={cn(
            "font-display text-[2.2rem] font-bold leading-[1.04] text-ink @xl:text-6xl",
            c.eyebrow && "mt-6",
          )}
        >
          {c.heading}
        </BlockHeading>

        {c.blurb && (
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink/75 @xl:text-lg">
            {c.blurb}
          </p>
        )}

        {(c.when || c.where) && (
          <dl className="mt-8 flex flex-col items-center justify-center gap-4 @sm:flex-row @sm:gap-7">
            {c.when && (
              <div className="flex items-center gap-2.5">
                <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                <dt className="sr-only">{c.whenTerm}</dt>
                <dd className="font-semibold">
                  <time dateTime={c.when.iso}>{c.when.label}</time>
                </dd>
              </div>
            )}
            {c.where && (
              <div className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                <dt className="sr-only">{c.whereTerm}</dt>
                <dd className="font-semibold">{c.where}</dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-9 flex flex-col items-center justify-center gap-3 @sm:flex-row">
          <CtaButton cta={c.primary} variant="primary" />
          {c.secondary && <CtaButton cta={c.secondary} variant="outline" />}
        </div>

        {c.note && (
          <p className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink/75">
            {c.note}
          </p>
        )}
      </div>
    </div>
  );
}

export const announcementHeroBlock = defineBlock({
  id: "marketing-announcement",
  name: "Announcement hero",
  summary: "An event, when and where it is, and the two things to do about it.",
  kits: ["marketing"],
  content,
  variants,
  Component: AnnouncementHero,
  defaults: {
    eyebrow: "Third edition",
    heading: "Frontier: a one-day conference for people who ship.",
    blurb:
      "Eight talks, no panels, and a proper lunch. Everything recorded and released at no charge the following week.",
    when: { iso: "2026-11-14", label: "Saturday 14 November 2026" },
    where: "Leeds Corn Exchange",
    whenTerm: "Date",
    whereTerm: "Location",
    primary: {
      label: "Get a ticket — £95",
      wouldDo:
        "This goes to the client’s ticketing — Stripe, Eventbrite, Tito — with the real price and the real remaining count. It needs their account, so it is not wired up on a demo.",
    },
    secondary: { label: "See the line-up", href: "#agenda" },
    note: "140 of 220 tickets remaining",
  } satisfies Content,
});

export type { Content as AnnouncementHeroContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const AnnouncementHeroBlock = withDefaults(announcementHeroBlock);
