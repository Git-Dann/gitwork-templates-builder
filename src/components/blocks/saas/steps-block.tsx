import { Badge } from "@/components/ui/badge";

/**
 * SaaS · Three steps.
 *
 * An ordered list, because the order is the content — a screen reader should
 * announce "1 of 3", and it should still read as a sequence with CSS off. The
 * connecting rule is a border on the list item rather than a decorative element,
 * so there is nothing to hide from assistive technology.
 */
const steps = [
  {
    title: "Point it at the repo",
    body: "Authorise once. Northwind reads the framework, the package manager and the build command, and tells you what it found before it runs anything.",
    meta: "about 40 seconds",
  },
  {
    title: "Open the preview",
    body: "The first build lands on a URL you can send to anyone. Every branch after that gets its own, named after the branch.",
    meta: "first build under a minute",
  },
  {
    title: "Promote to production",
    body: "The same artefact you have been looking at goes live, on your domain, with certificates handled. Roll back to any earlier deploy from the same screen.",
    meta: "one click, no rebuild",
  },
];

export function StepsBlock() {
  return (
    <div className="@container bg-paper px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
          <Badge variant="outline">How it works</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Live in three steps, none of them a meeting
          </h2>
        </div>

        <ol className="mt-10 grid gap-6 @xl:grid-cols-3 @xl:gap-5">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t-2 border-ink pt-5">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-sm border-2 border-ink bg-lime font-display text-base font-bold"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                  {step.meta}
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl leading-snug">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
