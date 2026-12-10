import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { ClientsWall } from "@/components/about/clients-wall";
import { Profile } from "@/components/about/profile";
import { Purpose } from "@/components/about/purpose";
import { Sectors } from "@/components/about/sectors";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { ContactCta } from "@/components/sections/contact-cta";
import { organization, webPageGraph } from "@/components/seo/json-ld";
import { pages } from "@/content/pages";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(pages.about, routes.about);

export default function AboutPage() {
  const copy = pages.about;

  return (
    <PageShell
      graph={webPageGraph("AboutPage", copy, [{ name: "About", path: routes.about }], {
        about: organization,
        mainEntity: organization,
      })}
    >
      <RibbonHero
        id="about"
        trail={[{ label: "About" }]}
        copy={copy}
        quote={routes.quote}
        whatsapp="Hello Al-Anayat, I'd like to know more about your company and what you can do for our plant."
        next="about-profile"
      />
      <Profile />
      <Purpose />
      <Sectors />
      <ClientsWall />
      <ContactCta titleId="about-cta-title" />
    </PageShell>
  );
}
