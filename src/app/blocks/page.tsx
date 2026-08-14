import type { Metadata } from "next";

import { RenderBlock } from "@/components/blocks/render";
import { blockDefinitions, variantCombinations } from "@/lib/blocks/registry";

export const metadata: Metadata = {
  title: "Block harness",
  description: "Every converted block, at every variant, on one page.",
  robots: { index: false, follow: false },
};

/**
 * Every converted block, at every combination of every variant, on one page.
 *
 * This is a test fixture that happens to be useful to look at. The variant
 * matrix is the thing most likely to rot silently — a new axis gets added, the
 * option nobody picked in development turns out to overflow at 360px, and
 * nothing tells you until a client's site is the place you find out. Rendering
 * the whole matrix means `blocks.spec.ts` can sweep it with axe and an overflow
 * check without anyone maintaining a list.
 *
 * It grows itself. Add an axis to a definition and the combinations appear here
 * and get tested, with no edit to this file.
 *
 * Each block sits in its own `@container` frame at the page width, because the
 * blocks are written against container queries and a fixture that measured them
 * against the viewport would prove nothing about how they behave in the editor.
 */
export default function BlockHarnessPage() {
  return (
    <main id="main" className="bg-gw-paper text-gw-text">
      <header className="border-b border-gw-paper-rule px-5 py-8 md:px-8">
        <p className="font-gw-mono text-[0.62rem] uppercase tracking-[0.18em] text-gw-muted">
          Internal · block harness
        </p>
        <h1 className="mt-3 font-gw-display text-3xl font-bold tracking-[-0.018em] md:text-4xl">
          {blockDefinitions.length} converted, every variant
        </h1>
        <p className="mt-3 max-w-[60ch] font-gw-body text-[0.95rem] leading-relaxed text-gw-muted">
          Blocks that take content as props, rendered from their own defaults at
          every combination of every variant axis. The end-to-end suite sweeps
          this page, so a variant cannot be added without being checked.
        </p>
      </header>

      {blockDefinitions.map((definition) => {
        const combinations = variantCombinations(definition);
        return (
          <section key={definition.id} data-block-id={definition.id}>
            <div className="border-y border-gw-paper-rule bg-gw-warm px-5 py-4 md:px-8">
              <h2 className="font-gw-display text-xl font-bold">{definition.name}</h2>
              {/* text, not muted. --muted on --warm is 4.25:1 and fails AA for
                  normal text; on --paper it scrapes 4.57. See docs/BRAND-USAGE.md. */}
              <p className="mt-1 font-gw-body text-[0.88rem] text-gw-text">
                {definition.summary}
              </p>
              <p className="mt-2 font-gw-mono text-[0.6rem] uppercase tracking-[0.14em] text-gw-text">
                {definition.id} · {combinations.length}{" "}
                {combinations.length === 1 ? "variant" : "variants"}
              </p>
            </div>

            {combinations.map((variant, index) => (
              <div key={index} data-variant={JSON.stringify(variant)}>
                <p className="bg-gw-ink px-5 py-2 font-gw-mono text-[0.6rem] uppercase tracking-[0.14em] text-gw-ink-muted md:px-8">
                  {Object.entries(variant)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join("  ·  ") || "no variants"}
                </p>
                {/* The container-query root. Blocks measure against this, which
                    is what the editor gives them too. */}
                <div className="@container">
                  <RenderBlock
                    definition={definition}
                    variant={variant}
                    // The harness page owns the h1, so blocks render below it.
                    headingLevel={3}
                  />
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </main>
  );
}
