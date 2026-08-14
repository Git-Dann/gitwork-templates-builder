import type { MetadataRoute } from "next";

import { kitSiteList } from "@/lib/kit-sites";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/demo`, changeFrequency: "monthly", priority: 0.8 },
    // /case and /builder are deliberately noindex, so they stay out of here —
    // a sitemap entry for a page you have told robots to ignore is a
    // contradiction search engines report back to you as an error.
    ...kitSiteList.map((kit) => ({
      url: `${site.url}/preview/${kit.kit}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
