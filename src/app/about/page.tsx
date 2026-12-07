import type { Metadata } from "next";

import { ClientsWall } from "@/components/about/clients-wall";
import { Profile } from "@/components/about/profile";
import { Purpose } from "@/components/about/purpose";
import { Sectors } from "@/components/about/sectors";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

const title = "About us";
const description =
  "Since 2000, Al-Anayat has designed and manufactured air conditioning, automated heating, ventilation and waste collection systems for textile mills, power houses, paper mills and tyre plants.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.about },
  openGraph: {
    type: "website",
    url: routes.about,
    siteName: site.name,
    locale: "en_PK",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * The company: the hero, its profile, its mission and vision, the industries it serves (each with
 * a sample of its air), its clients, then the contact call. Dark and light alternate.
 */
export default function AboutPage() {
  const pageUrl = `${site.url}${routes.about}`;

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
                { "@type": "ListItem", position: 2, name: "About", item: pageUrl },
              ],
            },
            {
              "@type": "AboutPage",
              "@id": `${pageUrl}#webpage`,
              url: pageUrl,
              name: title,
              description,
              isPartOf: { "@id": `${site.url}/#website` },
              about: { "@id": `${site.url}/#organization` },
              mainEntity: { "@id": `${site.url}/#organization` },
            },
          ],
        }}
      />
      <RibbonHero
        id="about"
        trail={[{ label: "About" }]}
        kicker="About Al-Anayat"
        title="Engineering the air"
        highlight="for every kind of industry."
        lead="An engineering and manufacturing company from Okara, building the air systems of textile mills, power houses, paper mills and tyre plants since 2000."
        quote={routes.quote}
        whatsapp="Hello Al-Anayat, I'd like to know more about your company and what you can do for our plant."
        next="about-profile"
      />
      <Profile />
      <Purpose />
      <Sectors />
      <ClientsWall />
      <ContactCta titleId="about-cta-title" />
      {/* Mounted in the page (not the layout) so it only runs once this content has hydrated. */}
      <RevealObserver />
    </>
  );
}
