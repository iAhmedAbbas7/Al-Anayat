import type { Metadata } from "next";

import { RibbonHero } from "@/components/industry/ribbon-hero";
import { Register } from "@/components/projects/register";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { routes } from "@/content/navigation";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

const title = "Reference projects";
const description = `All ${projects.length} projects on Al-Anayat's reference list: humidification plants, filtration, power-house ventilation and energy-saving fans for textile mills in Karachi, Kotri, Nooriabad and Faisalabad.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.projects },
  openGraph: {
    type: "website",
    url: routes.projects,
    siteName: site.name,
    locale: "en_PK",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

/** The reference list: the hero, every project drawn on the plan of a mill, then the contact call. */
export default function ProjectsPage() {
  const pageUrl = `${site.url}${routes.projects}`;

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
                { "@type": "ListItem", position: 2, name: "Projects", item: pageUrl },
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
            },
          ],
        }}
      />
      <RibbonHero
        id="references"
        trail={[{ label: "Projects" }]}
        kicker="Reference projects"
        title={`${projects.length} projects,`}
        highlight="mill by mill."
        lead="Humidification plants, filtration, power-house ventilation and energy-saving fans for some of Pakistan's leading textile mills, from Karachi to Faisalabad."
        quote={routes.quote}
        whatsapp="Hello Al-Anayat, I've seen your reference projects and I'd like to discuss our mill."
        next="references-list"
      />
      <Register />
      <ContactCta titleId="references-cta-title" />
      {/* Mounted in the page (not the layout) so it only runs once this content has hydrated. */}
      <RevealObserver />
    </>
  );
}
