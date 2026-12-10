import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { Catalogue } from "@/components/products/catalogue";
import { CatalogueHero } from "@/components/products/catalogue-hero";
import { SystemMap } from "@/components/products/system-map";
import { ContactCta } from "@/components/sections/contact-cta";
import { itemList, organization, webPageGraph } from "@/components/seo/json-ld";
import { pages } from "@/content/pages";
import { products } from "@/content/products";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(pages.products, routes.products);

export default function ProductsPage() {
  return (
    <PageShell
      graph={webPageGraph(
        "CollectionPage",
        pages.products,
        [{ name: "Products", path: routes.products }],
        {
          about: organization,
          mainEntity: itemList(
            products.map((product) => ({
              name: product.name,
              path: routes.product(product.slug),
            })),
          ),
        },
      )}
    >
      <CatalogueHero />
      <Catalogue />
      <SystemMap />
      <ContactCta titleId="products-cta-title" />
    </PageShell>
  );
}
