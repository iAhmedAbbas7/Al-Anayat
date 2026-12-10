export const routes = {
  home: "/",
  products: "/products",
  product: (slug: string) => `/products/${slug}`,
  productFamily: (slug: string) => `/products#${slug}`,
  industries: "/industries",
  industry: (slug: string) => `/industries/${slug}`,
  projects: "/projects",
  about: "/about",
  contact: "/contact",
  quote: "/contact#quote",
  productQuote: (slug: string) => `/contact?product=${slug}#quote`,
  industryQuote: (slug: string) => `/contact?industry=${slug}#quote`,
} as const;
