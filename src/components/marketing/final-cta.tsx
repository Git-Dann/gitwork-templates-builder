import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function FinalCta() {
  return (
    <section className="bg-cream py-20 md:py-28">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-lime px-6 py-14 text-center md:px-16 md:py-20">
            {/* Corner blocks — the mark, blown up and cropped. Static. */}
            <div
              className="pointer-events-none absolute -left-10 -top-10 size-32 rotate-12 rounded-sm border-2 border-ink bg-coral md:size-40"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-14 -right-8 size-36 -rotate-6 rounded-sm border-2 border-ink bg-violet md:size-48"
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-2xl">
              <Badge variant="ink">Ready when you are</Badge>
              <h2 className="mt-6 font-display text-[2.2rem] font-bold leading-[1.04] text-ink sm:text-5xl md:text-[3.3rem]">
                Your next client site is mostly already built.
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-ink/75">
                Walk through a whole site built from a kit, poke at the blocks underneath it, and see
                whether it would have saved you three weeks on the last one.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild variant="primary" size="lg">
                  <Link href="/demo">
                    Sites and blocks, live
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="#why">Read the case for it</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
