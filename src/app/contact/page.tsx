import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { DirectLines } from "@/components/contact/direct-lines";
import { Offices } from "@/components/contact/offices";
import { QuoteRequest } from "@/components/contact/quote-request";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { organization, webPageGraph } from "@/components/seo/json-ld";
import { pages } from "@/content/pages";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(pages.contact, routes.contact);

export default function ContactPage() {
  const copy = pages.contact;

  return (
    <PageShell
      graph={webPageGraph("ContactPage", copy, [{ name: "Contact", path: routes.contact }], {
        about: organization,
        mainEntity: organization,
      })}
    >
      <RibbonHero
        id="contact"
        trail={[{ label: "Contact" }]}
        copy={copy}
        quote="#quote"
        whatsapp="Hello Al-Anayat, I'd like to talk to an engineer about our mill."
        next="direct-lines"
      />
      <DirectLines />
      <QuoteRequest />
      <Offices />
    </PageShell>
  );
}
