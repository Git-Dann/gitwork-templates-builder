"use client";

import * as React from "react";

import { LottieIcon } from "@/components/motion/lottie-icon";
import { CustomiseStill, DeployStill, PickStill } from "@/components/motion/lottie-fallbacks";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    n: "01",
    title: "Pick a kit",
    body: "Three starting points: SaaS, Portfolio, Marketing. Each one is a working site on first run, not an empty shell with a to-do list.",
    detail: "npx gitwork-launch-kit new --kit saas",
    lottie: "/lottie/pick.json",
    Still: PickStill,
  },
  {
    n: "02",
    title: "Customise it",
    body: "Change the tokens, drop in the client's content, swap the blocks you don't need. The design system carries the change everywhere at once.",
    detail: "tokens.css · blocks/* · content.ts",
    lottie: "/lottie/customise.json",
    Still: CustomiseStill,
  },
  {
    n: "03",
    title: "Deploy it",
    body: "Static by default and already configured for Vercel. Push the branch, get a preview URL, hand it to the client for review the same day.",
    detail: "git push → preview → production",
    lottie: "/lottie/deploy.json",
    Still: DeployStill,
  },
] as const;

/**
 * The three animations here are the "loop" moment in the design: they play while
 * the section is on screen because each one is a tiny diagram of its step — the
 * marker hopping between kits, the swatch cycling colours, the blocks lifting off
 * the baseline. They're hover-aware too, so pointer users get a replay when they
 * land on a card.
 */
export function HowItWorks() {
  const [hovered, setHovered] = React.useState<string | null>(null);

  return (
    <section id="how" className="on-ink grain scroll-mt-24 border-y-2 border-ink bg-ink py-20 text-cream md:py-28">
      <div className="shell">
        <Reveal>
          <SectionHeading
            tone="light"
            eyebrow="How it works"
            title={
              <>
                Three steps. <span className="text-lime">No archaeology.</span>
              </>
            }
            blurb="The whole point is that there is nothing to work out. Everything a new project needs is already wired up and documented in the repo."
          />
        </Reveal>

        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal as="li" key={step.n} delay={i * 0.08}>
              <div
                className="group flex h-full flex-col rounded-3xl border-2 border-ink-line bg-ink-soft/70 p-6 transition-colors duration-200 hover:border-lime/60 md:p-7"
                onMouseEnter={() => setHovered(step.n)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(step.n)}
                onBlur={() => setHovered(null)}
              >
                {/* The animation gets its own band so it reads as an
                    illustration of the step rather than a stray icon. */}
                <div className="relative flex h-32 items-center justify-center rounded-2xl border border-ink-line bg-ink/60 md:h-36">
                  <span className="absolute left-3.5 top-3 font-mono text-sm text-lime">
                    {step.n}
                  </span>
                  <div className="size-28 md:size-32">
                    <LottieIcon
                      src={step.lottie}
                      mode="loop"
                      active={hovered === step.n}
                      fallback={<step.Still />}
                    />
                  </div>
                </div>

                <h3 className="mt-5 font-display text-2xl leading-tight text-cream">{step.title}</h3>
                <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-cream/70">{step.body}</p>
                <p className="mt-6 truncate rounded-xl border border-ink-line bg-ink px-3.5 py-2.5 font-mono text-[0.75rem] text-cream/60">
                  {step.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={0.1}>
          <p className="mt-8 flex flex-wrap items-center gap-3 text-sm text-cream/50">
            <Badge variant="outlineLight" size="sm">
              Note
            </Badge>
            The CLI command shown above is illustrative — kits are currently cloned from the
            internal template repo.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
