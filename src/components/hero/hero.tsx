import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HeroVisual } from "@/components/hero/hero-visual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const stack = ["Next.js 15", "TypeScript strict", "Tailwind", "Vercel"];

/**
 * Rough marker underline behind the emphasised phrase — hand-drawn so the page
 * has one deliberately imperfect mark in it, and drawn *on* once at load so the
 * eye lands on the phrase the headline turns on. Pure CSS keyframes rather than
 * a JS animation: it is above the fold and must not wait for hydration.
 */
function MarkerUnderline() {
  return (
    <svg
      viewBox="0 0 300 16"
      preserveAspectRatio="none"
      className="absolute -bottom-1 left-0 h-3 w-full text-lime md:h-4"
      aria-hidden="true"
    >
      <path
        className="marker-draw"
        d="M2 11.5c48-4.2 96-6 148-5.4 44 .5 88 2.6 148 6.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="on-ink grain relative overflow-hidden bg-ink text-cream">
      {/* Soft colour wash behind the object. Static gradients, no animation —
          it exists to stop the ink field reading as flat, nothing more. */}
      <div
        className="pointer-events-none absolute -right-40 top-[-18%] size-[46rem] rounded-full opacity-45 blur-3xl"
        style={{ background: "radial-gradient(circle, #6c4cf2 0%, transparent 62%)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-52 bottom-[-30%] size-[38rem] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, #ff5a3c 0%, transparent 65%)" }}
        aria-hidden="true"
      />

      <div className="shell relative grid items-center gap-10 pb-16 pt-14 md:gap-6 md:pb-24 md:pt-20 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
        <div className="max-w-2xl">
          <Badge variant="lime" className="mb-6">
            Gitwork internal product
          </Badge>

          <h1 className="text-balance-tight font-display text-[2.6rem] font-bold leading-[1.02] sm:text-[3.6rem] lg:text-[4.5rem]">
            Stop rebuilding{" "}
            <span className="relative inline-block whitespace-nowrap">
              the same site
              <MarkerUnderline />
            </span>{" "}
            every time.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/75 md:text-xl">
            Launch Kit is our set of production-ready Next.js starters — SaaS, portfolio,
            marketing. Three whole demo sites you can walk through, and every block behind them
            running live. Pick a kit, swap the content, ship on Friday.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild variant="lime" size="lg">
              <Link href="/preview/saas">
                Walk through a demo site
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outlineLight" size="lg">
              <Link href="/demo">Every block, live</Link>
            </Button>
          </div>

          <ul className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2.5">
            {stack.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-cream/55"
              >
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Capped on small screens so the object never pushes the CTAs below the
            fold on a 375px phone — but close to the full gutter width, because the
            scene's framing leaves a margin of its own and a small canvas on top of
            that leaves the object looking lost. */}
        <div className="mx-auto w-full max-w-[21rem] sm:max-w-[26rem] lg:max-w-none">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
