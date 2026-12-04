import type { MetadataRoute } from "next";

import { routes } from "@/content/navigation";
import { site } from "@/content/site";

/** Date the site content was last revised. A fixed value keeps the sitemap fully static. */
const CONTENT_REVISED = "2026-12-03";

/** Only routes that exist are listed; add each page here as it is built. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      lastModified: CONTENT_REVISED,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${site.url}${routes.products}`,
      lastModified: CONTENT_REVISED,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
