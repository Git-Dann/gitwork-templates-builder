import type { Metadata } from "next";

import { ComparisonBlock } from "@/components/blocks/saas/comparison-block";
import { CtaBandBlock } from "@/components/blocks/saas/cta-band-block";
import { FeatureGridBlock } from "@/components/blocks/saas/feature-grid-block";
import { LogoWallBlock } from "@/components/blocks/saas/logo-wall-block";
import { PricingBlock } from "@/components/blocks/saas/pricing-block";
import { SaasHeroBlock } from "@/components/blocks/saas/saas-hero-block";
import { SpotlightBlock } from "@/components/blocks/saas/spotlight-block";
import { StepsBlock } from "@/components/blocks/saas/steps-block";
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
        // The CTA destinations are content now rather than props from this page,
        // because a signup URL belongs to the client and not to the page the block
        // is dropped on. The defaults point at this page's own pricing and
        // comparison sections, which is where they pointed from here.
        "saas-hero": SaasHeroBlock,
        "saas-logos": LogoWallBlock,
        "saas-features": FeatureGridBlock,
        "saas-spotlight": SpotlightBlock,
        "saas-steps": StepsBlock,
        "saas-pricing": PricingBlock,
        "saas-comparison": ComparisonBlock,
        "saas-cta": CtaBandBlock,
      }}
    />
  );
}
