import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MousePointerClick } from "lucide-react";

import { DemoGallery } from "@/components/demo/demo-gallery";
import { DemoSiteCards } from "@/components/demo/demo-site-cards";
import { blocks } from "@/components/demo/registry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { kits } from "@/lib/kits";

export const metadata: Metadata = {
  title: "Live blocks and demo sites",
  description:
    "Three complete demo sites plus every Launch Kit block, rendered and interactive. Switch between the SaaS, Portfolio and Marketing kits, and toggle between desktop and mobile widths.",
};

export default function DemoPage() {
  return (
    <>
      <section className="on-ink grain border-b-2 border-ink bg-ink py-12 text-cream md:py-16">
        <div className="shell">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xs text-sm font-medium text-cream/60 transition-colors hover:text-lime"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Launch Kit
          </Link>

          <Badge variant="lime" className="mt-6">
            {kits.length} demo sites · {blocks.length} blocks
          </Badge>

          <h1 className="mt-5 max-w-3xl font-display text-[2.3rem] font-bold leading-[1.04] md:text-5xl lg:text-[3.5rem]">
            These aren’t screenshots. Click them.
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-cream/70">
            Two ways to look at the same components. Whole demo sites, each dressed as a fictional
            client and built from one kit — or every block on its own, at whatever width you like.
            Switch the billing period, filter the work grid, open an FAQ, submit the newsletter form:
            it all runs here.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild variant="lime" size="lg">
              <Link href="/preview/saas">
                Open a demo site
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outlineLight" size="lg">
              <Link href="#blocks">Skip to the blocks</Link>
            </Button>
          </div>

          <p className="mt-8 inline-flex items-center gap-2.5 rounded-2xl border border-ink-line bg-ink-soft/70 px-4 py-3 text-sm text-cream/75">
            <MousePointerClick className="size-4 shrink-0 text-lime" aria-hidden="true" />
            Everything is laid out with container queries, so the width toggles genuinely reflow the
            page — they aren’t scaled-down pictures.
          </p>
        </div>
      </section>

      <section className="border-b-2 border-ink bg-violet py-12 text-white md:py-14">
        <div className="shell flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Badge variant="outlineLight" className="border-white/55 text-white">
              Proof of concept
            </Badge>
            <h2 className="mt-4 font-display text-2xl leading-tight md:text-3xl">
              Or build a page out of them yourself
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-white/90">
              Drop blocks in, drag them around, type straight onto the page, change the palette, and
              build it out as a working page or a Next.js route. No Figma in the loop.
            </p>
          </div>
          <Button asChild variant="lime" size="lg" className="shrink-0">
            <Link href="/builder">
              Open the builder
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <DemoSiteCards />

      <section id="blocks" className="scroll-mt-16 bg-cream pb-20 pt-14 md:pb-28 md:pt-16">
        <div className="shell">
          <h2 className="font-display text-2xl leading-tight md:text-3xl">
            Or take them one at a time.
          </h2>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-muted">
            Every block in the kit, with what it does and what it deliberately doesn&rsquo;t spelled
            out next to it.
          </p>
          <div className="mt-8">
            <DemoGallery />
          </div>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-lime py-16 md:py-20">
        <div className="shell max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight text-ink md:text-4xl">
            This is the workbench, not the product.
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/75">
            These pages exist so the blocks can be built and checked in isolation. What a client
            signs into is the platform, and it is being built alongside them.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="primary" size="lg">
              <Link href="/builder">Open the builder</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/">The platform front door</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
