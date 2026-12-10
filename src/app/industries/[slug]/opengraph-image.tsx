import { notFound } from "next/navigation";

import { getIndustryPage, industryPages } from "@/content/industry-pages";
import {
  heroShareCard,
  renderShareImage,
  shareImageAlt,
  shareImageContentType,
  shareImageSize,
} from "@/lib/share-image";

export const alt = shareImageAlt("air engineering for the industry");
export const size = shareImageSize;
export const contentType = shareImageContentType;

export function generateStaticParams() {
  return industryPages.map((page) => ({ slug: page.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  if (!page) notFound();

  return renderShareImage(heroShareCard(page));
}
