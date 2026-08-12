import type { Metadata } from "next";

import { AgendaBlock } from "@/components/blocks/marketing/agenda-block";
import { AnnouncementHeroBlock } from "@/components/blocks/marketing/announcement-hero-block";
import { FaqBlock } from "@/components/blocks/marketing/faq-block";
import { NewsletterBlock } from "@/components/blocks/marketing/newsletter-block";
import { SpeakersBlock } from "@/components/blocks/marketing/speakers-block";
import { SponsorsBlock } from "@/components/blocks/marketing/sponsors-block";
import { StatsBandBlock } from "@/components/blocks/marketing/stats-band-block";
import { TestimonialWallBlock } from "@/components/blocks/marketing/testimonial-wall-block";
import { KitSite } from "@/components/preview/kit-site";
import { kitSites } from "@/lib/kit-sites";

const site = kitSites.marketing;

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export default function MarketingPreviewPage() {
  return (
    <KitSite
      site={site}
      blocks={{
        // "See the line-up" has a line-up to go to on this page.
        "marketing-announcement": ({ headingLevel }) => (
          <AnnouncementHeroBlock headingLevel={headingLevel} lineupHref="#agenda" />
        ),
        "marketing-stats": StatsBandBlock,
        "marketing-speakers": SpeakersBlock,
        "marketing-agenda": AgendaBlock,
        "marketing-testimonials": TestimonialWallBlock,
        "marketing-faq": FaqBlock,
        "marketing-sponsors": SponsorsBlock,
        "marketing-newsletter": NewsletterBlock,
      }}
    />
  );
}
