import { getIndustry } from "@/content/industries";
import type { IndustryPage } from "@/content/industry-pages";
import { routes } from "@/content/routes";

import { RibbonHero } from "./ribbon-hero";

export function IndustryHero({ page, next }: { page: IndustryPage; next: string }) {
  const industry = getIndustry(page.slug);

  return (
    <RibbonHero
      id={page.slug}
      trail={[{ label: "Industries", href: routes.industries }, { label: industry.name }]}
      copy={page}
      quote={routes.industryQuote(page.slug)}
      whatsapp={`Hello Al-Anayat, I'd like to talk to an engineer about air engineering for our ${industry.name.toLowerCase()} mill.`}
      next={next}
    />
  );
}
