import type { KitId } from "@/lib/kits";

/**
 * The demo sites: what a whole page assembled out of a kit's blocks looks like.
 *
 * The block gallery at /demo answers "does this component work". It cannot
 * answer "does the kit make a site", because a block in a browser frame with a
 * label above it is obviously a specimen. So each kit also gets a complete page
 * at /preview/<kit>, dressed as a fictional client, with its own header, its own
 * nav, its own footer, and the kit's blocks stacked in the order that kit is
 * actually used in.
 *
 * Two rules hold this honest, and they are the reason the shape below looks the
 * way it does:
 *
 *   1. Every link inside a demo site goes somewhere real. The nav and footer link
 *      to sections *on that page* — which is why sections carry ids and nav
 *      labels here rather than a free list of plausible-looking menu items.
 *   2. Nothing pretends to be a real company. The brands are invented, the
 *      preview bar says so, and the footer repeats it.
 *
 * Metadata only, no component references — this module is imported by the
 * sitemap and by server components.
 */

export type KitSiteSection = {
  /** Block id, matching the demo registry. */
  block: string;
  /** Anchor id on the assembled page. The site's own nav points at these. */
  id: string;
  /** Nav label. Omitted for the opening section, which the wordmark links to. */
  nav?: string;
};

export type KitSite = {
  kit: KitId;
  /** Invented client this preview is dressed as. */
  brand: string;
  /** Single character for the brand mark. */
  initial: string;
  /** What kind of site this is, shown in the preview bar. */
  kind: string;
  /** Page <title> and description for the preview route. */
  title: string;
  description: string;
  /** One line of orientation above the fold, in Gitwork's voice, not the brand's. */
  note: string;
  /** Surface classes, so each demo site reads as a different client's site. */
  header: string;
  footer: string;
  /** The brand mark's fill, on both surfaces. */
  mark: string;
  cta: {
    label: string;
    href: string;
    variant: "primary" | "lime" | "coral" | "outlineLight";
  };
  sections: KitSiteSection[];
  /** Footer standfirst, in the brand's voice. */
  footerBlurb: string;
};

export const kitSites: Record<KitId, KitSite> = {
  saas: {
    kit: "saas",
    brand: "Northwind",
    initial: "N",
    kind: "SaaS product site",
    title: "Northwind — the SaaS kit as a whole site",
    description:
      "A complete product site assembled from the Launch Kit SaaS blocks: metric hero, feature grid, pricing with a billing switch, and a plan comparison. Fictional brand, real components.",
    note: "A whole product site built from the SaaS kit — eight blocks, one page, nothing faked.",
    header: "border-ink-line bg-ink text-cream on-ink",
    footer: "bg-ink text-cream on-ink",
    mark: "bg-lime text-ink",
    cta: { label: "Start a trial", href: "#pricing", variant: "lime" },
    sections: [
      { block: "saas-hero", id: "top" },
      { block: "saas-logos", id: "customers" },
      { block: "saas-features", id: "features", nav: "Features" },
      { block: "saas-spotlight", id: "platform", nav: "Platform" },
      { block: "saas-steps", id: "how", nav: "How it works" },
      { block: "saas-pricing", id: "pricing", nav: "Pricing" },
      { block: "saas-comparison", id: "compare", nav: "Compare" },
      { block: "saas-cta", id: "start" },
    ],
    footerBlurb:
      "Northwind builds and hosts product sites straight from your repo. No pipeline to maintain.",
  },
  portfolio: {
    kit: "portfolio",
    brand: "Ellis Hart",
    initial: "E",
    kind: "Portfolio and case-study site",
    title: "Ellis Hart — the Portfolio kit as a whole site",
    description:
      "A complete studio site assembled from the Launch Kit Portfolio blocks: case-study opener, filterable work grid, and an availability strip. Fictional studio, real components.",
    note: "A studio's case-study page built from the Portfolio kit — six blocks, one page.",
    header: "border-ink/15 bg-cream text-ink",
    footer: "bg-ink text-cream on-ink",
    mark: "bg-coral text-ink",
    cta: { label: "Start a project", href: "#contact", variant: "primary" },
    sections: [
      { block: "portfolio-case-study", id: "top" },
      { block: "portfolio-quote", id: "outcome" },
      { block: "portfolio-grid", id: "work", nav: "Work" },
      { block: "portfolio-process", id: "process", nav: "Process" },
      { block: "portfolio-availability", id: "about", nav: "About" },
      { block: "portfolio-contact", id: "contact", nav: "Contact" },
    ],
    footerBlurb:
      "Design and build for people who make physical things. Fifteen years, mostly one project at a time.",
  },
  marketing: {
    kit: "marketing",
    brand: "Frontier",
    initial: "F",
    kind: "Event and campaign site",
    title: "Frontier — the Marketing kit as a whole site",
    description:
      "A complete event site assembled from the Launch Kit Marketing blocks: announcement hero, testimonial wall, FAQ accordion and newsletter capture. Fictional conference, real components.",
    note: "An event site built from the Marketing kit — eight blocks, one page, all of it interactive.",
    header: "border-ink bg-lime text-ink",
    footer: "bg-ink text-cream on-ink",
    mark: "bg-ink text-lime",
    cta: { label: "Get a ticket", href: "#top", variant: "primary" },
    sections: [
      { block: "marketing-announcement", id: "top" },
      { block: "marketing-stats", id: "numbers" },
      { block: "marketing-speakers", id: "speakers", nav: "Speakers" },
      { block: "marketing-agenda", id: "agenda", nav: "Agenda" },
      { block: "marketing-testimonials", id: "voices", nav: "Who comes" },
      { block: "marketing-faq", id: "faq", nav: "FAQ" },
      { block: "marketing-sponsors", id: "sponsors" },
      { block: "marketing-newsletter", id: "updates", nav: "Updates" },
    ],
    footerBlurb:
      "One day, eight talks, no panels. Leeds, every November since 2024. Everything recorded and released free.",
  },
};

export const kitSiteList = Object.values(kitSites);

/** Sections that appear in a demo site's own nav. */
export const navSections = (site: KitSite) =>
  site.sections.filter((section): section is KitSiteSection & { nav: string } =>
    Boolean(section.nav),
  );
