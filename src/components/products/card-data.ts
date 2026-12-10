import type { StaticImageData } from "next/image";

import type { CatalogueEntry } from "@/content/catalogue";
import { productIndustryNames, productLeadSpec } from "@/content/products";
import { routes } from "@/content/routes";
import type { Product, Spec } from "@/content/types";

export interface ProductLinkData {
  slug: string;
  name: string;
  summary: string;
  href: string;
  image: StaticImageData;
  imageAlt: string;
  maxDisplayWidth: number;
}

export interface ProductCardData extends ProductLinkData {
  boxed: boolean;
  code: string;
  lead: Spec;
  usedIn: string;
}

export function toProductLink(product: Product): ProductLinkData {
  return {
    slug: product.slug,
    name: product.name,
    summary: product.summary,
    href: routes.product(product.slug),
    image: product.image,
    imageAlt: product.imageAlt,
    maxDisplayWidth: product.maxDisplayWidth,
  };
}

export function toCardData({ product, code }: CatalogueEntry): ProductCardData {
  return {
    ...toProductLink(product),
    boxed: product.imageTreatment === "boxed",
    code,
    lead: productLeadSpec(product),
    usedIn: productIndustryNames(product),
  };
}
