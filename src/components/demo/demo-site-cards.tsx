import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { blocksForKit } from "@/components/demo/registry";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { kitSiteList } from "@/lib/kit-sites";
import { kitById } from "@/lib/kits";
import { cn } from "@/lib/utils";

/**
 * The way into the three whole-site previews.
 *
 * It sits above the block gallery because it answers the bigger question first:
 * a block on its own proves a component works, a whole site proves the kit makes
 * a site. Each card carries the kit's accent so the three are told apart at a
 * glance rather than by reading.
 */
export function DemoSiteCards() {
  return (
    // The main nav's "Demo sites" entry lands here, so it needs an id and enough
    // scroll margin to clear the sticky header.
    <section id="sites" className="scroll-mt-16 border-b-2 border-ink bg-cream-deep py-14 md:py-18">
      <div className="shell">
        <Reveal>
          <h2 className="font-display text-2xl leading-tight md:text-3xl">
            Three whole sites, assembled from the kits.
          </h2>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-muted">
            Each one is a complete page dressed as a fictional client — its own header, its own nav,
            its own footer, the kit&rsquo;s blocks in the order that kit is actually used in. Same
            components as the gallery below, doing the job they were built for. And each one can be
            re-skinned into any of four design systems from the style menu at the top: different palette,
            different fonts, different corners, same blocks.
          </p>
        </Reveal>

        <RevealGroup as="ul" className="mt-9 grid gap-4 md:grid-cols-3">
          {kitSiteList.map((demo) => {
            const kit = kitById(demo.kit);
            const count = blocksForKit(demo.kit).length;

            return (
              <RevealItem as="li" key={demo.kit}>
                <Link
                  href={`/preview/${demo.kit}`}
                  className="group flex h-full flex-col rounded-3xl border-2 border-ink bg-paper transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard"
                >
                  <div
                    className={cn(
                      "flex items-center gap-3 rounded-t-3xl border-b-2 border-ink px-5 py-4",
                      kit.accent,
                    )}
                  >
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-sm border-2 border-ink bg-ink font-mono text-sm font-bold text-cream"
                      aria-hidden="true"
                    >
                      {demo.initial}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-xl leading-tight text-ink">
                        {demo.brand}
                      </span>
                      <span className="mt-0.5 block font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink">
                        {kit.name} kit
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[0.9rem] leading-relaxed text-muted">{demo.kind}</p>
                    <p className="mt-4 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                      {count} blocks · one page
                    </p>
                    <p className="mt-5 inline-flex items-center gap-1.5 font-semibold text-violet">
                      Open the demo site
                      <ArrowUpRight
                        className="size-4 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </p>
                  </div>
                </Link>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
