import { Badge } from "@/components/ui/badge";

/**
 * Portfolio · Client pull quote with outcomes.
 *
 * figure/blockquote/figcaption rather than a styled div, so the attribution is
 * associated with the quote instead of merely sitting near it. Ink on coral is the
 * one place coral carries body text — it measures 5.3:1, and the README's rule is
 * that coral never carries *small* text, which this does not.
 */
const outcomes = [
  { figure: "6 → 1", label: "screens to book" },
  { figure: "−34%", label: "no-show rate" },
  { figure: "2.1s", label: "median booking" },
];

export function PullQuoteBlock() {
  return (
    <div className="@container bg-coral px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        <Badge variant="ink">In their words</Badge>

        <figure className="mt-7">
          <blockquote className="opsz-lg font-display text-[1.75rem] font-bold leading-[1.14] text-ink @xl:text-[2.6rem]">
            “We had been told the booking flow was as good as it could get. It turned out the
            problem was that it existed at all.”
          </blockquote>
          <figcaption className="mt-7 flex items-center gap-3.5 border-t-2 border-ink/25 pt-6">
            <span
              className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-ink font-display text-sm font-bold text-cream"
              aria-hidden="true"
            >
              RC
            </span>
            <span className="text-sm leading-snug text-ink">
              <span className="block font-semibold">Rachel Coombe</span>
              {/* Full-strength ink, not an alpha: coral is dark enough that
                  text-ink/75 lands at 3.76 against a 4.5 requirement. */}
              <span className="block">Practice manager, Pennine Dental</span>
            </span>
          </figcaption>
        </figure>

        <dl className="mt-10 grid grid-cols-3 gap-4 border-t-2 border-ink/25 pt-7">
          {outcomes.map((outcome) => (
            <div key={outcome.label}>
              <dt className="sr-only">{outcome.label}</dt>
              <dd>
                <span className="opsz-md block font-display text-2xl font-bold text-ink @xl:text-4xl">
                  {outcome.figure}
                </span>
                <span className="mt-1.5 block font-mono text-[0.62rem] uppercase tracking-[0.1em] text-ink">
                  {outcome.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
