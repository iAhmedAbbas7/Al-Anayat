import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { IndustriesFilm, type ChainIndustry } from "@/components/industry/industries-film";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { ContactCta } from "@/components/sections/contact-cta";
import { itemList, organization, webPageGraph } from "@/components/seo/json-ld";
import { getIndustry, journeyRank } from "@/content/industries";
import { industryPages } from "@/content/industry-pages";
import { pages } from "@/content/pages";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(pages.industries, routes.industries);

export default function IndustriesPage() {
  const copy = pages.industries;
  const journey = [...industryPages].sort((a, b) => journeyRank(a.slug) - journeyRank(b.slug));
  const chain: ChainIndustry[] = journey.map((page) => {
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
  return (
    <PageShell
      graph={webPageGraph(
        "CollectionPage",
        copy,
        [{ name: "Industries", path: routes.industries }],
        {
          about: organization,
          mainEntity: itemList(
            chain.map((industry) => ({ name: industry.name, path: industry.href })),
          ),
        },
      )}
    >
      <RibbonHero
        id="industries"
        trail={[{ label: "Industries" }]}
        copy={copy}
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
      />
      <ContactCta titleId="industries-cta-title" />
    </PageShell>
  );
}
