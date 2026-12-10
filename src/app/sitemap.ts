import type { MetadataRoute } from "next";

import { catalogue } from "@/content/catalogue";
import { industryPages } from "@/content/industry-pages";
import { routes } from "@/content/routes";
import { absoluteUrl } from "@/lib/metadata";

type SitemapEntry = MetadataRoute.Sitemap[number];

const CONTENT_REVISED = "2026-12-09";

const entry = (
  path: string,
  priority: number,
  options: Partial<SitemapEntry> = {},
): SitemapEntry => ({
  url: absoluteUrl(path),
  lastModified: CONTENT_REVISED,
  changeFrequency: "monthly",
  priority,
  ...options,
});

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry(routes.home, 1),
    entry(routes.products, 0.9),
    ...catalogue.flatMap((chapter) =>
      chapter.entries.map(({ product }) =>
        entry(routes.product(product.slug), 0.8, { images: [absoluteUrl(product.image.src)] }),
      ),
    ),
    entry(routes.industries, 0.9),
    ...industryPages.map((page) => entry(routes.industry(page.slug), 0.85)),
    entry(routes.projects, 0.8),
    entry(routes.about, 0.7, { changeFrequency: "yearly" }),
    entry(routes.contact, 0.7, { changeFrequency: "yearly" }),
  ];
}
