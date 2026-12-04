import type { CatalogueEntry } from "@/content/catalogue";
import { getIndustry } from "@/content/industries";
import { routes } from "@/content/navigation";

import type { ProductCardData } from "./product-card";

/** Shapes a catalogue entry into card data. Server-side, so the content layer stays out of client bundles. */
export function toCardData({ product, code }: CatalogueEntry): ProductCardData {
  // Lead datasheet row: the first published spec, or the key feature when none is published.
  const lead = product.specs[0] ?? { label: "Feature", value: product.highlights[0] };
  return {
    slug: product.slug,
    name: product.name,
    summary: product.summary,
    href: routes.product(product.slug),
    image: product.image,
    imageAlt: product.imageAlt,
    boxed: product.imageTreatment === "boxed",
    maxDisplayWidth: product.maxDisplayWidth,
    code,
    lead: { label: lead.label, value: lead.value },
    usedIn: product.industries.map((slug) => getIndustry(slug).shortName).join(" · "),
  };
}
