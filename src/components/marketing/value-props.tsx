import { Accessibility, Gauge, Layers, ShieldCheck } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";

const props = [
  {
    icon: Gauge,
    title: "Fast, because it already exists",
    body: "The scaffolding, layout, SEO metadata, routing and deploy config are done. Week one goes on the client's actual content instead of a fifth pricing table.",
    tone: "bg-lime",
    stat: "≈3 weeks saved (our estimate)",
  },
  {
    icon: Layers,
    title: "Consistent across every build",
    body: "Every site inherits the same tokens, spacing scale and component contracts. When we improve a block, every project that adopts it gets the improvement.",
    tone: "bg-coral",
    stat: "One design system, three kits",
  },
  {
    icon: ShieldCheck,
    title: "Type-safe to the edges",
    body: "TypeScript in strict mode with no unused locals and no implicit any. Block props are typed, so a missing field is a build error rather than a client email.",
    tone: "bg-sky",
    stat: "strict: true, no escape hatches",
  },
  {
    icon: Accessibility,
    title: "Accessible and good-looking",
    body: "Radix primitives underneath, contrast-checked palettes on top, keyboard paths tested. Bold design and a 90+ accessibility score are not a trade-off.",
    tone: "bg-violet text-white",
    stat: "Contrast checked, keyboard complete",
  },
];

export function ValueProps() {
  return (
    <section id="why" className="scroll-mt-24 bg-cream py-20 md:py-28">
      <div className="shell">
        <Reveal>
          <SectionHeading
            eyebrow="Why it exists"
            title={
              <>
                We kept paying for the same three weeks,{" "}
                <span className="text-violet">over and over.</span>
              </>
            }
            blurb="Every new client site started from an empty repo and rebuilt the same foundations. Launch Kit is that groundwork, extracted once and maintained properly."
          />
        </Reveal>

        <RevealGroup as="ul" className="mt-14 grid gap-5 sm:grid-cols-2" stagger={0.08}>
          {props.map(({ icon: Icon, ...item }) => (
            <RevealItem as="li" key={item.title}>
              {/* Lift on hover: these are the only non-interactive cards on the
                  page that reward a cursor, and it keeps the grid from reading
                  as a static table of text. */}
              <article className="group h-full rounded-3xl border-2 border-ink bg-paper p-6 transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard md:p-7">
                <span
                  className={`inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink ${item.tone}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-xl leading-tight md:text-[1.4rem]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{item.body}</p>
                <p className="mt-5 border-t-2 border-dashed border-ink/12 pt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-ink/70">
                  {item.stat}
                </p>
              </article>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
