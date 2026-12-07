import { industries } from "./industries";
import { productFamilies } from "./products";
import type { NavLink } from "./types";

/**
 * Route map for the full site. Pages not built yet are placeholders in the next-phase design, so
 * navigation is already correct when those pages arrive.
 */
export const routes = {
  home: "/",
  products: "/products",
  product: (slug: string) => `/products/${slug}`,
  /** Each family is a chapter of the static catalogue page (keeps /products fully prerendered). */
  productFamily: (slug: string) => `/products#${slug}`,
  industries: "/industries",
  industry: (slug: string) => `/industries/${slug}`,
  projects: "/projects",
  about: "/about",
  contact: "/contact",
  quote: "/contact#quote",
  /** Quote request with the product pre-selected (read by the contact page's form). */
  productQuote: (slug: string) => `/contact?product=${slug}#quote`,
  /** Quote request with the industry pre-selected (read by the contact page's form). */
  industryQuote: (slug: string) => `/contact?industry=${slug}#quote`,
} as const;

export const mainNav: readonly NavLink[] = [
  { label: "Products", href: routes.products },
  { label: "Industries", href: routes.industries },
  { label: "Projects", href: routes.projects },
  { label: "About", href: routes.about },
  { label: "Contact", href: routes.contact },
];

/** The main sections with a line each: the way on from a page that can't be shown. */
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

export const industryNav: readonly NavLink[] = industries.map((industry) => ({
  label: industry.name,
  href: routes.industry(industry.slug),
  description: industry.summary,
}));

export const productFamilyNav: readonly NavLink[] = productFamilies.map((family) => ({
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
