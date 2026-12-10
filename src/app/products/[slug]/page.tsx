import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { ProductHero } from "@/components/product/product-hero";
import { ProductOverview } from "@/components/product/product-overview";
import { ProductSystem } from "@/components/product/product-system";
import { RelatedProducts } from "@/components/product/related-products";
import { ContactCta } from "@/components/sections/contact-cta";
import { webPageGraph } from "@/components/seo/json-ld";
import { catalogue, getCatalogueEntry } from "@/content/catalogue";
import { detailDescription } from "@/content/pages";
import { routes } from "@/content/routes";
import { getPlacement } from "@/content/systems";
import type { Product } from "@/content/types";
import { absoluteUrl, pageMetadata } from "@/lib/metadata";

export const ensureStatic = "navigation";
export const instant = false;

const productCopy = (product: Product) => ({
  title: product.name,
  description: detailDescription(product.summary),
});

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
  if (!entry) return { title: "Product not found" };

  return pageMetadata(productCopy(entry.product), routes.product(slug));
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const entry = getCatalogueEntry(slug);
  if (!entry) notFound();

  const { product } = entry;
  const placement = getPlacement(slug);

  return (
    <PageShell
      graph={webPageGraph(
        "ItemPage",
        productCopy(product),
        [
          { name: "Products", path: routes.products },
          { name: product.name, path: routes.product(slug) },
        ],
        {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: absoluteUrl(product.image.src),
            width: product.image.width,
            height: product.image.height,
            caption: product.imageAlt,
          },
        },
      )}
    >
      <ProductHero entry={entry} placement={placement} />
      <ProductOverview entry={entry} placement={placement} />
      {placement ? <ProductSystem entry={entry} placement={placement} /> : null}
      <RelatedProducts entry={entry} />
      <ContactCta titleId={`${slug}-cta-title`} />
    </PageShell>
  );
}
