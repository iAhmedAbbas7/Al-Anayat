import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { Automation } from "@/components/sections/automation";
import { ClientMarquee } from "@/components/sections/client-marquee";
import { Company } from "@/components/sections/company";
import { ContactCta } from "@/components/sections/contact-cta";
import { Hero } from "@/components/sections/hero";
import { Industries } from "@/components/sections/industries";
import { Process } from "@/components/sections/process";
import { ProductShowcase } from "@/components/sections/product-showcase";
import { Projects } from "@/components/sections/projects";
import { Testimonials } from "@/components/sections/testimonials";
import { organization, webPageGraph } from "@/components/seo/json-ld";
import { pages } from "@/content/pages";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  ...pageMetadata(pages.home, routes.home),
  title: { absolute: pages.home.title },
};

export default function HomePage() {
  return (
    <PageShell graph={webPageGraph("WebPage", pages.home, [], { about: organization })}>
      <Hero />
      <ClientMarquee />
      <Industries />
      <ProductShowcase />
      <Process />
      <Automation />
      <Projects />
      <Testimonials />
      <Company />
      <ContactCta />
    </PageShell>
  );
}
