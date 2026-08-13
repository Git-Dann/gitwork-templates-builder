import { KitNavMenu } from "@/components/preview/kit-nav-menu";
import { Button } from "@/components/ui/button";
import { navSections, type KitSite } from "@/lib/kit-sites";
import { cn } from "@/lib/utils";

/**
 * The demo site's own header — the client's, not Gitwork's.
 *
 * Each kit gets a different surface (ink for the SaaS product, cream for the
 * studio, lime for the event) so the three previews do not read as one site with
 * the words swapped. Everything below the brand mark is `currentColor`-based for
 * the same reason the nav menu is: one component, three surfaces, no per-kit
 * colour branching.
 *
 * Sticks below the preview bar rather than at the top of the viewport, so both
 * bars stay usable on a long page.
 */
export function KitSiteHeader({ site }: { site: KitSite }) {
  const sections = navSections(site);

  // The surface is opaque, not the translucent treatment the Launch Kit header
  // uses: a blurred header picks up whatever it passes over, and passing over the
  // announcement hero's decorative squares tinted the lime one in patches.
  return (
    <header
      className={cn("sticky z-30 border-b-2", site.header)}
      // Sticks below the preview bar, whose height it is told rather than guessing.
      style={{ top: "var(--preview-bar, 3rem)" }}
    >
      {/* Padding outside the measure, exactly as the blocks do it — that is what
          lines the brand up with the copy underneath rather than leaving it 32px
          adrift in the gutter. */}
      <div className="px-5 @xl:px-8">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4">
          <a href="#top" className="group flex items-center gap-2.5 rounded-sm">
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-sm font-mono text-sm font-bold",
                // The mark tilts on hover: it is a block, and blocks in this
                // product move. One line, and the only motion in the header.
                "transition-[rotate] duration-300 ease-out group-hover:rotate-6",
                site.mark,
              )}
              aria-hidden="true"
            >
              {site.initial}
            </span>
            <span className="font-display text-lg font-bold @xl:text-xl">{site.brand}</span>
          </a>

          {/* @4xl, not @xl: with four or five sections the inline nav does not fit
              beside the brand and the CTA until about 900px. Below that the menu
              carries it. */}
          <nav
            aria-label={`${site.brand} sections`}
            className="hidden items-center gap-1 @4xl:flex"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                // opacity-80, not 70. This nav sits on the kit's own header
                // colour, which a style can change under it: at 70% the links
                // measured 4.46 on the deep-product blue and 4.41 on Bloom's
                // blush, both against a 4.5 requirement.
                className="rounded-xs px-3.5 py-2 text-sm font-medium opacity-80 transition-opacity duration-150 hover:opacity-100"
              >
                {section.nav}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant={site.cta.variant} size="sm" className="hidden @sm:inline-flex">
              <a href={site.cta.href}>{site.cta.label}</a>
            </Button>
            <KitNavMenu site={site} />
          </div>
        </div>
      </div>
    </header>
  );
}
