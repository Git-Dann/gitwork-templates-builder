import type { Metadata } from "next";

import { AnnouncementHeroBlock } from "@/components/blocks/marketing/announcement-hero-block";
import { FaqBlock } from "@/components/blocks/marketing/faq-block";
import { NewsletterBlock } from "@/components/blocks/marketing/newsletter-block";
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
        "marketing-announcement": AnnouncementHeroBlock,
        "marketing-testimonials": TestimonialWallBlock,
        "marketing-faq": FaqBlock,
        "marketing-newsletter": NewsletterBlock,
      }}
    />
  );
}
