import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MousePointerClick } from "lucide-react";

import { DemoGallery } from "@/components/demo/demo-gallery";
import { blocks } from "@/components/demo/registry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { kits } from "@/lib/kits";

export const metadata: Metadata = {
  title: "Live blocks",
  description:
    "Every Launch Kit block, rendered and interactive. Switch between the SaaS, Portfolio and Marketing kits, and toggle between desktop and mobile widths.",
};

export default function DemoPage() {
  return (
    <>
      <section className="on-ink grain border-b-2 border-ink bg-ink py-12 text-cream md:py-16">
        <div className="shell">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-cream/60 transition-colors hover:text-lime"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Launch Kit
          </Link>

          <Badge variant="lime" className="mt-6">
            {blocks.length} blocks · {kits.length} kits
          </Badge>

          <h1 className="mt-5 max-w-3xl font-display text-[2.3rem] font-extrabold leading-[1.02] md:text-5xl lg:text-[3.5rem]">
            These aren’t screenshots. Click them.
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-cream/70">
            Every block below is the real component, imported from the same file a client project
            would import. Switch the billing period, filter the work grid, open an FAQ, submit the
            newsletter form — it all runs here.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-2.5 rounded-2xl border border-ink-line bg-ink-soft/70 px-4 py-3 text-sm text-cream/75">
              <MousePointerClick className="size-4 shrink-0 text-lime" aria-hidden="true" />
              Blocks are laid out with container queries, so the mobile toggle genuinely reflows
              them — it isn’t a scaled-down picture.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-cream pb-20 md:pb-28">
        <div className="shell">
          <DemoGallery />
        </div>
      </section>

      <section className="border-t-2 border-ink bg-lime py-16 md:py-20">
        <div className="shell max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight text-ink md:text-4xl">
            Seen enough? The kits are in the internal template repo.
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/75">
            Clone one, replace the content files, point it at a Vercel project. The blocks above
            come with it.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="primary" size="lg">
              <Link href="/#how">See the three steps</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/#why">Why we built it</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
