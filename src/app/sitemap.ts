import type { MetadataRoute } from "next";

import { kitSiteList } from "@/lib/kit-sites";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/demo`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/case`, changeFrequency: "monthly", priority: 0.6 },
    ...kitSiteList.map((kit) => ({
      url: `${site.url}/preview/${kit.kit}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
