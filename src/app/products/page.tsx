import type { Metadata } from "next";

import { Catalogue } from "@/components/products/catalogue";
import { CatalogueHero } from "@/components/products/catalogue-hero";
import { SystemMap } from "@/components/products/system-map";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { routes } from "@/content/navigation";
import { products } from "@/content/products";
import { site } from "@/content/site";

const title = "Products: Air Washers, Fans & Filtration";
const description = `Explore all ${products.length} Al-Anayat products: air washers and humidification plants, industrial fans, filtration and waste collection systems, and HVAC controls, engineered in Pakistan for textile mills.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.products },
  openGraph: {
    type: "website",
    url: routes.products,
    siteName: site.name,
    locale: "en_PK",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function ProductsPage() {
  const pageUrl = `${site.url}${routes.products}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: site.url },
                { "@type": "ListItem", position: 2, name: "Products", item: pageUrl },
              ],
            },
            {
              "@type": "CollectionPage",
              "@id": `${pageUrl}#webpage`,
              url: pageUrl,
              name: title,
              description,
              isPartOf: { "@id": `${site.url}/#website` },
              about: { "@id": `${site.url}/#organization` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: products.length,
                itemListElement: products.map((product, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: product.name,
                  url: `${site.url}${routes.product(product.slug)}`,
                })),
              },
            },
          ],
        }}
      />
      <CatalogueHero />
      <Catalogue />
      <SystemMap />
      <ContactCta titleId="products-cta-title" />
      {/* Mounted in the page (not the layout) so it only runs once this content has hydrated. */}
      <RevealObserver />
    </>
  );
}
