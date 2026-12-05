import type { Metadata } from "next";

import { industryDrawings } from "@/components/industry/drawings";
import { IndustriesFilm, type ChainIndustry } from "@/components/industry/industries-film";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { getIndustry } from "@/content/industries";
import { industryPages } from "@/content/industry-pages";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

const title = "Industries: Air Engineering for Textile Mills";
const description =
  "Air engineering for ginning, spinning and weaving mills, from humidification plants to waste collection, designed and manufactured in Pakistan by Al-Anayat.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.industries },
  openGraph: {
    type: "website",
    url: routes.industries,
    siteName: site.name,
    locale: "en_PK",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * The order the film plays the industries in: the way cotton travels, gin to spinning mill to
 * weaving hall, then the two systems that serve every mill. An industry page added later plays last.
 */
const JOURNEY: readonly string[] = ["ginning", "spinning", "weaving", "air-humidification", "waste-collection"];
const rank = (slug: string) => {
  const index = JOURNEY.indexOf(slug);
  return index < 0 ? JOURNEY.length : index;
};

export default function IndustriesPage() {
  const pageUrl = `${site.url}${routes.industries}`;
  const pages = [...industryPages].sort((a, b) => rank(a.slug) - rank(b.slug));
  const chain: ChainIndustry[] = pages.map((page) => {
    const industry = getIndustry(page.slug);
    return {
      slug: page.slug,
      name: industry.name,
      shortName: industry.shortName,
      material: page.process.eyebrow,
      muted: page.process.muted,
      statement: page.process.statement,
      stages: page.process.stages,
      jobs: page.jobs.map((job) => job.label),
      href: routes.industry(page.slug),
    };
  });
  const drawings = pages.map((page) => {
    const { Process } = industryDrawings[page.slug];
    return <Process key={page.slug} />;
  });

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
                { "@type": "ListItem", position: 2, name: "Industries", item: pageUrl },
              ],
            },
            {
              "@type": "CollectionPage",
              "@id": `${pageUrl}#webpage`,
              url: pageUrl,
              name: title,
              description,
              isPartOf: { "@id": `${site.url}/#website` },
              about: { "@id": `${site.url}/#organization` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: chain.length,
                itemListElement: chain.map((industry, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: industry.name,
                  url: `${site.url}${industry.href}`,
                })),
              },
            },
          ],
        }}
      />
      <RibbonHero
        id="industries"
        trail={[{ label: "Industries" }]}
        kicker="Industries we serve"
        title="Air engineering for"
        highlight="textile mills."
        lead="Humidification, waste collection, filtration and control for ginning, spinning and weaving mills, designed, manufactured and commissioned by Al-Anayat."
        quote={routes.quote}
        whatsapp="Hello Al-Anayat, I'd like to talk to an engineer about air engineering for our mill."
        next="industries-film"
      />
      <IndustriesFilm
        film={{
          eyebrow: "Five industries",
          title: "From the cotton gin",
          highlight: "to the weaving hall.",
          intro:
            "Cotton is ginned, spun and woven, and every mill on the way needs its air engineered. Scroll to follow it, then the systems that serve them all.",
        }}
        industries={chain}
        drawings={drawings}
      />
      <ContactCta titleId="industries-cta-title" />
      {/* Mounted in the page (not the layout) so it only runs once this content has hydrated. */}
      <RevealObserver />
    </>
  );
}
