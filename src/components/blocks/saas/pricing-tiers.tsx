"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The interactive half of the pricing block.
 *
 * Split from the definition because a block definition has to stay
 * server-importable — see faq-accordion.tsx for the failure that rule comes
 * from.
 *
 * Real state, real price change: a segmented control rather than a toggle switch,
 * so the saving is legible at a glance instead of being something you discover by
 * flipping it.
 *
 * The annual total is computed here rather than stored, because a stored total is
 * a second source of truth for a number a client will change and forget to
 * recalculate.
 */

export type PricingTier = {
  name: string;
  monthly: number;
  annual: number;
  blurb: string;
  features: readonly string[];
  cta: { label: string; href: string };
  highlight: boolean;
  badge?: string;
};

export type PricingLabels = {
  switchLabel: string;
  monthly: string;
  annual: string;
  saveNote?: string;
  currency: string;
  perMonth: string;
  billedMonthly: string;
  /** Carries {total}, already formatted with the currency. */
  billedAnnually: string;
};

export function PricingTiers({
  tiers,
  labels,
  columnClass,
}: {
  tiers: readonly PricingTier[];
  labels: PricingLabels;
  columnClass: string;
}) {
  const [annual, setAnnual] = React.useState(false);

  return (
    <>
      <div
        role="group"
        aria-label={labels.switchLabel}
        className="mx-auto mt-8 flex w-fit items-center gap-1 rounded-sm border-2 border-ink bg-paper p-1"
      >
        {[
          { label: labels.monthly, value: false },
          { label: labels.annual, value: true },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => setAnnual(option.value)}
            aria-pressed={annual === option.value}
            className={cn(
              "rounded-xs px-4 py-1.5 text-sm font-semibold transition-colors",
              annual === option.value ? "bg-ink text-cream" : "text-muted hover:text-ink",
            )}
          >
            {option.label}
            {option.value && labels.saveNote ? (
              <span className="ml-1.5 text-xs">{labels.saveNote}</span>
            ) : null}
          </button>
        ))}
      </div>

      <ul className={cn("mt-9 grid gap-4", columnClass)}>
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
                {tier.badge ? (
                  <Badge variant="ink" size="sm">
                    {tier.badge}
                  </Badge>
                ) : null}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink/70">{tier.blurb}</p>

              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="opsz-lg font-display text-4xl font-bold tracking-[-0.02em]">
                  {labels.currency}
                  {annual ? tier.annual : tier.monthly}
                </span>
                <span className="text-sm text-ink/75">{labels.perMonth}</span>
              </p>
              <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink/75">
                {annual
                  ? labels.billedAnnually.replace(
                      "{total}",
                      `${labels.currency}${tier.annual * 12}`,
                    )
                  : labels.billedMonthly}
              </p>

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
                asChild
              >
                <a href={tier.cta.href}>{tier.cta.label}</a>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
