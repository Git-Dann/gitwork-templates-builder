import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { kits, type KitId } from "@/lib/kits";

/**
 * Sits directly under the hero so the "what is it, actually" answer arrives
 * within one scroll. Each card previews the kit's layout as a wireframe rather
 * than a screenshot — it loads instantly, scales, and stays honest about being
 * a diagram.
 */
const wireframes: Record<KitId, React.ReactNode> = {
  saas: (
    <>
      <rect x="8" y="8" width="104" height="26" rx="5" />
      <rect x="8" y="40" width="66" height="7" rx="3.5" />
      <rect x="8" y="52" width="46" height="7" rx="3.5" />
      <rect x="8" y="68" width="30" height="34" rx="5" />
      <rect x="43" y="68" width="30" height="34" rx="5" />
      <rect x="78" y="68" width="34" height="34" rx="5" />
    </>
  ),
  portfolio: (
    <>
      <rect x="8" y="8" width="48" height="7" rx="3.5" />
      <rect x="8" y="24" width="48" height="40" rx="5" />
      <rect x="62" y="24" width="50" height="40" rx="5" />
      <rect x="8" y="70" width="50" height="32" rx="5" />
      <rect x="64" y="70" width="48" height="32" rx="5" />
    </>
  ),
  marketing: (
    <>
      <rect x="8" y="8" width="104" height="34" rx="5" />
      <rect x="8" y="48" width="104" height="7" rx="3.5" />
      <rect x="8" y="60" width="74" height="7" rx="3.5" />
      <rect x="8" y="76" width="104" height="12" rx="6" />
      <rect x="8" y="92" width="104" height="10" rx="5" />
    </>
  ),
};

export function KitStrip() {
  return (
    <section className="border-b-2 border-ink bg-cream py-16 md:py-20">
      <div className="shell">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-2xl leading-tight md:text-3xl">
              Three kits. Every block real and running.
            </h2>
            <Link
              href="/demo"
              className="group inline-flex items-center gap-1.5 font-semibold text-violet underline decoration-2 underline-offset-4 transition-colors hover:text-violet-deep"
            >
              Open the live demo
              <ArrowUpRight
                className="size-4 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        <RevealGroup as="ul" className="mt-9 grid gap-4 md:grid-cols-3">
          {kits.map((kit) => (
            <RevealItem as="li" key={kit.id}>
              <Link
                href={`/demo#${kit.id}`}
                className="group flex h-full flex-col rounded-3xl border-2 border-ink bg-paper p-5 transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard"
              >
                <div className={`rounded-2xl border-2 border-ink ${kit.accent} p-3`}>
                  <svg
                    viewBox="0 0 120 110"
                    className="w-full text-ink/85"
                    fill="currentColor"
                    role="img"
                    aria-label={`Wireframe diagram of the ${kit.name} kit layout`}
                  >
                    {wireframes[kit.id]}
                  </svg>
                </div>
                <h3 className="mt-5 font-display text-xl">{kit.name}</h3>
                <p className="mt-2 flex-1 text-[0.9rem] leading-relaxed text-muted">{kit.tagline}</p>
                <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink/70">
                  View blocks
                  <ArrowUpRight
                    className="size-3.5 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </p>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
