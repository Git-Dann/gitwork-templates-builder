import { Quote } from "lucide-react";

import { CountUp } from "@/components/motion/count-up";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";

/**
 * PLACEHOLDER SECTION.
 *
 * Every number and name below is invented for layout purposes and is labelled as
 * such in the UI. Replace `stats`, `clients` and `testimonial` with real figures
 * before this page is used in a client-facing pitch.
 */
const stats = [
  { count: 14, suffix: "", label: "client sites launched", note: "since Q1" },
  { count: 3, suffix: "", label: "kits in rotation", note: "SaaS · Portfolio · Marketing" },
  {
    count: 4,
    suffix: " days",
    label: "median time to first preview",
    note: "brief to shareable URL",
  },
  { count: 96, suffix: "", label: "average Lighthouse performance", note: "across launched sites" },
];

const clients = [
  "Northbank Studio",
  "Rivet & Co",
  "Halcyon Labs",
  "Pennine Dental",
  "Foundry Coffee",
  "Marlow Legal",
  "Tessellate",
  "Brightwater",
];

const testimonial = {
  quote:
    "We saw a working version of our site two days after the kickoff call. That changed the whole conversation — we were editing copy instead of imagining wireframes.",
  name: "Placeholder Name",
  role: "Placeholder role, Placeholder Company",
};

export function Proof() {
  return (
    <section className="bg-cream-deep py-20 md:py-28">
      <div className="shell">
        <Reveal>
          <SectionHeading
            eyebrow="Traction"
            title={
              <>
                What it has done <span className="text-violet">so far.</span>
              </>
            }
            blurb="Launch Kit has been in use internally since the start of the year. Here is the shape of the impact — the figures below are placeholders pending a proper audit."
          />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-6 flex items-center gap-3">
            <Badge variant="coral" size="sm">
              Placeholder data
            </Badge>
            <p className="text-sm text-muted">
              Illustrative figures and names, not audited results.
            </p>
          </div>
        </Reveal>

        <RevealGroup as="ul" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <RevealItem as="li" key={stat.label}>
              <div className="h-full rounded-3xl border-2 border-ink bg-paper p-6">
                <p className="opsz-hero font-display text-[2.9rem] font-bold leading-none tracking-[-0.02em]">
                  <CountUp value={stat.count} suffix={stat.suffix} />
                </p>
                <p className="mt-3 text-[0.95rem] font-semibold leading-snug">{stat.label}</p>
                <p className="mt-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                  {stat.note}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.05}>
          <figure className="mt-6 grid gap-6 rounded-3xl border-2 border-ink bg-violet p-7 text-white md:grid-cols-[auto_1fr] md:p-9">
            <Quote className="size-9 shrink-0 opacity-70" aria-hidden="true" />
            <div>
              <blockquote className="opsz-md font-display text-xl leading-snug md:text-[1.6rem]">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-5 text-sm text-white/80">
                <span className="font-semibold text-white">{testimonial.name}</span> — {testimonial.role}
                <span className="ml-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-white/60">
                  placeholder
                </span>
              </figcaption>
            </div>
          </figure>
        </Reveal>

        {/* Marquee rather than a static grid: eight names fit in one line of
            height on a phone instead of four rows. Reduced motion gets the
            wrapped static version below. */}
        <Reveal delay={0.05}>
          <div className="marquee-mask mt-10 overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-10 motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  className={cn(
                    "flex shrink-0 items-center gap-10 motion-reduce:flex-wrap motion-reduce:justify-center",
                    // The second copy only exists to make the scroll seamless.
                    copy === 1 && "motion-reduce:hidden",
                  )}
                  aria-hidden={copy === 1 || undefined}
                >
                  {clients.map((client) => (
                    <li
                      key={client}
                      className="whitespace-nowrap font-display text-lg font-bold text-ink/35 md:text-xl"
                    >
                      {client}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
          <p className="mt-4 text-center font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            Placeholder client names
          </p>
        </Reveal>
      </div>
    </section>
  );
}
