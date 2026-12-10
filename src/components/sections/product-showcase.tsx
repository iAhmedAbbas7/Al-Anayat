import { toProductLink } from "@/components/products/card-data";
import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container, SectionIntro } from "@/components/ui/primitives";
import { routes } from "@/content/routes";
import {
  getProduct,
  getProductsByFamily,
  productFamilies,
  productIndustryNames,
  productLeadSpec,
  products,
  type ProductSlug,
} from "@/content/products";
import type { ProductFamilySlug } from "@/content/types";

import { ProductRangeScroller, type RangeFamily } from "./product-range-scroller";

const FEATURED: Record<ProductFamilySlug, readonly ProductSlug[]> = {
  "air-handling": [
    "air-washer",
    "housing-type-package-ac",
    "air-tight-steel-doors",
    "weaving-diffuser",
  ],
  fans: ["radial-fan", "radial-fan-comber", "carbon-hybrid-fibre-fan", "material-transport-fan"],
  filtration: [
    "rotary-air-filter",
    "fibre-compactor",
    "housing-type-package-filter",
    "rotary-water-filter",
  ],
  controls: ["automation-panel", "hmi", "electrical-panel", "humidity-control"],
};

export function ProductShowcase() {
  const families: RangeFamily[] = productFamilies.map((family) => ({
    slug: family.slug,
    name: family.name,
    summary: family.summary,
    count: getProductsByFamily(family.slug).length,
    href: routes.productFamily(family.slug),
    products: FEATURED[family.slug].map((slug) => {
      const product = getProduct(slug);
      return {
        ...toProductLink(product),
        specs: [
          productLeadSpec(product),
          { label: "Used in", value: productIndustryNames(product) },
        ],
      };
    }),
  }));

  return (
    <section
      aria-labelledby="products-title"
      className="relative isolate border-b border-white/10 bg-ink-950 py-20 text-white sm:py-24 lg:py-32"
    >
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_70%_45%_at_50%_0%,black,transparent)]" />
        <div className="absolute -top-40 left-1/2 size-224 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_65%)]" />
      </div>
      <Container>
        <SectionIntro
          id="products-title"
          tone="dark"
          eyebrow="Product range"
          title="Engineered in-house. Proven on the mill floor."
          delay={0}
          action={
            <ButtonLink href={routes.products} variant="outlineDark">
              Browse the full catalogue
              <LinkArrow direction="forward" />
            </ButtonLink>
          }
        >
          {products.length} products across four engineering families — every one designed and
          manufactured by Al-Anayat.
        </SectionIntro>
        <ProductRangeScroller families={families} />
      </Container>
    </section>
  );
}
