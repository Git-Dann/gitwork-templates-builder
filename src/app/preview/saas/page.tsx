import type { Metadata } from "next";

import { ComparisonBlock } from "@/components/blocks/saas/comparison-block";
import { FeatureGridBlock } from "@/components/blocks/saas/feature-grid-block";
import { PricingBlock } from "@/components/blocks/saas/pricing-block";
import { SaasHeroBlock } from "@/components/blocks/saas/saas-hero-block";
import { KitSite } from "@/components/preview/kit-site";
import { kitSites } from "@/lib/kit-sites";

const site = kitSites.saas;

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export default function SaasPreviewPage() {
  return (
    <KitSite
      site={site}
      blocks={{
        // The hero's CTA has somewhere real to go on this page: the pricing
        // section below it, which is also where the header's CTA points.
        "saas-hero": ({ headingLevel }) => (
          <SaasHeroBlock headingLevel={headingLevel} primaryHref="#pricing" />
        ),
        "saas-features": FeatureGridBlock,
        "saas-pricing": PricingBlock,
        "saas-comparison": ComparisonBlock,
      }}
    />
  );
}
