import { CalendarDays, MapPin } from "lucide-react";

import { DemoActionButton } from "@/components/blocks/demo-action-button";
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
          {/* No demo can sell a ticket, so this one says so when you press it
              rather than sitting inert. "See the line-up" is different — where
              the host page has an agenda, it can genuinely take you there, and a
              link that works beats an explanation every time. */}
          <DemoActionButton
            variant="primary"
            size="lg"
            wouldDo="This goes to the client’s ticketing — Stripe, Eventbrite, Tito — with the real price and the real remaining count. It needs their account, so it is not wired up on a demo."
          >
            Get a ticket — £95
          </DemoActionButton>
          {lineupHref ? (
            <Button asChild variant="outline" size="lg">
              <a href={lineupHref}>See the line-up</a>
            </Button>
          ) : (
            <DemoActionButton
              variant="outline"
              size="lg"
              wouldDo="On the assembled site this scrolls to the agenda. Shown on its own, the block has no agenda underneath it to scroll to."
            >
              See the line-up
            </DemoActionButton>
          )}
        </div>

        <p className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink/75">
          140 of 220 tickets remaining
        </p>
      </div>
    </div>
  );
}
