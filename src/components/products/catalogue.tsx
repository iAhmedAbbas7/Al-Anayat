import { getIndustry, industries } from "@/content/industries";
import { routes } from "@/content/navigation";
import {
  getProduct,
  getProductsByFamily,
  productFamilies,
  type ProductSlug,
} from "@/content/products";
import { site } from "@/content/site";
import type { Product, ProductFamilySlug } from "@/content/types";

import { CatalogueBrowser, type CatalogueFamily, type CatalogueProduct } from "./catalogue-browser";

/**
 * Curated order inside each family, roughly the order in which each product meets the air.
 * Any product not listed here still appears, after the curated ones.
 */
const ORDER: Record<ProductFamilySlug, readonly ProductSlug[]> = {
  "air-handling": [
    "air-washer",
    "housing-type-package-ac",
    "water-supply-pump",
    "spinning-duct",
    "weaving-diffuser",
    "air-baffle-plate",
    "floor-suction-grill",
    "air-damper",
    "air-tight-steel-doors",
  ],
  fans: [
    "axial-fan",
    "carbon-hybrid-fibre-fan",
    "radial-fan",
    "radial-fan-down-direction",
    "radial-fan-comber",
    "btf-fan",
    "material-transport-fan",
    "high-capacity-transport-fan",
  ],
  filtration: [
    "rotary-air-filter",
    "rotary-water-filter",
    "pre-filter-top-suction",
    "fibre-separator-condenser",
    "housing-type-package-filter",
    "dust-collection-system",
    "fibre-compactor",
    "hydraulic-bale-press",
  ],
  controls: ["automation-panel", "aura-5", "hmi", "humidity-control", "electrical-instruments", "electrical-panel"],
};

const pad = (value: number) => String(value).padStart(2, "0");

function toCatalogueProduct(product: Product, code: string): CatalogueProduct {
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
    family: product.family,
    industries: product.industries,
    code,
    lead: { label: lead.label, value: lead.value },
    usedIn: product.industries.map((slug) => getIndustry(slug).shortName).join(" · "),
  };
}

/** Server half of the catalogue: shapes plain, serialisable data for the interactive browser. */
export function Catalogue() {
  const families: CatalogueFamily[] = productFamilies.map(({ slug, name, shortName, summary }) => ({
    slug,
    name,
    shortName,
    summary,
  }));

  const items = productFamilies.flatMap((family, familyIndex) => {
    const curated = ORDER[family.slug].map((slug) => getProduct(slug));
    const remaining = getProductsByFamily(family.slug).filter((product) => !curated.includes(product));
    return [...curated, ...remaining].map((product, index) =>
      toCatalogueProduct(product, `${pad(familyIndex + 1)}.${pad(index + 1)}`),
    );
  });

  return (
    <section aria-label="Product catalogue" className="bg-canvas pb-16 sm:pb-20 lg:pb-24">
      <CatalogueBrowser
        families={families}
        products={items}
        applications={industries.map(({ slug, shortName }) => ({ slug, label: shortName }))}
        help={{ label: site.phones[0].display, href: site.phones[0].href }}
      />
    </section>
  );
}
