"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import type { HeadingLevel } from "@/components/blocks/heading";

/**
 * Block components, code-split one chunk per block.
 *
 * The gallery only ever mounts the active kit's tab, so importing all eleven
 * statically put seven blocks nobody is looking at into the page bundle. Each
 * entry is a `next/dynamic` import instead: the SaaS tab still server-renders
 * for the initial paint, and the Portfolio and Marketing blocks arrive only when
 * someone switches to them.
 *
 * Kept apart from registry.ts so the metadata stays importable from a server
 * component without pulling the components in behind it.
 */
export type BlockComponent = ComponentType<{ headingLevel?: HeadingLevel }>;

export const blockComponents: Record<string, BlockComponent> = {
  "saas-hero": dynamic(() =>
    import("@/components/blocks/saas/saas-hero-block").then((m) => m.SaasHeroBlock),
  ),
  "saas-pricing": dynamic(() =>
    import("@/components/blocks/saas/pricing-block").then((m) => m.PricingBlock),
  ),
  "saas-features": dynamic(() =>
    import("@/components/blocks/saas/feature-grid-block").then((m) => m.FeatureGridBlock),
  ),
  "saas-comparison": dynamic(() =>
    import("@/components/blocks/saas/comparison-block").then((m) => m.ComparisonBlock),
  ),
  "saas-logos": dynamic(() =>
    import("@/components/blocks/saas/logo-wall-block").then((m) => m.LogoWallBlock),
  ),
  "saas-spotlight": dynamic(() =>
    import("@/components/blocks/saas/spotlight-block").then((m) => m.SpotlightBlock),
  ),
  "saas-steps": dynamic(() =>
    import("@/components/blocks/saas/steps-block").then((m) => m.StepsBlock),
  ),
  // Cast for the same reason as the work grid: this block's props are its two
  // optional hrefs, not headingLevel. The gallery wants neither.
  "saas-cta": dynamic(() =>
    import("@/components/blocks/saas/cta-band-block").then((m) => m.CtaBandBlock as BlockComponent),
  ),
  // Cast because this block takes a prop of its own (where a project card links
  // to) rather than headingLevel. The gallery wants the default, which is the
  // portfolio demo site's case study.
  "portfolio-grid": dynamic(() =>
    import("@/components/blocks/portfolio/project-grid-block").then(
      (m) => m.ProjectGridBlock as BlockComponent,
    ),
  ),
  "portfolio-case-study": dynamic(() =>
    import("@/components/blocks/portfolio/case-study-header-block").then(
      (m) => m.CaseStudyHeaderBlock,
    ),
  ),
  "portfolio-availability": dynamic(() =>
    import("@/components/blocks/portfolio/availability-block").then((m) => m.AvailabilityBlock),
  ),
  "portfolio-quote": dynamic(() =>
    import("@/components/blocks/portfolio/pull-quote-block").then((m) => m.PullQuoteBlock),
  ),
  "portfolio-process": dynamic(() =>
    import("@/components/blocks/portfolio/process-block").then((m) => m.ProcessBlock),
  ),
  "portfolio-contact": dynamic(() =>
    import("@/components/blocks/portfolio/contact-block").then((m) => m.ContactBlock),
  ),
  "marketing-announcement": dynamic(() =>
    import("@/components/blocks/marketing/announcement-hero-block").then(
      (m) => m.AnnouncementHeroBlock,
    ),
  ),
  "marketing-faq": dynamic(() =>
    import("@/components/blocks/marketing/faq-block").then((m) => m.FaqBlock),
  ),
  "marketing-testimonials": dynamic(() =>
    import("@/components/blocks/marketing/testimonial-wall-block").then(
      (m) => m.TestimonialWallBlock,
    ),
  ),
  "marketing-newsletter": dynamic(() =>
    import("@/components/blocks/marketing/newsletter-block").then((m) => m.NewsletterBlock),
  ),
  "marketing-stats": dynamic(() =>
    import("@/components/blocks/marketing/stats-band-block").then((m) => m.StatsBandBlock),
  ),
  "marketing-speakers": dynamic(() =>
    import("@/components/blocks/marketing/speakers-block").then((m) => m.SpeakersBlock),
  ),
  "marketing-agenda": dynamic(() =>
    import("@/components/blocks/marketing/agenda-block").then((m) => m.AgendaBlock),
  ),
  "marketing-sponsors": dynamic(() =>
    import("@/components/blocks/marketing/sponsors-block").then((m) => m.SponsorsBlock),
  ),
};
