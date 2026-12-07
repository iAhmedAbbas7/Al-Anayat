import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { StatusScreen } from "@/components/status/status-screen";
import { ButtonLink } from "@/components/ui/primitives";
import { getIndustry, journeyRank, otherSectors } from "@/content/industries";
import { industryPages } from "@/content/industry-pages";
import { routes } from "@/content/navigation";

const LINKS = [...industryPages]
  .sort((a, b) => journeyRank(a.slug) - journeyRank(b.slug))
  .map((page) => {
    const industry = getIndustry(page.slug);
    return {
      label: industry.name,
      description: industry.summary,
      href: routes.industry(page.slug),
    };
  });

const others = otherSectors.map((sector) => sector.toLowerCase());
const OTHERS = `${others.slice(0, -1).join(", ")} and ${others.at(-1)}`;

/** An industry address we don't have a page for: the way back is every industry, in journey order. */
export default function IndustryNotFound() {
  return (
    <StatusScreen
      id="industry-not-found"
      eyebrow="Industry not found"
      title="We couldn't find"
      highlight="that industry."
      lead={`Our industry pages follow cotton from the gin to the weaving hall. We also engineer air systems for ${OTHERS}; if your plant isn't listed, tell us about it.`}
      actions={
        <>
          <ButtonLink href={routes.industries} size="lg">
            <ArrowLeft aria-hidden className="size-4" />
            See all industries
          </ButtonLink>
          <ButtonLink href={routes.quote} variant="outlineDark" size="lg">
            Tell us about your plant
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
            />
          </ButtonLink>
        </>
      }
      links={LINKS}
      linksLabel="Industries we serve"
      drawing="missing"
      sheet={{ number: "AA-404", title: "Industry page", status: "Missing" }}
    />
  );
}
