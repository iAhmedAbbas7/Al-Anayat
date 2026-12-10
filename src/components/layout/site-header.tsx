import { industries } from "@/content/industries";
import { routes } from "@/content/routes";
import { getProduct, productFamilies, type ProductSlug } from "@/content/products";
import type { ProductFamilySlug } from "@/content/types";

import { HeaderClient, type HeaderMenus } from "./header-client";

const FAMILY_VISUAL: Record<ProductFamilySlug, ProductSlug> = {
  "air-handling": "air-washer",
  fans: "radial-fan",
  filtration: "rotary-air-filter",
  controls: "hmi",
};

export function SiteHeader() {
  const menus: HeaderMenus = {
    products: {
      label: "Products",
      all: { label: "View all products", href: routes.products },
      items: productFamilies.map((family) => ({
        slug: family.slug,
        label: family.name,
        href: routes.productFamily(family.slug),
        image: getProduct(FAMILY_VISUAL[family.slug]).image,
      })),
    },
    industries: {
      label: "Industries",
      all: { label: "View all industries", href: routes.industries },
      items: industries.map((industry) => ({
        slug: industry.slug,
        label: industry.name,
        href: routes.industry(industry.slug),
        image: getProduct(industry.heroProduct).image,
      })),
    },
  };

  return <HeaderClient menus={menus} />;
}
