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
};

/**
 * Metadata only — deliberately no component references, so this module stays
 * importable from a server component without dragging every block into it. The
 * components live in block-components.tsx and are code-split per block.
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
  },
  {
    id: "saas-features",
    kit: "saas",
    name: "Feature grid",
    summary: "Six features that go one, two, then three across as the block widens.",
    componentName: "FeatureGridBlock",
    path: "src/components/blocks/saas/feature-grid-block.tsx",
    interactions: ["Switch the device toggle to watch the columns collapse"],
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
  },

  {
    id: "saas-logos",
    kit: "saas",
    name: "Logo wall",
    summary: "Customer strip with the wordmarks set in type rather than fetched as files.",
    componentName: "LogoWallBlock",
    path: "src/components/blocks/saas/logo-wall-block.tsx",
    interactions: ["Cells lift out of the grid on hover", "No image requests at all"],
    caveat:
      "Client names are invented and the strip says so. A real build swaps the type for supplied logo files in an img.",
  },
  {
    id: "saas-spotlight",
    kit: "saas",
    name: "Feature spotlight",
    summary: "Three capabilities behind a segmented control, each with its own drawn panel.",
    componentName: "SpotlightBlock",
    path: "src/components/blocks/saas/spotlight-block.tsx",
    interactions: [
      "Switch Deploys / Vitals / Access — the copy, the list and the panel all change",
      "Buttons report aria-pressed and the panel is a polite live region",
    ],
    caveat: "The panels are drawn with divs and inline SVG, not screenshots of a real product.",
  },
  {
    id: "saas-steps",
    kit: "saas",
    name: "Three steps",
    summary: "Numbered onboarding sequence with a duration against each step.",
    componentName: "StepsBlock",
    path: "src/components/blocks/saas/steps-block.tsx",
    interactions: ["An ordered list, so it still reads as a sequence with CSS off"],
  },
  {
    id: "saas-cta",
    kit: "saas",
    name: "Closing CTA band",
    summary: "Full-width sign-off with two CTAs and the offset decorative blocks.",
    componentName: "CtaBandBlock",
    path: "src/components/blocks/saas/cta-band-block.tsx",
    interactions: ["Takes optional hrefs — a real page passes them, a specimen doesn't"],
    caveat:
      "With no hrefs the CTAs are plain buttons. Nothing here pretends to start a signup that doesn't exist.",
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
      "Cards are real links to the case study, and lift on hover",
    ],
    caveat:
      "Thumbnails are CSS gradients with an SVG motif. A real build swaps them for next/image.",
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
  },

  {
    id: "portfolio-quote",
    kit: "portfolio",
    name: "Client pull quote",
    summary: "Oversized quote on coral with the three outcome figures under it.",
    componentName: "PullQuoteBlock",
    path: "src/components/blocks/portfolio/pull-quote-block.tsx",
    interactions: ["figure/blockquote/figcaption, so the attribution belongs to the quote"],
    caveat: "The client, the quote and the figures are invented.",
  },
  {
    id: "portfolio-process",
    kit: "portfolio",
    name: "Process",
    summary: "Four phases, each with a duration and what the client has to supply.",
    componentName: "ProcessBlock",
    path: "src/components/blocks/portfolio/process-block.tsx",
    interactions: [
      "An ordered list — the sequence is the content",
      "Reflows from one column to three as the block widens",
    ],
  },
  {
    id: "portfolio-contact",
    kit: "portfolio",
    name: "Enquiry form",
    summary: "Name, email, budget radios and a brief, with real validation.",
    componentName: "ContactBlock",
    path: "src/components/blocks/portfolio/contact-block.tsx",
    interactions: [
      "Submit it empty — three errors appear, each tied to its own field",
      "Submit it filled — the tick animation plays once",
      "Budget is a radio group, so it is arrow-key operable",
    ],
    caveat:
      "Validation only. There is no inbox behind the demo and the success state says the enquiry went nowhere.",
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
  },
  {
    id: "marketing-stats",
    kit: "marketing",
    name: "Figures band",
    summary: "Four numbers at display size, for directly under a hero.",
    componentName: "StatsBandBlock",
    path: "src/components/blocks/marketing/stats-band-block.tsx",
    interactions: ["A definition list, so each figure is bound to what it measures"],
    caveat: "The figures describe a fictional event.",
  },
  {
    id: "marketing-speakers",
    kit: "marketing",
    name: "Speaker cards",
    summary: "Six people with initial-based avatars and their talk titles.",
    componentName: "SpeakersBlock",
    path: "src/components/blocks/marketing/speakers-block.tsx",
    interactions: ["Cards lift on hover", "One, two, then three across as the block widens"],
    caveat: "Speakers and talk titles are invented, and the block labels them as placeholders.",
  },
  {
    id: "marketing-agenda",
    kit: "marketing",
    name: "Agenda",
    summary: "A day's schedule with a whole-day / talks-only switch.",
    componentName: "AgendaBlock",
    path: "src/components/blocks/marketing/agenda-block.tsx",
    interactions: [
      "Switch to Talks only — the list is rebuilt, not hidden with CSS",
      "The count above it updates with the filter",
      "Every time is a machine-readable <time> element",
    ],
  },
  {
    id: "marketing-sponsors",
    kit: "marketing",
    name: "Sponsor tiers",
    summary: "Three tiers, with the type scale carrying the hierarchy.",
    componentName: "SponsorsBlock",
    path: "src/components/blocks/marketing/sponsors-block.tsx",
    interactions: ["Marks lift on hover", "Wraps rather than scrolling at any width"],
    caveat: "Sponsor names are invented, as the block says underneath them.",
  },
];

export const blocksForKit = (kit: KitId) => blocks.filter((block) => block.kit === kit);

export const blockById = (id: string) => blocks.find((block) => block.id === id);
