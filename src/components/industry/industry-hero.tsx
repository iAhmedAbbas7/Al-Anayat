import { getIndustry } from "@/content/industries";
import type { IndustryPage } from "@/content/industry-pages";
import { routes } from "@/content/navigation";

import { RibbonHero } from "./ribbon-hero";

/** An industry page's first screen: its headline over the ribbon of air shared by the industry pages. */
export function IndustryHero({ page, next }: { page: IndustryPage; next: string }) {
  const industry = getIndustry(page.slug);

  return (
    <RibbonHero
      id={page.slug}
      trail={[{ label: "Industries", href: routes.industries }, { label: industry.name }]}
      kicker={page.kicker}
      title={page.title}
      highlight={page.highlight}
      lead={page.lead}
      quote={routes.industryQuote(page.slug)}
      whatsapp={`Hello Al-Anayat, I'd like to talk to an engineer about air engineering for our ${industry.name.toLowerCase()} mill.`}
      next={next}
    />
  );
}
