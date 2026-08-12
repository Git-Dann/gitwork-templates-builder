import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * SaaS · Closing CTA band.
 *
 * `primaryHref` and `secondaryHref` are optional for the same reason the hero's
 * are: on a page with somewhere to send people, these are links; on a specimen
 * with nowhere to go they stay buttons, which does not pretend otherwise.
 */
export function CtaBandBlock({
  primaryHref,
  secondaryHref,
}: {
  primaryHref?: string;
  secondaryHref?: string;
}) {
  return (
    <div className="@container relative overflow-hidden bg-lime px-5 py-14 @xl:px-8 @xl:py-20">
      <div
        className="pointer-events-none absolute -right-16 -top-20 size-56 rotate-12 rounded-sm border-2 border-ink bg-sky"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-14 size-48 -rotate-6 rounded-sm border-2 border-ink bg-cream"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-2xl text-center">
        <Badge variant="ink">Free while you try it</Badge>
        <h2 className="mt-6 font-display text-[2rem] font-bold leading-[1.05] text-ink @xl:text-5xl">
          Your first deploy is about a minute away.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-ink/75">
          No card, no sales call, no trial countdown. Connect a repository and see what the preview
          URL looks like.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 @sm:flex-row">
          {primaryHref ? (
            <Button asChild variant="primary" size="lg">
              <a href={primaryHref}>
                See the plans
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
          ) : (
            <Button variant="primary" size="lg" type="button">
              See the plans
              <ArrowRight aria-hidden="true" />
            </Button>
          )}

          {secondaryHref ? (
            <Button asChild variant="outline" size="lg">
              <a href={secondaryHref}>Compare features</a>
            </Button>
          ) : (
            <Button variant="outline" size="lg" type="button">
              Compare features
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
