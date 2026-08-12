import { Check, Minus } from "lucide-react";

import { Badge } from "@/components/ui/badge";

/**
 * SaaS · Plan comparison table.
 *
 * Included because tables are where responsive layouts usually break. The table
 * keeps its shape and scrolls inside its own container at narrow widths — the
 * page itself never scrolls sideways — and the first column stays sticky so the
 * row you are reading keeps its label.
 */
const columns = ["Starter", "Studio", "Enterprise"] as const;

const rows: { label: string; values: (boolean | string)[] }[] = [
  { label: "Projects", values: ["1", "10", "Unlimited"] },
  { label: "Team seats", values: ["1", "8", "Unlimited"] },
  { label: "Preview deploys", values: [true, true, true] },
  { label: "Custom design tokens", values: [false, true, true] },
  { label: "Client review links", values: [false, true, true] },
  { label: "SSO and SCIM", values: [false, false, true] },
  { label: "Uptime SLA", values: [false, false, "99.9%"] },
  { label: "Support", values: ["Community", "Priority", "Dedicated engineer"] },
];

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <>
        <Check className="mx-auto size-4" aria-hidden="true" />
        <span className="sr-only">Included</span>
      </>
    );
  if (value === false)
    return (
      <>
        <Minus className="mx-auto size-4 text-ink/25" aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </>
    );
  return <span className="text-sm">{value}</span>;
}

export function ComparisonBlock() {
  return (
    <div className="@container bg-cream-deep px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="max-w-lg">
          <Badge variant="outline">Compare</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            What you get on each plan
          </h2>
        </div>

        {/* A scrollable region has to be reachable by keyboard, or someone
            without a mouse simply cannot see the columns that are off-screen.
            tabIndex makes it focusable and scrollable with the arrow keys; the
            role and label mean the focus stop announces what it is. */}
        {/*
          contain:paint is not decoration. Without it the table's 34rem min-width
          leaks into the *document's* scroll extent even though this wrapper clips
          it — and a mobile browser answers that by widening its layout viewport to
          fit, so a 375px phone renders a 486px page and every word on it comes out
          at 77% of the size it was designed at. Nothing looks broken; it just
          looks small, which is why it survived this long. Paint containment stops
          the contribution escaping. overflow-x:auto alone does not, and neither
          does an overflow-hidden ancestor — the demo gallery's device frame has
          one and /demo was widening to 522px.

          e2e/tests/layout.spec.ts asserts the layout viewport never widens.
        */}
        <div
          role="region"
          aria-label="Plan comparison, scrollable"
          tabIndex={0}
          className="mt-8 overflow-x-auto rounded-3xl border-2 border-ink bg-paper [contain:paint]"
        >
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">
              Feature comparison across the Starter, Studio and Enterprise plans
            </caption>
            <thead>
              <tr className="border-b-2 border-ink">
                <th
                  scope="col"
                  className="sticky left-0 bg-paper px-5 py-4 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted"
                >
                  Feature
                </th>
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-4 py-4 text-center font-display text-base"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.label} className={i % 2 ? "bg-cream/60" : undefined}>
                  <th
                    scope="row"
                    className={`sticky left-0 px-5 py-3.5 text-sm font-semibold ${i % 2 ? "bg-cream" : "bg-paper"}`}
                  >
                    {row.label}
                  </th>
                  {row.values.map((value, j) => (
                    <td key={j} className="px-4 py-3.5 text-center">
                      <Cell value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
