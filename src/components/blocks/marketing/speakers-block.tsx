import { Badge } from "@/components/ui/badge";

/**
 * Marketing · Speaker cards.
 *
 * Initials on a palette tint instead of photographs: no image requests, nothing to
 * commission, and no stock faces standing in for people who do not exist. The
 * speakers are invented, and the block says so at the bottom rather than leaving a
 * reader to work it out.
 */
const speakers = [
  {
    name: "Priya Raman",
    role: "Founder, Rivet & Co",
    talk: "The website is not the product, except when it is",
    tone: "bg-lime",
  },
  {
    name: "Sam Okonjo",
    role: "CTO, Halcyon Labs",
    talk: "Deleting a design system without anyone noticing",
    tone: "bg-sky",
  },
  {
    name: "Erin Vasquez",
    role: "Head of Marketing, Tessellate",
    talk: "What marketing actually needs from a build",
    tone: "bg-coral",
  },
  {
    name: "Douglas Fern",
    role: "Director, Northbank Studio",
    talk: "Eighteen redesigns and what survived them",
    tone: "bg-violet",
  },
  {
    name: "Mira Adeyemi",
    role: "Principal engineer, Foundry",
    talk: "Performance work nobody has to be talked into",
    tone: "bg-cream-deep",
  },
  {
    name: "Tom Whitfield",
    role: "Independent",
    talk: "Accessibility as a build step, not a review",
    tone: "bg-lime",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export function SpeakersBlock() {
  return (
    <div className="@container bg-cream px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
          <Badge variant="outline">Speaking</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Eight people who ship things, talking about shipping things
          </h2>
        </div>

        <ul className="mt-9 grid gap-4 @xl:grid-cols-2 @3xl:grid-cols-3">
          {speakers.map((speaker) => (
            <li key={speaker.name}>
              <article className="flex h-full flex-col rounded-3xl border-2 border-ink bg-paper p-5 transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-sm font-bold ${speaker.tone} ${
                      speaker.tone === "bg-violet" ? "text-white" : "text-ink"
                    }`}
                    aria-hidden="true"
                  >
                    {initials(speaker.name)}
                  </span>
                  <span className="min-w-0 text-sm leading-snug">
                    <h3 className="truncate font-display text-base font-bold">{speaker.name}</h3>
                    <span className="block truncate text-muted">{speaker.role}</span>
                  </span>
                </div>
                <p className="mt-5 flex-1 border-t-2 border-dashed border-ink/12 pt-4 font-display text-lg leading-snug">
                  {speaker.talk}
                </p>
              </article>
            </li>
          ))}
        </ul>

        <p className="mt-6 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
          Placeholder speakers and talk titles
        </p>
      </div>
    </div>
  );
}
