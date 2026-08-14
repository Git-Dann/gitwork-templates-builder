import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, Minus, X } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ASSUMPTIONS,
  INVENTORY,
  MEASURED,
  bespokeCost,
  daysSaved,
  kitCost,
  money,
  savedPerBuild,
  savedPerYear,
  timeCut,
} from "@/lib/case";

export const metadata: Metadata = {
  title: "The case for Launch Kit",
  description:
    "What Launch Kit costs, what it saves, what it replaces, and the measured numbers behind it. The internal argument, with its assumptions on the page.",
};

/**
 * The page you send to someone who has to approve this.
 *
 * The demo proves the kit works. It does not answer the question a decision
 * maker actually asks, which is what it is worth — so that question gets its own
 * page rather than being smuggled into marketing copy.
 *
 * The rule the page is written against: every number is labelled as either an
 * assumption or a measurement, and the assumptions are shown, not hidden. A
 * savings figure with an invisible day rate behind it is worth nothing in a room
 * where someone knows the real rate; the same figure with "at £650/day, 22 days
 * versus 6" beside it survives the question. `lib/case.ts` holds both, and the
 * measurement half carries the date it was taken.
 */

/**
 * Scoped to one job on purpose: getting a templated client site live.
 *
 * Every row is a step in that delivery, which is why the kit takes all of them —
 * this is the work it was built for, and a drawing tool was never going to win a
 * shipping race. The rows Figma would win are the ones about inventing something
 * from nothing, and those are a different job that is not what this page is
 * about, so they are out of scope rather than argued away.
 */
const FIGMA_ROWS = [
  {
    job: "Get a client site live in under a week",
    figma: "no",
    kit: "yes",
    note: "A file is not a site. The kit is already built, already tested and already deploying — the work left is the client's content.",
  },
  {
    job: "Show a client something they can actually click",
    figma: "partly",
    kit: "yes",
    note: "A prototype links frames together. What the builder shows is the site: real tabs, real filters, real form validation, because they are the same components that ship.",
  },
  {
    job: "Hand over to build without a translation step",
    figma: "no",
    kit: "yes",
    note: "This is the step the kit deletes rather than improves. There is no handover, because the design was never a separate artefact from the build.",
  },
  {
    job: "Still be accurate a month later",
    figma: "no",
    kit: "yes",
    note: "A design file starts drifting from the code the day after handover and never stops. The builder cannot drift — it renders the components the site is running.",
  },
  {
    job: "Re-skin the whole site for a new brand",
    figma: "partly",
    kit: "yes",
    note: "Variables get you most of the way in a file, then someone applies it in code anyway. Here a style is CSS custom properties: one change, every block, no rebuild.",
  },
  {
    job: "Ship it accessible and fast by default",
    figma: "no",
    kit: "yes",
    note: "A drawing cannot carry a contrast sweep, a performance budget or a test suite. Every kit does, from the first commit — see the measured table below.",
  },
  {
    job: "Let the client edit their own copy",
    figma: "no",
    kit: "soon",
    note: "Copy is edited on the canvas today and shared as a link. Client sign-in is the next build — see below for exactly what is and is not done.",
  },
] as const;

const MARK = {
  yes: { Icon: Check, className: "bg-lime text-ink", label: "Yes" },
  partly: { Icon: Minus, className: "bg-cream-deep text-ink", label: "Partly" },
  no: { Icon: X, className: "bg-coral text-ink", label: "No" },
  soon: { Icon: Clock, className: "bg-violet text-white", label: "In build" },
} as const;

const STEPS = [
  {
    day: "Day 0",
    title: "Clone the kit",
    body: "Pick SaaS, Portfolio or Marketing. It comes with the blocks, the tokens, the tests and the CI already wired.",
    command: "git clone <kit> client-site && npm install",
  },
  {
    day: "Day 0",
    title: "Point it at the brand",
    body: `Set the colour tokens and the two typefaces. Every block reads them, so the whole site turns over at once — that is the same mechanism the ${INVENTORY.styles} style presets use.`,
    command: "src/app/globals.css — the @theme block",
  },
  {
    day: "Days 1–3",
    title: "Assemble and fill",
    body: "Choose the blocks the client needs and put the real copy in. This is where the time actually goes, and it is the part no kit can remove.",
    command: "/builder — or the page files directly",
  },
  {
    day: "Days 4–5",
    title: "Bend what does not fit",
    body: "There is always something. Because the blocks are components rather than a theme, changing one is ordinary work in ordinary React.",
    command: "src/components/blocks/…",
  },
  {
    day: `Day ${ASSUMPTIONS.kitDays}`,
    title: "Ship it",
    body: "Push. CI runs typecheck, a warning-free build, lint and the end-to-end suite; Vercel deploys. The accessibility and performance baselines came with the kit.",
    command: "git push — Vercel takes it from there",
  },
] as const;

export default function CasePage() {
  return (
    <>
      {/* --------------------------------------------------------------- hero */}
      <section className="on-ink grain border-b-2 border-ink bg-ink py-14 text-cream md:py-20">
        <div className="shell">
          <Badge variant="lime">The internal case</Badge>
          <h1 className="mt-5 max-w-3xl font-display text-[2.3rem] font-bold leading-[1.04] md:text-5xl lg:text-[3.4rem]">
            Client sites in {ASSUMPTIONS.kitDays} days, off foundations we own.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/70">
            Launch Kit is {INVENTORY.blocks} production components, {INVENTORY.kits} assembled
            starters and {INVENTORY.styles} design systems that Gitwork builds once and deploys
            over and over. Every client build starts finished: the design system, the accessibility
            baseline, the performance budget and the test suite are already in the box, so the only
            work left is the part that is actually theirs.
          </p>
          <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-cream/60">
            This page is the argument for it — what it saves, what it replaces, and the measured
            numbers underneath. Every figure says whether we assumed it or measured it, and the one
            thing still being built says so too.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="lime" size="lg">
              <Link href="/demo#sites">
                See it working
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outlineLight" size="lg">
              <Link href="/builder">Open the builder</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- the money */}
      <section className="border-b-2 border-ink bg-cream py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="Assumed — set these to your figures"
            title="What a build costs, each way."
            blurb={
              <>
                These are estimates, not measurements. They live in one file
                (&nbsp;<code className="font-mono text-[0.9em]">src/lib/case.ts</code>&nbsp;) so the
                arithmetic on this page follows whatever you set them to.
              </>
            }
          />

          <RevealGroup as="div" className="mt-10 grid gap-4 md:grid-cols-3">
            <RevealItem>
              <div className="flex h-full flex-col rounded-3xl border-2 border-ink bg-paper p-6">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                  Designed and built from scratch
                </p>
                <p className="mt-4 font-display text-4xl leading-none">
                  {ASSUMPTIONS.bespokeDays} days
                </p>
                <p className="mt-2 text-[0.95rem] text-muted">{money(bespokeCost)} at day rate</p>
                <p className="mt-4 text-[0.9rem] leading-relaxed text-muted">
                  Discovery, design, review rounds, build, QA, deploy.
                </p>
              </div>
            </RevealItem>

            <RevealItem>
              <div className="flex h-full flex-col rounded-3xl border-2 border-ink bg-lime p-6">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink/70">
                  From a kit
                </p>
                <p className="mt-4 font-display text-4xl leading-none text-ink">
                  {ASSUMPTIONS.kitDays} days
                </p>
                <p className="mt-2 text-[0.95rem] text-ink/75">{money(kitCost)} at day rate</p>
                <p className="mt-4 text-[0.9rem] leading-relaxed text-ink/75">
                  Content, brand tokens, the blocks that need bending, QA, deploy. No design phase —
                  those decisions are already made and already built.
                </p>
              </div>
            </RevealItem>

            <RevealItem>
              <div className="flex h-full flex-col rounded-3xl border-2 border-ink bg-ink p-6 text-cream">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/60">
                  Difference
                </p>
                <p className="mt-4 font-display text-4xl leading-none text-lime">
                  {money(savedPerBuild)}
                </p>
                <p className="mt-2 text-[0.95rem] text-cream/70">
                  per build · {timeCut}% less elapsed time
                </p>
                <p className="mt-4 text-[0.9rem] leading-relaxed text-cream/70">
                  Across {ASSUMPTIONS.sitesPerYear} sites a year that is {money(savedPerYear)} of
                  capacity — either margin, or {Math.round((daysSaved * ASSUMPTIONS.sitesPerYear) / 20)}{" "}
                  months of a developer freed for other work.
                </p>
              </div>
            </RevealItem>
          </RevealGroup>

          <Reveal>
            <p className="mt-8 max-w-3xl rounded-2xl border-2 border-dashed border-ink/25 bg-cream-deep px-5 py-4 text-[0.9rem] leading-relaxed text-muted">
              <span className="font-semibold text-ink">Worth saying out loud:</span> the kit does not
              make the content, the client decisions or the bending-things-to-fit go away. It removes
              the part that was the same every time — the design system, the component build, the
              accessibility baseline, the performance work, the CI. That is why the saved days come
              off the front of a project and not the end.
            </p>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------- vs. Figma */}
      <section className="border-b-2 border-ink bg-cream-deep py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="What it replaces"
            title="For a templated client build, the Figma step is the one you delete."
            blurb="The expensive part was never drawing the screens — it was that the drawing and the build were two artefacts somebody had to keep in sync by hand, and nobody ever did. Here the design is the code. Row by row, against the job this business actually does: getting a client site live."
          />

          <Reveal>
            {/* A container that scrolls sideways has to be reachable by keyboard,
                or the only way to see the right-hand columns on a phone is to
                have a pointer. tabIndex plus a name is the fix; contain:paint
                stops the min-width widening the layout viewport, which is a
                different bug this table would otherwise cause. */}
            <div
              role="region"
              aria-label="Figma compared with Launch Kit, scrollable"
              tabIndex={0}
              className="mt-10 overflow-x-auto [contain:paint]"
            >
              <table className="w-full min-w-[46rem] border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-4 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                      The job
                    </th>
                    <th scope="col" className="w-28 py-3 pr-4 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                      Figma
                    </th>
                    <th scope="col" className="w-28 py-3 pr-4 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                      Launch Kit
                    </th>
                    <th scope="col" className="py-3 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                      Why
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FIGMA_ROWS.map((row) => (
                    <tr key={row.job} className="border-b border-ink/15 align-top">
                      <th scope="row" className="py-4 pr-4 text-[0.95rem] font-semibold">
                        {row.job}
                      </th>
                      <td className="py-4 pr-4">
                        <Mark value={row.figma} />
                      </td>
                      <td className="py-4 pr-4">
                        <Mark value={row.kit} />
                      </td>
                      <td className="py-4 text-[0.9rem] leading-relaxed text-muted">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border-2 border-ink bg-paper p-6">
                <h3 className="font-display text-xl leading-snug">The bit that actually compounds</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
                  A style is CSS custom properties on a wrapper — nothing else. That is why{" "}
                  {INVENTORY.kits} kits times {INVENTORY.styles} systems is{" "}
                  {INVENTORY.combinations} distinct-looking sites with no extra components, and why
                  restyling a client build is an afternoon rather than a project. Every block was
                  written against tokens from the first commit, which is the decision the whole thing
                  rests on.
                </p>
              </div>
              {/* The one row in the table that is not a straight yes gets its own
                  card, with the line between shipped and not-shipped drawn
                  explicitly. Naming the remaining work is what stops the rest of
                  the page reading as a sales sheet — and it is the question a
                  client asks in the second meeting anyway. */}
              <div className="rounded-3xl border-2 border-ink bg-violet p-6 text-white">
                <h3 className="font-display text-xl leading-snug">
                  Handing the content to the client
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-white/90">
                  The end state is a client who signs in and edits their own pages while the
                  structure, the brand and the performance budget stay ours. The editing model is
                  built and working — copy is changed on the canvas in the builder and shared as a
                  link. What is left is content props on the blocks and a sign-in, and that is a
                  build, not a research project.
                </p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-white/90">
                  It is on this page as <span className="font-semibold">In build</span> rather than
                  a tick because a client will ask to see it.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ measured */}
      <section className="on-ink border-b-2 border-ink bg-ink py-16 text-cream md:py-20">
        <div className="shell">
          <SectionHeading
            tone="light"
            eyebrow={`Measured — ${MEASURED.date}`}
            title="The quality baseline arrives with the kit."
            blurb={MEASURED.method}
          />

          <Reveal>
            <div
              role="region"
              aria-label="Lighthouse scores by route, scrollable"
              tabIndex={0}
              className="mt-10 overflow-x-auto [contain:paint]"
            >
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-ink-line">
                    <th scope="col" className="py-3 pr-4 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/55">
                      Route
                    </th>
                    {["Performance", "Accessibility", "Best practices", "SEO"].map((head) => (
                      <th
                        key={head}
                        scope="col"
                        className="w-32 py-3 pr-4 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/55"
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MEASURED.routes.map((route) => (
                    <tr key={route.path} className="border-b border-ink-line">
                      <th scope="row" className="py-4 pr-4">
                        <span className="block text-[0.95rem] font-semibold text-cream">
                          {route.label}
                        </span>
                        <span className="mt-0.5 block font-mono text-[0.65rem] text-cream/50">
                          {route.path}
                        </span>
                      </th>
                      <td className="py-4 pr-4">
                        <Score value={route.perf} />
                      </td>
                      <td className="py-4 pr-4">
                        <Score value={route.a11y} />
                      </td>
                      <td className="py-4 pr-4">
                        <Score value={route.best} />
                      </td>
                      <td className="py-4 pr-4">
                        <Score value={route.seo} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal>
            <p className="mt-8 max-w-3xl rounded-2xl border border-ink-line bg-ink-soft/70 px-5 py-4 text-[0.9rem] leading-relaxed text-cream/75">
              <span className="font-semibold text-cream">About the 72:</span> {MEASURED.caveat}
            </p>
          </Reveal>

          <Reveal>
            <p className="mt-6 max-w-3xl text-[0.95rem] leading-relaxed text-cream/70">
              Accessibility is the number worth dwelling on with a client. 100 across every route is
              not a coincidence — an axe sweep runs over all {INVENTORY.kits} demo sites in all{" "}
              {INVENTORY.styles} styles on every push, which is {INVENTORY.combinations} combinations
              nobody has to check by eye. It has caught real contrast failures at 4.41 and 4.49
              against a 4.5 requirement: invisible to a designer, actionable in a procurement
              questionnaire.
            </p>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------- the process */}
      <section className="border-b-2 border-ink bg-cream py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="From clone to live"
            title={`What the ${ASSUMPTIONS.kitDays} days actually look like.`}
            blurb="Not a pitch diagram — the real steps, in order, with the thing you actually type."
          />

          <RevealGroup as="ol" className="mt-10 space-y-3">
            {STEPS.map((step, index) => (
              <RevealItem as="li" key={step.title}>
                <div className="flex flex-col gap-4 rounded-3xl border-2 border-ink bg-paper p-6 md:flex-row md:items-start">
                  <div className="flex shrink-0 items-center gap-3 md:w-40 md:flex-col md:items-start">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-lime font-mono text-sm font-bold text-ink">
                      {index + 1}
                    </span>
                    <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                      {step.day}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl leading-snug">{step.title}</p>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{step.body}</p>
                    {/* Wraps rather than scrolls. A one-line command in a
                        sideways-scrolling box would be a second thing needing a
                        tab stop, for no gain — these are short enough to break. */}
                    <p className="mt-3 rounded-lg border border-ink/15 bg-cream-deep px-3 py-2 font-mono text-[0.75rem] break-words text-ink">
                      {step.command}
                    </p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ---------------------------------------------------------------- ends */}
      <section className="bg-lime py-16 md:py-20">
        <div className="shell max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight text-ink md:text-4xl">
            The quickest version of this argument is to click something.
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/75">
            Three complete sites, {INVENTORY.blocks} blocks and a builder that turns them into a page
            you can send as a link. None of it is a screenshot.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="primary" size="lg">
              <Link href="/demo#sites">Open a demo site</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/builder">Build a page</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function Mark({ value }: { value: keyof typeof MARK }) {
  const { Icon, className, label } = MARK[value];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-ink px-2.5 py-1 text-[0.7rem] font-semibold ${className}`}
    >
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
}

/** 100 reads differently from 72, and the page should not make you work it out. */
function Score({ value }: { value: number }) {
  const good = value >= 90;
  return (
    <span
      className={`inline-grid size-11 place-items-center rounded-full border-2 font-mono text-sm font-bold ${
        good ? "border-lime bg-lime/15 text-lime" : "border-coral bg-coral/20 text-coral"
      }`}
    >
      {value}
    </span>
  );
}
