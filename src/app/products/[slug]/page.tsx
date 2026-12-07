import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductHero } from "@/components/product/product-hero";
import { ProductOverview } from "@/components/product/product-overview";
import { ProductSystem } from "@/components/product/product-system";
import { RelatedProducts } from "@/components/product/related-products";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { catalogue, getCatalogueEntry } from "@/content/catalogue";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";
import { getPlacement } from "@/content/systems";

/**
 * Every product page is prerendered whole, so a visit paints the finished page and product links
 * (`prefetch`) load it outright. The page reads its slug at the top because all of it depends on the
 * product: there is no shared shell worth showing first. A slug outside the catalogue waits for its
 * result instead of streaming a shell, so it is answered with a real 404.
 */
export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return catalogue.flatMap((chapter) =>
    chapter.entries.map((entry) => ({ slug: entry.product.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = getCatalogueEntry(slug);
  // The not-found screen's title (Next.js adds noindex to it).
  if (!entry) return { title: "Product not found" };

  const { product } = entry;
  const description = `${product.summary} Designed and manufactured in Pakistan by ${site.name}.`;
  const image = {
    url: product.image.src,
    width: product.image.width,
    height: product.image.height,
    alt: product.imageAlt,
  };
  return {
    title: product.name,
    description,
    alternates: { canonical: routes.product(slug) },
    openGraph: {
      type: "website",
      url: routes.product(slug),
      siteName: site.name,
      locale: "en_PK",
      title: product.name,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: product.name, description, images: [image.url] },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const entry = getCatalogueEntry(slug);
  if (!entry) notFound();

  const { product, family } = entry;
  const placement = getPlacement(slug);
  const pageUrl = `${site.url}${routes.product(slug)}`;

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
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Products",
                  item: `${site.url}${routes.products}`,
                },
                { "@type": "ListItem", position: 3, name: product.name, item: pageUrl },
              ],
            },
            {
              "@type": "Product",
              "@id": `${pageUrl}#product`,
              url: pageUrl,
              name: product.name,
              description: product.description,
              image: `${site.url}${product.image.src}`,
              category: family.name,
              brand: { "@type": "Brand", name: site.shortName },
              manufacturer: { "@id": `${site.url}/#organization` },
              additionalProperty: product.specs.map((spec) => ({
                "@type": "PropertyValue",
                name: spec.label,
                value: spec.value,
              })),
            },
          ],
        }}
      />
      <ProductHero entry={entry} placement={placement} />
      <ProductOverview entry={entry} placement={placement} />
      {placement ? <ProductSystem entry={entry} placement={placement} /> : null}
      <RelatedProducts entry={entry} />
      <ContactCta titleId={`${slug}-cta-title`} />
      <RevealObserver />
    </>
  );
}
