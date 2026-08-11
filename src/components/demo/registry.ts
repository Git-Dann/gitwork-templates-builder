import type { ComponentType } from "react";

import type { HeadingLevel } from "@/components/blocks/heading";

import { ComparisonBlock } from "@/components/blocks/saas/comparison-block";
import { FeatureGridBlock } from "@/components/blocks/saas/feature-grid-block";
import { PricingBlock } from "@/components/blocks/saas/pricing-block";
import { SaasHeroBlock } from "@/components/blocks/saas/saas-hero-block";
import { AvailabilityBlock } from "@/components/blocks/portfolio/availability-block";
import { CaseStudyHeaderBlock } from "@/components/blocks/portfolio/case-study-header-block";
import { ProjectGridBlock } from "@/components/blocks/portfolio/project-grid-block";
import { AnnouncementHeroBlock } from "@/components/blocks/marketing/announcement-hero-block";
import { FaqBlock } from "@/components/blocks/marketing/faq-block";
import { NewsletterBlock } from "@/components/blocks/marketing/newsletter-block";
import { TestimonialWallBlock } from "@/components/blocks/marketing/testimonial-wall-block";
import type { KitId } from "@/lib/kits";

export type BlockMeta = {
  id: string;
  kit: KitId;
  name: string;
  /** One line on what the block is for. */
  summary: string;
  /** Exported component name, used for the copyable import. */
  componentName: string;
  /** Real path in this repository. */
  path: string;
  /** What genuinely works when you click it, in plain language. */
  interactions: string[];
  /** Anything the demo deliberately does not do. Shown in the dialog. */
  caveat?: string;
  Component: ComponentType<{ headingLevel?: HeadingLevel }>;
};

/**
 * The demo gallery renders these components directly — the same files a kit
 * would import. Nothing here is a screenshot or a mock.
 *
 * Every block is laid out with container queries rather than viewport
 * breakpoints, which is what lets the device toggle actually reflow them.
 */
export const blocks: BlockMeta[] = [
  {
    id: "saas-hero",
    kit: "saas",
    name: "Metric hero",
    summary: "Headline, dual CTA and a live-looking metric row with an inline chart.",
    componentName: "SaasHeroBlock",
    path: "src/components/blocks/saas/saas-hero-block.tsx",
    interactions: ["Buttons are real and focusable", "Chart is drawn from data, not an image"],
    caveat: "The CTAs have no destination in the demo — a kit points them at signup.",
    Component: SaasHeroBlock,
  },
  {
    id: "saas-pricing",
    kit: "saas",
    name: "Pricing table",
    summary: "Three tiers with a monthly/annual switch and a highlighted plan.",
    componentName: "PricingBlock",
    path: "src/components/blocks/saas/pricing-block.tsx",
    interactions: [
      "Switch Monthly/Annual — every price recalculates",
      "Segmented control is keyboard operable and reports aria-pressed",
    ],
    Component: PricingBlock,
  },
  {
    id: "saas-features",
    kit: "saas",
    name: "Feature grid",
    summary: "Six features that go one, two, then three across as the block widens.",
    componentName: "FeatureGridBlock",
    path: "src/components/blocks/saas/feature-grid-block.tsx",
    interactions: ["Switch the device toggle to watch the columns collapse"],
    Component: FeatureGridBlock,
  },
  {
    id: "saas-comparison",
    kit: "saas",
    name: "Comparison table",
    summary: "Plan-by-plan table with a sticky first column and contained scrolling.",
    componentName: "ComparisonBlock",
    path: "src/components/blocks/saas/comparison-block.tsx",
    interactions: [
      "Scroll the table sideways on mobile — the page never moves with it",
      "Tick and dash cells carry screen-reader text",
    ],
    Component: ComparisonBlock,
  },

  {
    id: "portfolio-grid",
    kit: "portfolio",
    name: "Project grid",
    summary: "Filterable work grid with generated thumbnail art.",
    componentName: "ProjectGridBlock",
    path: "src/components/blocks/portfolio/project-grid-block.tsx",
    interactions: [
      "Filter by discipline — the grid and the count both update",
      "Cards lift on hover and are keyboard reachable",
    ],
    caveat:
      "Thumbnails are CSS gradients with an SVG motif. A real build swaps them for next/image.",
    Component: ProjectGridBlock,
  },
  {
    id: "portfolio-case-study",
    kit: "portfolio",
    name: "Case-study header",
    summary: "Long-form opener with client metadata and outcome figures.",
    componentName: "CaseStudyHeaderBlock",
    path: "src/components/blocks/portfolio/case-study-header-block.tsx",
    interactions: ["Metadata is a definition list, so it reads as term-and-value"],
    caveat: "Client name and figures are invented for the demo.",
    Component: CaseStudyHeaderBlock,
  },
  {
    id: "portfolio-availability",
    kit: "portfolio",
    name: "Availability strip",
    summary: "About copy, a services list and a status pill driven by one constant.",
    componentName: "AvailabilityBlock",
    path: "src/components/blocks/portfolio/availability-block.tsx",
    interactions: [
      "Status pill flips between available and booked from a single flag",
      "The email CTA is a real mailto link",
    ],
    Component: AvailabilityBlock,
  },

  {
    id: "marketing-announcement",
    kit: "marketing",
    name: "Announcement hero",
    summary: "Event or launch opener with date, location and ticket CTA.",
    componentName: "AnnouncementHeroBlock",
    path: "src/components/blocks/marketing/announcement-hero-block.tsx",
    interactions: ["Date is a machine-readable <time> element"],
    caveat: "The event is fictional.",
    Component: AnnouncementHeroBlock,
  },
  {
    id: "marketing-faq",
    kit: "marketing",
    name: "FAQ accordion",
    summary: "Five disclosures, one open at a time.",
    componentName: "FaqBlock",
    path: "src/components/blocks/marketing/faq-block.tsx",
    interactions: [
      "Tab to a question and press Enter or Space",
      "Panels stay in the DOM so browser find-in-page still works",
    ],
    Component: FaqBlock,
  },
  {
    id: "marketing-testimonials",
    kit: "marketing",
    name: "Testimonial wall",
    summary: "Four quotes with initial-based avatars — no image requests.",
    componentName: "TestimonialWallBlock",
    path: "src/components/blocks/marketing/testimonial-wall-block.tsx",
    interactions: ["Quotes use figure/blockquote/figcaption, so attribution is associated"],
    caveat: "Names and quotes are illustrative.",
    Component: TestimonialWallBlock,
  },
  {
    id: "marketing-newsletter",
    kit: "marketing",
    name: "Newsletter capture",
    summary: "Email field with inline validation and an animated success state.",
    componentName: "NewsletterBlock",
    path: "src/components/blocks/marketing/newsletter-block.tsx",
    interactions: [
      "Submit an invalid address — the error is announced and tied to the input",
      "Submit a valid one — the tick animation plays once",
    ],
    caveat:
      "Validation only. There is no mailing list behind the demo and the block says so on success.",
    Component: NewsletterBlock,
  },
];

export const blocksForKit = (kit: KitId) => blocks.filter((block) => block.kit === kit);
