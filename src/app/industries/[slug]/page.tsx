import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { industryDrawings } from "@/components/industry/drawings";
import { IndustryHero } from "@/components/industry/industry-hero";
import { IndustryMachines } from "@/components/industry/industry-machines";
import { IndustryProcess } from "@/components/industry/industry-process";
import { MillFilm, type FilmJob } from "@/components/industry/mill-film";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { getIndustry } from "@/content/industries";
import { getIndustryPage, industryPages, type IndustryPage } from "@/content/industry-pages";
import { routes } from "@/content/navigation";
import { getProduct } from "@/content/products";
import { site } from "@/content/site";

/**
 * Industry pages are prerendered whole, like product pages: everything on them depends on the
 * industry, so there is no shared shell worth streaming first. An unknown industry waits for its
 * result and is answered with a real 404 (industries without a page yet fall through to it too).
 */
export const ensureStatic = "navigation";
export const instant = false;

function pageTitle(page: IndustryPage) {
  return `${page.title} ${page.highlight}`.replace(/\.$/, "");
}

export function generateStaticParams() {
  return industryPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  // The not-found screen's title (Next.js adds noindex to it).
  if (!page) return { title: "Industry not found" };

  const title = pageTitle(page);
  const description = `${getIndustry(page.slug).summary} Designed and manufactured in Pakistan by ${site.name}.`;
  const lead = getProduct(page.jobs[0].products[0]);
  const image = {
    url: lead.image.src,
    width: lead.image.width,
    height: lead.image.height,
    alt: lead.imageAlt,
  };
  return {
    title,
    description,
    alternates: { canonical: routes.industry(slug) },
    openGraph: {
      type: "website",
      url: routes.industry(slug),
      siteName: site.name,
      locale: "en_PK",
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function IndustryPageRoute({ params }: PageProps<"/industries/[slug]">) {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  if (!page) notFound();

  const industry = getIndustry(page.slug);
  const { Process, Mill, mill } = industryDrawings[page.slug as keyof typeof industryDrawings];
  const pageUrl = `${site.url}${routes.industry(page.slug)}`;
  const jobs: FilmJob[] = page.jobs.map(({ products, ...job }) => ({
    ...job,
    products: products.map((product) => ({
      slug: product,
      name: getProduct(product).name,
      href: routes.product(product),
    })),
  }));
  const products = jobs.flatMap((job) => job.products);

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
                  name: "Industries",
                  item: `${site.url}${routes.industries}`,
                },
                { "@type": "ListItem", position: 3, name: industry.name, item: pageUrl },
              ],
            },
            {
              "@type": "WebPage",
              "@id": `${pageUrl}#webpage`,
              url: pageUrl,
              name: pageTitle(page),
              description: industry.summary,
              isPartOf: { "@id": `${site.url}/#website` },
              about: { "@id": `${site.url}/#organization` },
              mainEntity: {
                "@type": "ItemList",
                name: `${industry.name} products`,
                numberOfItems: products.length,
                itemListElement: products.map((product, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: product.name,
                  url: `${site.url}${product.href}`,
                })),
              },
            },
          ],
        }}
      />
      <IndustryHero page={page} next={`${page.slug}-process`} />
      <IndustryProcess page={page} Art={Process} />
      <IndustryMachines page={page} />
      <MillFilm slug={page.slug} film={page.film} jobs={jobs} drawing={mill}>
        <Mill />
      </MillFilm>
      <ContactCta titleId={`${page.slug}-cta-title`} />
      <RevealObserver />
    </>
  );
}
