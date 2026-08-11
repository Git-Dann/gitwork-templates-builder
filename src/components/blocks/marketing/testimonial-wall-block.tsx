import { Badge } from "@/components/ui/badge";

/**
 * Marketing · Testimonial wall.
 *
 * Avatars are initials on a palette tint rather than photographs — no image
 * requests, no stock-photo faces standing in for real customers, and the
 * initials stay legible at any size. Quotes are illustrative and labelled as
 * such in the demo gallery.
 */
const quotes = [
  {
    quote:
      "They shipped a working preview in four days. Our previous agency spent four weeks on wireframes we never used.",
    name: "Erin Vasquez",
    role: "Head of Marketing, Tessellate",
    tone: "bg-lime",
    span: true,
  },
  {
    quote: "The handover document was better than most of the code I inherit.",
    name: "Sam Okonjo",
    role: "CTO, Halcyon Labs",
    tone: "bg-sky",
    span: false,
  },
  {
    quote:
      "Everything is typed, so when I changed the pricing model the build told me exactly which four files to touch.",
    name: "Priya Raman",
    role: "Founder, Rivet & Co",
    tone: "bg-coral",
    span: false,
  },
  {
    quote:
      "It looks like us, not like a template. That was the bit I was most worried about and it turned out to be the easy part.",
    name: "Douglas Fern",
    role: "Director, Northbank Studio",
    tone: "bg-violet",
    span: true,
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export function TestimonialWallBlock() {
  return (
    <div className="@container bg-cream-deep px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
          <Badge variant="outline">What clients say</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Nobody has asked for a rebuild yet
          </h2>
        </div>

        <ul className="mt-9 grid gap-4 @xl:grid-cols-2">
          {quotes.map((item) => (
            <li key={item.name} className={item.span ? "@xl:col-span-1" : undefined}>
              <figure className="flex h-full flex-col rounded-3xl border-2 border-ink bg-paper p-6">
                <blockquote className="opsz-md flex-1 font-display text-lg leading-snug @xl:text-xl">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t-2 border-dashed border-ink/12 pt-5">
                  <span
                    className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-sm font-bold ${item.tone} ${
                      item.tone === "bg-violet" ? "text-white" : "text-ink"
                    }`}
                    aria-hidden="true"
                  >
                    {initials(item.name)}
                  </span>
                  <span className="text-sm leading-snug">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="block text-muted">{item.role}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
