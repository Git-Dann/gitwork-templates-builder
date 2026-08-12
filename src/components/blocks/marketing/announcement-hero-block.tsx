import { CalendarDays, MapPin } from "lucide-react";

import { BlockHeading, type HeadingLevel } from "@/components/blocks/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Marketing · Announcement hero.
 *
 * Event dates use a real <time datetime> so they are machine-readable, and the
 * decorative blocks are absolutely positioned with pointer-events-none so they
 * can never eat a click on the CTA.
 */
export function AnnouncementHeroBlock({
  headingLevel = 1,
  lineupHref,
}: {
  headingLevel?: HeadingLevel;
  lineupHref?: string;
}) {
  return (
    <div className="@container relative overflow-hidden bg-lime px-5 py-14 @xl:px-8 @xl:py-20">
      <div
        className="pointer-events-none absolute -right-12 -top-16 size-52 rotate-12 rounded-sm border-2 border-ink bg-coral"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-10 size-44 -rotate-6 rounded-sm border-2 border-ink bg-violet"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <Badge variant="ink">Third edition</Badge>

        <BlockHeading
          level={headingLevel}
          className="mt-6 font-display text-[2.2rem] font-bold leading-[1.04] text-ink @xl:text-6xl"
        >
          Frontier: a one-day conference for people who ship.
        </BlockHeading>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink/75 @xl:text-lg">
          Eight talks, no panels, and a proper lunch. Everything recorded and released free the
          following week.
        </p>

        <dl className="mt-8 flex flex-col items-center justify-center gap-4 @sm:flex-row @sm:gap-7">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Date</dt>
            <dd className="font-semibold">
              <time dateTime="2026-11-14">Saturday 14 November 2026</time>
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Location</dt>
            <dd className="font-semibold">Leeds Corn Exchange</dd>
          </div>
        </dl>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 @sm:flex-row">
          <Button variant="primary" size="lg" type="button">
            Get a ticket — £95
          </Button>
          {/* The ticket CTA stays a button: no demo can sell a ticket, and a
              button that visibly does nothing is more honest than a link that
              looks like it goes somewhere. "See the line-up" is different — where
              the host page has an agenda, it can genuinely take you there. */}
          {lineupHref ? (
            <Button asChild variant="outline" size="lg">
              <a href={lineupHref}>See the line-up</a>
            </Button>
          ) : (
            <Button variant="outline" size="lg" type="button">
              See the line-up
            </Button>
          )}
        </div>

        <p className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink/75">
          140 of 220 tickets remaining
        </p>
      </div>
    </div>
  );
}
