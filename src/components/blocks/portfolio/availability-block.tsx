import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Portfolio · About and availability strip.
 *
 * The availability status is the one thing on a freelance site that has to be
 * current, so it is a single exported constant at the top of the file rather
 * than a string buried in the markup.
 */
const availability = {
  open: true,
  from: "March",
  note: "Taking two projects for the spring.",
};

const services = [
  "Brand identity",
  "Design systems",
  "Next.js builds",
  "Art direction",
  "Editorial layout",
  "Accessibility audits",
];

export function AvailabilityBlock() {
  return (
    <div className="@container bg-paper px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto grid max-w-4xl gap-10 @3xl:grid-cols-[1.15fr_0.85fr]">
        <div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border-2 border-ink px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] ${
              availability.open ? "bg-lime text-ink" : "bg-cream-deep text-muted"
            }`}
          >
            <span
              className={`size-2 rounded-full ${availability.open ? "bg-ink" : "bg-muted"}`}
              aria-hidden="true"
            />
            {availability.open ? `Available from ${availability.from}` : "Fully booked"}
          </span>

          <h2 className="mt-6 font-display text-3xl leading-tight @xl:text-4xl">
            I design and build the whole thing, not the pretty part.
          </h2>

          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">
            Fifteen years between an agency and my own studio, mostly for people who make physical
            things and need the website to be as considered as the product. {availability.note}
          </p>

          <div className="mt-8 flex flex-col gap-3 @sm:flex-row @sm:items-center">
            <Button variant="primary" size="lg" asChild>
              <a href="mailto:studio@example.com">
                <Mail aria-hidden="true" />
                Start a conversation
              </a>
            </Button>
            <Button variant="outline" size="lg" type="button">
              Download the deck
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border-2 border-ink bg-cream p-6">
          <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            What I take on
          </h3>
          <ul className="mt-4 flex flex-col divide-y-2 divide-dashed divide-ink/10">
            {services.map((service) => (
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
