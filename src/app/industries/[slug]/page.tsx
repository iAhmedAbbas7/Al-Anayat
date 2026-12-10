import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { millDrawings } from "@/components/industry/drawings";
import { IndustryHero } from "@/components/industry/industry-hero";
import { IndustryMachines } from "@/components/industry/industry-machines";
import { IndustryProcess } from "@/components/industry/industry-process";
import { MillFilm, type FilmJob } from "@/components/industry/mill-film";
import { ContactCta } from "@/components/sections/contact-cta";
import { itemList, organization, webPageGraph } from "@/components/seo/json-ld";
import { getIndustry } from "@/content/industries";
import {
  getIndustryPage,
  industryPages,
  industryPageTitle,
  type IndustryPage,
} from "@/content/industry-pages";
import { detailDescription } from "@/content/pages";
import { getProduct } from "@/content/products";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const ensureStatic = "navigation";
export const instant = false;

const industryCopy = (page: IndustryPage) => ({
  title: industryPageTitle(page),
  description: detailDescription(getIndustry(page.slug).summary),
});

export function generateStaticParams() {
  return industryPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  if (!page) return { title: "Industry not found" };

  return pageMetadata(industryCopy(page), routes.industry(page.slug));
}

export default async function IndustryPageRoute({ params }: PageProps<"/industries/[slug]">) {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  if (!page) notFound();

  const industry = getIndustry(page.slug);
  const mill = millDrawings[page.slug];
  const jobs: FilmJob[] = page.jobs.map(({ products, ...job }) => ({
    ...job,
    products: products.map((product) => ({
      slug: product,
      name: getProduct(product).name,
      href: routes.product(product),
    })),
  }));

  return (
    <PageShell
      graph={webPageGraph(
        "WebPage",
        industryCopy(page),
        [
          { name: "Industries", path: routes.industries },
          { name: industry.name, path: routes.industry(page.slug) },
        ],
        {
          about: organization,
          mainEntity: {
            ...itemList(
              jobs.flatMap((job) =>
                job.products.map((product) => ({ name: product.name, path: product.href })),
              ),
            ),
            name: `${industry.name} products`,
          },
        },
      )}
    >
      <IndustryHero page={page} next={`${page.slug}-process`} />
      <IndustryProcess page={page} />
      <IndustryMachines page={page} />
      <MillFilm slug={page.slug} film={page.film} jobs={jobs} drawing={mill} />
      <ContactCta titleId={`${page.slug}-cta-title`} />
    </PageShell>
  );
}
