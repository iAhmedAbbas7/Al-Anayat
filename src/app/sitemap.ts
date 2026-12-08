import type { MetadataRoute } from "next";

import { catalogue } from "@/content/catalogue";
import { industryPages } from "@/content/industry-pages";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

/** Date the site content was last revised. A fixed value keeps the sitemap fully static. */
const CONTENT_REVISED = "2026-12-08";

/** Only finished pages are listed (placeholders are not); add each page here as it is built. */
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
    ...catalogue.flatMap((chapter) =>
      chapter.entries.map(({ product }) => ({
        url: `${site.url}${routes.product(product.slug)}`,
        lastModified: CONTENT_REVISED,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ),
    {
      url: `${site.url}${routes.industries}`,
      lastModified: CONTENT_REVISED,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...industryPages.map((page) => ({
      url: `${site.url}${routes.industry(page.slug)}`,
      lastModified: CONTENT_REVISED,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    {
      url: `${site.url}${routes.projects}`,
      lastModified: CONTENT_REVISED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${site.url}${routes.about}`,
      lastModified: CONTENT_REVISED,
      changeFrequency: "yearly",
      priority: 0.7,
    },
    {
      url: `${site.url}${routes.contact}`,
      lastModified: CONTENT_REVISED,
      changeFrequency: "yearly",
      priority: 0.7,
    },
  ];
}
