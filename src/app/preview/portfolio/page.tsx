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
        // Each card now carries its own case-study URL in content, rather than
        // the page handing the whole grid one destination. The defaults point at
        // this page's own case-study header, so the cards still land there.
        "portfolio-grid": ProjectGridBlock,
        "portfolio-process": ProcessBlock,
        "portfolio-availability": AvailabilityBlock,
        "portfolio-contact": ContactBlock,
      }}
    />
  );
}
