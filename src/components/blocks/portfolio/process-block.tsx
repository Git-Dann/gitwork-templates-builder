import { Badge } from "@/components/ui/badge";

/**
 * Portfolio · How a project runs.
 *
 * The thing a prospective client actually wants from this section is when they are
 * needed and for how long, so each phase carries a duration and what is expected of
 * them. An ordered list, since the sequence is the point.
 */
const phases = [
  {
    name: "Read the situation",
    length: "week 1",
    body: "Half a day together, then I go away and write back what I think the problem is. If we disagree at this stage it costs a day, not a build.",
    needs: "Two hours of your time, and access to whatever analytics exist.",
  },
  {
    name: "Design in the open",
    length: "weeks 2–3",
    body: "Layouts in the browser rather than a deck, at real widths with real words. You see it the day it exists, not at a reveal.",
    needs: "Copy, or a decision that I am writing it.",
  },
  {
    name: "Build it properly",
    length: "weeks 3–5",
    body: "Typed components, tested, deployed to a preview URL from the first day. Nothing is held back for a big handover.",
    needs: "Nothing, unless something changes.",
  },
  {
    name: "Hand it over",
    length: "week 6",
    body: "The repository transfers to you, along with a written handover and a walkthrough recording. Thirty days of fixes are included.",
    needs: "An hour, and somewhere to put the repository.",
  },
];

export function ProcessBlock() {
  return (
    <div className="@container bg-cream-deep px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="max-w-xl">
          <Badge variant="outline">How it runs</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Six weeks, and you know what happens in each of them
          </h2>
        </div>

        <ol className="mt-9">
          {phases.map((phase, index) => (
            <li
              key={phase.name}
              className="grid gap-3 border-t-2 border-ink/15 py-6 @xl:grid-cols-[auto_1fr_1fr] @xl:gap-7"
            >
              <div className="flex items-center gap-3 @xl:block">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-sm border-2 border-ink bg-paper font-display text-base font-bold"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted @xl:mt-3 @xl:block">
                  {phase.length}
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl leading-snug">{phase.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{phase.body}</p>
              </div>

              <p className="rounded-2xl border-2 border-dashed border-ink/20 bg-paper/60 p-4 text-sm leading-relaxed">
                <span className="block font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
                  What I need from you
                </span>
                <span className="mt-1.5 block">{phase.needs}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
