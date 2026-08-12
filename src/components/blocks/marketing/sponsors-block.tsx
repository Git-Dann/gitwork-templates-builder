import { Badge } from "@/components/ui/badge";

/**
 * Marketing · Sponsors, by tier.
 *
 * Same reasoning as the SaaS logo wall — the wordmarks are set in type, because a
 * demo has no logo files and grey rectangles say nothing — but the job here is
 * different: sponsor tiers are a hierarchy, so the type scale changes with the tier
 * rather than every mark sitting at one size.
 */
const tiers = [
  {
    tier: "Headline",
    marks: [
      {
        name: "Northwind",
        className: "font-display text-2xl font-bold tracking-tight @xl:text-3xl",
      },
      { name: "TESSELLATE", className: "font-mono text-xl tracking-[0.2em] @xl:text-2xl" },
    ],
  },
  {
    tier: "Supporting",
    marks: [
      { name: "Halcyon Labs", className: "font-display text-lg @xl:text-xl" },
      { name: "Rivet & Co", className: "font-display text-lg italic @xl:text-xl" },
      { name: "foundry", className: "font-sans text-lg font-semibold lowercase @xl:text-xl" },
    ],
  },
  {
    tier: "Coffee cart",
    marks: [
      { name: "Brightwater", className: "font-sans text-base font-medium" },
      { name: "NORTHBANK", className: "font-mono text-sm tracking-[0.18em]" },
      { name: "Pennine", className: "font-display text-base" },
    ],
  },
];

export function SponsorsBlock() {
  return (
    <div className="@container bg-cream-deep px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="max-w-lg">
          <Badge variant="outline">Sponsors</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Paid for by people who wanted it to exist
          </h2>
        </div>

        <div className="mt-9 space-y-6">
          {tiers.map((tier) => (
            <section key={tier.tier} className="border-t-2 border-ink/15 pt-5">
              <h3 className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                {tier.tier}
              </h3>
              <ul className="mt-4 flex flex-wrap items-center gap-3">
                {tier.marks.map((mark) => (
                  <li
                    key={mark.name}
                    className="rounded-2xl border-2 border-ink bg-paper px-5 py-3 transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-hard-sm"
                  >
                    <span className={`whitespace-nowrap ${mark.className}`}>{mark.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-7 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
          Placeholder sponsor names
        </p>
      </div>
    </div>
  );
}
