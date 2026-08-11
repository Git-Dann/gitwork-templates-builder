import { BlockHeading, type HeadingLevel } from "@/components/blocks/heading";
import { Badge } from "@/components/ui/badge";

/**
 * Portfolio · Case-study header.
 *
 * The metadata list is a real definition list, so a screen reader reads
 * "Client: Pennine Dental" rather than two unrelated fragments — the sort of
 * detail that is easy to skip and annoying to retrofit.
 */
const meta = [
  { term: "Client", detail: "Pennine Dental" },
  { term: "Year", detail: "2025" },
  { term: "Role", detail: "Design and build" },
  { term: "Scope", detail: "Booking flow, design system, CMS" },
];

export function CaseStudyHeaderBlock({ headingLevel = 1 }: { headingLevel?: HeadingLevel }) {
  return (
    <div className="@container grain bg-ink px-5 py-12 text-cream @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        <Badge variant="coral">Case study</Badge>

        <BlockHeading
          level={headingLevel}
          className="mt-6 font-display text-[2rem] font-bold leading-[1.06] @xl:text-5xl"
        >
          We cut a six-screen booking flow down to one, and no-shows fell by a third.
        </BlockHeading>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/70 @xl:text-lg">
          Pennine Dental were losing bookings at the third step. We rebuilt the flow around a
          single screen with a live calendar, then rewrote the reminder emails to match.
        </p>

        <dl className="mt-10 grid gap-6 border-t border-ink-line pt-8 @xl:grid-cols-4">
          {meta.map((item) => (
            <div key={item.term}>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-cream/45">
                {item.term}
              </dt>
              <dd className="mt-1.5 text-[0.95rem] font-semibold">{item.detail}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-4 @xl:grid-cols-3">
          {[
            { value: "−34%", label: "no-show rate", tone: "text-lime" },
            { value: "1 screen", label: "down from six", tone: "text-cream" },
            { value: "2.1s", label: "median booking time", tone: "text-cream" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-ink-line bg-ink-soft/70 px-5 py-4"
            >
              <p className={`opsz-md font-display text-2xl font-bold ${stat.tone}`}>{stat.value}</p>
              <p className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cream/50">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
