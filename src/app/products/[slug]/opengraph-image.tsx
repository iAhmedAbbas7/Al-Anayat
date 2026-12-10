import { notFound } from "next/navigation";

import { catalogue, getCatalogueEntry } from "@/content/catalogue";
import {
  renderShareImage,
  shareImageAlt,
  shareImageContentType,
  shareImageSize,
} from "@/lib/share-image";

export const alt = shareImageAlt("product overview with photograph");
export const size = shareImageSize;
export const contentType = shareImageContentType;

export function generateStaticParams() {
  return catalogue.flatMap((chapter) =>
    chapter.entries.map((entry) => ({ slug: entry.product.slug })),
  );
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getCatalogueEntry(slug);
  if (!entry) notFound();

  const { product, family, code } = entry;
  return renderShareImage({
    eyebrow: family.name,
    title: product.name,
    summary: product.summary,
    product: { slug: product.slug, reference: code, family: family.shortName },
  });
}
