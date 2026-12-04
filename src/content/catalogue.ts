import { getProduct, getProductsByFamily, productFamilies, type ProductSlug } from "./products";
import type { Product, ProductFamily, ProductFamilySlug } from "./types";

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

export interface CatalogueEntry {
  readonly product: Product;
  readonly family: ProductFamily;
  /** Position of the family in the catalogue (0-based). */
  readonly familyIndex: number;
  /** Position inside the family (0-based). */
  readonly position: number;
  /** Stable catalogue reference, e.g. "02.03" (family . position). */
  readonly code: string;
}

export interface CatalogueChapter {
  readonly family: ProductFamily;
  readonly index: number;
  readonly entries: readonly CatalogueEntry[];
}

const pad = (value: number) => String(value).padStart(2, "0");

/** The catalogue in reading order: families, then products in their curated order. */
export const catalogue: readonly CatalogueChapter[] = productFamilies.map((family, index) => {
  const curated = ORDER[family.slug].map((slug) => getProduct(slug));
  const remaining = getProductsByFamily(family.slug).filter((product) => !curated.includes(product));
  return {
    family,
    index,
    entries: [...curated, ...remaining].map((product, position) => ({
      product,
      family,
      familyIndex: index,
      position,
      code: `${pad(index + 1)}.${pad(position + 1)}`,
    })),
  };
});

const entryIndex = new Map<string, CatalogueEntry>(
  catalogue.flatMap((chapter) => chapter.entries.map((entry) => [entry.product.slug, entry] as const)),
);

export function getCatalogueEntry(slug: string): CatalogueEntry | undefined {
  return entryIndex.get(slug);
}

/** The family's other products, starting after the given one and wrapping round. */
export function getFamilyNeighbours(entry: CatalogueEntry, count: number): readonly CatalogueEntry[] {
  const { entries } = catalogue[entry.familyIndex];
  return Array.from({ length: Math.min(count, entries.length - 1) }, (_, offset) => {
    return entries[(entry.position + offset + 1) % entries.length];
  });
}
