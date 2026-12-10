import { industries } from "./industries";
import { productFamilies } from "./products";
import { routes } from "./routes";
import type { NavLink } from "./types";

export const sectionLinks = [
  {
    label: "Products",
    description: "Air handling, fans, filtration and controls",
    href: routes.products,
  },
  {
    label: "Industries",
    description: "Ginning, spinning, weaving and more",
    href: routes.industries,
  },
  { label: "Contact", description: "Request a quote, or call our team", href: routes.contact },
] as const satisfies readonly NavLink[];

const industryNav: readonly NavLink[] = industries.map((industry) => ({
  label: industry.name,
  href: routes.industry(industry.slug),
  description: industry.summary,
}));

const productFamilyNav: readonly NavLink[] = productFamilies.map((family) => ({
  label: family.name,
  href: routes.productFamily(family.slug),
  description: family.summary,
}));

export const footerNav = [
  { title: "Products", links: productFamilyNav },
  { title: "Industries", links: industryNav },
  {
    title: "Company",
    links: [
      { label: "About Al-Anayat", href: routes.about },
      { label: "Reference projects", href: routes.projects },
      { label: "Contact", href: routes.contact },
      { label: "Request a quote", href: routes.quote },
    ],
  },
] as const satisfies readonly { title: string; links: readonly NavLink[] }[];
