import type { ComponentType } from "react";

import type { HeadingLevel } from "@/components/blocks/heading";
import { KitSiteFooter } from "@/components/preview/kit-site-footer";
import { KitSiteHeader } from "@/components/preview/kit-site-header";
import { PreviewShell } from "@/components/preview/preview-shell";
import { Reveal } from "@/components/motion/reveal";
import type { KitSite as KitSiteMeta } from "@/lib/kit-sites";

export type PreviewBlocks = Record<string, ComponentType<{ headingLevel?: HeadingLevel }>>;

/**
 * Assembles a kit's blocks into a whole site.
 *
 * The components are passed in rather than looked up from a shared map on
 * purpose: each preview route imports only its own kit's blocks, so the SaaS
 * demo site never ships the Portfolio and Marketing components to the browser.
 * They are static imports, not `next/dynamic` like the gallery's — here the whole
 * page *is* the kit, so there is nothing to defer, and server-rendering the lot
 * is what makes the preview paint immediately.
 *
 * The opening block takes the page's h1; everything after it already sets h2, so
 * heading order down the page is the same as it would be in a real build.
 */
export function KitSite({ site, blocks }: { site: KitSiteMeta; blocks: PreviewBlocks }) {
  return (
    <PreviewShell site={site}>
      <KitSiteHeader site={site} />

      {site.sections.map((section, index) => {
        const Block = blocks[section.block];
        const opener = index === 0;

        return (
          // The scroll offset clears both sticky bars: the preview bar, whose
          // height it reads from the same variable that positions the site header,
          // plus that header's own 4rem. It was a fixed scroll-mt-28 until the
          // style row made the bar taller and every anchor started landing
          // underneath the chrome — the kind of thing a magic number does quietly.
          <section
            key={section.id}
            id={section.id}
            style={{ scrollMarginTop: "calc(var(--preview-bar, 3rem) + 4rem)" }}
          >
            {opener ? (
              <Block headingLevel={1} />
            ) : (
              // Sections rise as you reach them: a demo site that is four
              // full-bleed blocks stacked needs some signal that one idea has
              // ended and the next has started. Reduced motion renders them plain.
              <Reveal>
                <Block headingLevel={2} />
              </Reveal>
            )}
          </section>
        );
      })}

      <KitSiteFooter site={site} />
    </PreviewShell>
  );
}
