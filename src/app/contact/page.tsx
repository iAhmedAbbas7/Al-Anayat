import type { Metadata } from "next";

import { DirectLines } from "@/components/contact/direct-lines";
import { Offices } from "@/components/contact/offices";
import { QuoteRequest } from "@/components/contact/quote-request";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

const title = "Contact: Request a Quote";
const description =
  "Request a quotation, book a site survey and energy audit, or reach Al-Anayat's engineers directly by phone, WhatsApp or email. Offices in Okara and Karachi.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.contact },
  openGraph: {
    type: "website",
    url: routes.contact,
    siteName: site.name,
    locale: "en_PK",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * Where every "Request a quote" leads: the hero, the direct lines, then the quote form (prefilled
 * from the address a product, industry or about page sends), then the offices. Dark and light
 * alternate.
 */
export default function ContactPage() {
  const pageUrl = `${site.url}${routes.contact}`;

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
                { "@type": "ListItem", position: 2, name: "Contact", item: pageUrl },
              ],
            },
            {
              "@type": "ContactPage",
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
        id="contact"
        trail={[{ label: "Contact" }]}
        kicker="Contact & quotations"
        title="Tell us about your mill"
        highlight="and the air it needs."
        lead="Your halls, your machinery, the climate you need to hold. Our engineers will survey the site, find where energy is lost and propose a system built for it."
        quote="#quote"
        whatsapp="Hello Al-Anayat, I'd like to talk to an engineer about our mill."
        next="direct-lines"
      />
      <DirectLines />
      <QuoteRequest />
      <Offices />
      {/* Mounted in the page (not the layout) so it only runs once this content has hydrated. */}
      <RevealObserver />
    </>
  );
}
