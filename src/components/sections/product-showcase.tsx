import { ArrowRight } from "lucide-react";

import { ButtonLink, Container, SectionHeading } from "@/components/ui/primitives";
import { getIndustry } from "@/content/industries";
import { routes } from "@/content/navigation";
import {
  getProduct,
  getProductsByFamily,
  productFamilies,
  products,
  type ProductSlug,
} from "@/content/products";
import type { Product, ProductFamilySlug } from "@/content/types";

import { ProductRangeScroller, type RangeFamily, type RangeSpec } from "./product-range-scroller";

/** Curated, ordered selection per family for the homepage. */
const FEATURED: Record<ProductFamilySlug, readonly ProductSlug[]> = {
  "air-handling": ["air-washer", "housing-type-package-ac", "air-tight-steel-doors", "weaving-diffuser"],
  fans: ["radial-fan", "radial-fan-comber", "carbon-hybrid-fibre-fan", "material-transport-fan"],
  filtration: ["rotary-air-filter", "fibre-compactor", "housing-type-package-filter", "rotary-water-filter"],
  controls: ["automation-panel", "hmi", "electrical-panel", "humidity-control"],
};

/** Two datasheet rows: the lead published spec (or key feature), then where the product is used. */
function cardSpecs(product: Product): RangeSpec[] {
  const lead = product.specs[0] ?? { label: "Feature", value: product.highlights[0] };
  return [
    { label: lead.label, value: lead.value },
    { label: "Used in", value: product.industries.map((slug) => getIndustry(slug).shortName).join(" · ") },
  ];
}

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
        slug: product.slug,
        name: product.name,
        summary: product.summary,
        href: routes.product(product.slug),
        image: product.image,
        imageAlt: product.imageAlt,
        maxDisplayWidth: product.maxDisplayWidth,
        specs: cardSpecs(product),
      };
    }),
  }));

  return (
    <section
      aria-labelledby="products-title"
      className="relative isolate border-b border-white/10 bg-ink-950 py-20 text-white sm:py-24 lg:py-32"
    >
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_70%_45%_at_50%_0%,black,transparent)]" />
        <div className="absolute -top-40 left-1/2 size-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_65%)]" />
      </div>
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="products-title"
            tone="dark"
            eyebrow="Product range"
            title="Engineered in-house. Proven on the mill floor."
            className="lg:col-span-7"
          />
          <div className="reveal flex flex-col items-start gap-5 lg:col-span-5 lg:items-end lg:text-right">
            <p className="max-w-md text-pretty text-steel-300">
              {products.length} products across four engineering families — every one designed and
              manufactured by Al-Anayat.
            </p>
            <ButtonLink href={routes.products} variant="outlineDark">
              Browse the full catalogue
              <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5" />
            </ButtonLink>
          </div>
        </div>
        <ProductRangeScroller families={families} />
      </Container>
    </section>
  );
}
