import { agendaBlock } from "@/components/blocks/marketing/agenda-block";
import { announcementHeroBlock } from "@/components/blocks/marketing/announcement-hero-block";
import { faqBlock } from "@/components/blocks/marketing/faq-block";
import { newsletterBlock } from "@/components/blocks/marketing/newsletter-block";
import { speakersBlock } from "@/components/blocks/marketing/speakers-block";
import { sponsorsBlock } from "@/components/blocks/marketing/sponsors-block";
import { statsBandBlock } from "@/components/blocks/marketing/stats-band-block";
import { testimonialWallBlock } from "@/components/blocks/marketing/testimonial-wall-block";
import { availabilityBlock } from "@/components/blocks/portfolio/availability-block";
import { caseStudyHeaderBlock } from "@/components/blocks/portfolio/case-study-header-block";
import { contactBlock } from "@/components/blocks/portfolio/contact-block";
import { processBlock } from "@/components/blocks/portfolio/process-block";
import { projectGridBlock } from "@/components/blocks/portfolio/project-grid-block";
import { pullQuoteBlock } from "@/components/blocks/portfolio/pull-quote-block";
import { comparisonBlock } from "@/components/blocks/saas/comparison-block";
import { ctaBandBlock } from "@/components/blocks/saas/cta-band-block";
import { featureGridBlock } from "@/components/blocks/saas/feature-grid-block";
import { logoWallBlock } from "@/components/blocks/saas/logo-wall-block";
import { pricingBlock } from "@/components/blocks/saas/pricing-block";
import { saasHeroBlock } from "@/components/blocks/saas/saas-hero-block";
import { spotlightBlock } from "@/components/blocks/saas/spotlight-block";
import { stepsBlock } from "@/components/blocks/saas/steps-block";
import { siteFooterBlock } from "@/components/blocks/shared/site-footer-block";
import type { AnyBlockDefinition } from "@/lib/blocks/types";

/**
 * Every block, all of them taking content as props.
 *
 * This list is the migration's test surface: `blocks.spec.ts` iterates it, so a
 * block cannot be added here without its schema, its defaults and every one of
 * its variants being checked. That is deliberate — the alternative is a
 * definition that type-checks and renders nothing, which is exactly the failure
 * a CMS is worst at surfacing.
 *
 * Twenty-three definitions against the twenty-two in
 * `components/demo/registry.ts`, and the extra one is the site footer: it is
 * chrome the demo gallery has no card for, not a block anybody drops into a page.
 * The two lists have otherwise converged, and this one is the authority.
 */
export const blockDefinitions = [
  featureGridBlock,
  logoWallBlock,
  siteFooterBlock,
  statsBandBlock,
  pullQuoteBlock,
  stepsBlock,
  sponsorsBlock,
  availabilityBlock,
  caseStudyHeaderBlock,
  processBlock,
  testimonialWallBlock,
  speakersBlock,
  faqBlock,
  agendaBlock,
  newsletterBlock,
  contactBlock,
  comparisonBlock,
  pricingBlock,
  spotlightBlock,
  projectGridBlock,
  saasHeroBlock,
  announcementHeroBlock,
  ctaBandBlock,
] as const satisfies readonly AnyBlockDefinition[];

export type BlockDefinitionId = (typeof blockDefinitions)[number]["id"];

export function definitionById(id: string): AnyBlockDefinition | undefined {
  return blockDefinitions.find((block) => block.id === id);
}

/** Every combination of every variant axis, for tests and for the editor's preview. */
export function variantCombinations(
  definition: AnyBlockDefinition,
): Record<string, string | number>[] {
  const axes = Object.entries(definition.variants);
  if (!axes.length) return [{}];

  return axes.reduce<Record<string, string | number>[]>(
    (acc, [key, axis]) =>
      acc.flatMap((partial) => axis.options.map((option) => ({ ...partial, [key]: option }))),
    [{}],
  );
}
