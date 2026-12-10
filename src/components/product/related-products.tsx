import Link from "next/link";

import { toCardData } from "@/components/products/card-data";
import { ProductCard } from "@/components/products/product-card";
import { LinkArrow } from "@/components/ui/link-arrow";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { catalogue, getFamilyNeighbours, type CatalogueEntry } from "@/content/catalogue";
import { routes } from "@/content/routes";
import { revealDelay } from "@/lib/motion";

export function RelatedProducts({ entry }: { entry: CatalogueEntry }) {
  const { product, family } = entry;
  const titleId = `${product.slug}-related-title`;
  const related = getFamilyNeighbours(entry, 4);
  const total = catalogue[entry.familyIndex].entries.length;

  return (
    <section
      aria-labelledby={titleId}
      className="bg-canvas pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24 pointer-coarse:content-auto"
    >
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
          <div>
            <Eyebrow className="reveal">{family.name}</Eyebrow>
            <h2
              id={titleId}
              className="reveal mt-5 type-h2 text-balance text-ink-950"
              style={revealDelay(60)}
            >
              More from the family.
            </h2>
          </div>
          <Link
            href={routes.productFamily(family.slug)}
            className="reveal group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-700 transition-colors hover:text-ink-950 sm:pb-2"
            style={revealDelay(120)}
          >
            All {total} in {family.shortName}
            <LinkArrow direction="forward" group="link" />
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {related.map((item, index) => (
            <li key={item.product.slug} className="reveal" style={revealDelay(index * 90)}>
              <ProductCard
                product={toCardData(item)}
                sizes="(min-width: 1376px) 19rem, (min-width: 1024px) 22vw, 46vw"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
