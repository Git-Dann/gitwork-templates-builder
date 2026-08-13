import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { kitSiteList, navSections, type KitSite } from "@/lib/kit-sites";
import { kitById } from "@/lib/kits";
import { cn } from "@/lib/utils";

/**
 * The demo site's own footer. Ink on all three kits — a footer is where a site
 * lands, and all three land the same way, which also means the cream text
 * treatment below is safe to hardcode.
 *
 * The link columns are the reason this component exists rather than a strip of
 * plausible-looking menu items: everything under "On this page" is a real anchor
 * on this page, and everything under "About this demo" leaves for a real route.
 * Nothing here is a dead link dressed as a working one.
 */
export function KitSiteFooter({ site }: { site: KitSite }) {
  const sections = navSections(site);
  const others = kitSiteList.filter((item) => item.kit !== site.kit);

  return (
    <footer className={cn("border-t-2 border-ink px-5 py-12 @xl:px-8 @xl:py-16", site.footer)}>
      <div className="mx-auto grid max-w-5xl gap-10 @3xl:grid-cols-[1.4fr_0.8fr_0.8fr]">
        <div>
          <p className="flex items-center gap-2.5">
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-sm font-mono text-sm font-bold",
                site.mark,
              )}
              aria-hidden="true"
            >
              {site.initial}
            </span>
            <span className="font-display text-xl font-bold">{site.brand}</span>
          </p>
          <p className="mt-4 max-w-sm text-[0.9rem] leading-relaxed text-cream/65">
            {site.footerBlurb}
          </p>
        </div>

        <nav aria-label={`${site.brand} footer`}>
          <h2 className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-cream/55">
            On this page
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li>
              <a
                href="#top"
                className="rounded-xs text-[0.9rem] text-cream/75 transition-colors hover:text-lime"
              >
                Top
              </a>
            </li>
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="rounded-xs text-[0.9rem] text-cream/75 transition-colors hover:text-lime"
                >
                  {section.nav}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-cream/55">
            About this demo
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li>
              <Link
                href="/demo"
                className="group inline-flex items-center gap-1.5 rounded-xs text-[0.9rem] text-cream/75 transition-colors hover:text-lime"
              >
                Every block on its own
                <ArrowUpRight
                  className="size-3.5 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
            {others.map((item) => (
              <li key={item.kit}>
                <Link
                  href={`/preview/${item.kit}`}
                  className="group inline-flex items-center gap-1.5 rounded-xs text-[0.9rem] text-cream/75 transition-colors hover:text-lime"
                >
                  The {kitById(item.kit).name} demo site
                  <ArrowUpRight
                    className="size-3.5 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-5xl flex-col gap-3 border-t border-ink-line pt-6 @xl:flex-row @xl:items-center @xl:justify-between">
        {/* /60, not /50: the styles' ink values are lighter than the house's, and
            cream at 50% over Bloom's plum lands at 4.49 against a 4.5 requirement. */}
        <p className="text-[0.8rem] leading-relaxed text-cream/60">
          {site.brand} is a fictional client. Names, figures and testimonials on this page are
          invented for the demo.
        </p>
        <Link
          href="/"
          className="shrink-0 rounded-xs text-[0.8rem] font-semibold text-cream/70 underline decoration-cream/30 decoration-2 underline-offset-4 transition-colors hover:text-lime"
        >
          Built with Gitwork Launch Kit
        </Link>
      </div>
    </footer>
  );
}
