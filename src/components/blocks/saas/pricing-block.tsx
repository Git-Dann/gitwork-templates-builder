"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * SaaS · Pricing table with a billing-period switch.
 *
 * Responsive via container queries (@xl/@3xl), not viewport breakpoints, so the
 * block reflows to its own width. That is what makes the demo's device toggle
 * honest: at 390px the columns stack for real.
 */
const tiers = [
  {
    name: "Starter",
    monthly: 19,
    annual: 15,
    blurb: "For a single site and one editor.",
    features: ["1 project", "Preview deploys", "Community support", "Core block library"],
    cta: "Start free trial",
    highlight: false,
  },
  {
    name: "Studio",
    monthly: 49,
    annual: 39,
    blurb: "For agencies running several clients at once.",
    features: [
      "10 projects",
      "Custom design tokens",
      "Priority support",
      "Full block library",
      "Client review links",
    ],
    cta: "Start free trial",
    highlight: true,
  },
  {
    name: "Enterprise",
    monthly: 129,
    annual: 105,
    blurb: "For teams with procurement and an SLA.",
    features: ["Unlimited projects", "SSO & audit log", "Dedicated engineer", "99.9% uptime SLA"],
    cta: "Talk to sales",
    highlight: false,
  },
];

export function PricingBlock() {
  const [annual, setAnnual] = React.useState(false);

  return (
    <div className="@container bg-cream px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <Badge variant="outline">Pricing</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Simple plans, no surprises
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">
            Every plan includes the full component library. You pay for projects and support, not
            for features.
          </p>
        </div>

        {/* Real state, real price change — a segmented control rather than a
            toggle switch so the saving is legible at a glance. */}
        <div
          role="group"
          aria-label="Billing period"
          className="mx-auto mt-8 flex w-fit items-center gap-1 rounded-full border-2 border-ink bg-paper p-1.5"
        >
          {(
            [
              { label: "Monthly", value: false },
              { label: "Annual", value: true },
            ] as const
          ).map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setAnnual(option.value)}
              aria-pressed={annual === option.value}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
                annual === option.value ? "bg-ink text-cream" : "text-muted hover:text-ink",
              )}
            >
              {option.label}
              {option.value ? <span className="ml-1.5 text-xs opacity-80">−20%</span> : null}
            </button>
          ))}
        </div>

        <ul className="mt-9 grid gap-4 @xl:grid-cols-3">
          {tiers.map((tier) => (
            <li key={tier.name}>
              <div
                className={cn(
                  "flex h-full flex-col rounded-3xl border-2 border-ink p-6",
                  tier.highlight ? "bg-lime" : "bg-paper",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl">{tier.name}</h3>
                  {tier.highlight ? (
                    <Badge variant="ink" size="sm">
                      Popular
                    </Badge>
                  ) : null}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-ink/70">{tier.blurb}</p>

                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-extrabold tracking-tight">
                    £{annual ? tier.annual : tier.monthly}
                  </span>
                  <span className="text-sm text-ink/60">/ month</span>
                </p>
                {annual ? (
                  <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink/60">
                    billed £{tier.annual * 12} yearly
                  </p>
                ) : (
                  <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink/60">
                    billed monthly
                  </p>
                )}

                <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  variant={tier.highlight ? "primary" : "outline"}
                  className="mt-7 w-full"
                  type="button"
                >
                  {tier.cta}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
