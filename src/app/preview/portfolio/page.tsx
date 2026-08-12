import type { Metadata } from "next";

import { AvailabilityBlock } from "@/components/blocks/portfolio/availability-block";
import { CaseStudyHeaderBlock } from "@/components/blocks/portfolio/case-study-header-block";
import { ContactBlock } from "@/components/blocks/portfolio/contact-block";
import { ProcessBlock } from "@/components/blocks/portfolio/process-block";
import { ProjectGridBlock } from "@/components/blocks/portfolio/project-grid-block";
import { PullQuoteBlock } from "@/components/blocks/portfolio/pull-quote-block";
import { KitSite } from "@/components/preview/kit-site";
import { kitSites } from "@/lib/kit-sites";

const site = kitSites.portfolio;

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export default function PortfolioPreviewPage() {
  return (
    <KitSite
      site={site}
      blocks={{
        "portfolio-case-study": CaseStudyHeaderBlock,
        "portfolio-quote": PullQuoteBlock,
        // The work grid's cards link to a case study. On this page there is one,
        // at the top, so they stay here rather than leaving for it.
        "portfolio-grid": () => <ProjectGridBlock caseStudyHref="#top" />,
        "portfolio-process": ProcessBlock,
        "portfolio-availability": AvailabilityBlock,
        "portfolio-contact": ContactBlock,
      }}
    />
  );
}
