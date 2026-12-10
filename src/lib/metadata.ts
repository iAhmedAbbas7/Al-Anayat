import type { Metadata } from "next";

import { site } from "@/content/site";

interface MetadataCopy {
  readonly title: string;
  readonly description: string;
}

export const absoluteUrl = (path: string) => (path === "/" ? site.url : `${site.url}${path}`);

export function pageMetadata({ title, description }: MetadataCopy, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: site.name,
      locale: "en_PK",
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
