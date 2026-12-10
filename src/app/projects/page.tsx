import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { RibbonHero } from "@/components/industry/ribbon-hero";
import { Register } from "@/components/projects/register";
import { ContactCta } from "@/components/sections/contact-cta";
import { organization, webPageGraph } from "@/components/seo/json-ld";
import { pages } from "@/content/pages";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(pages.projects, routes.projects);

export default function ProjectsPage() {
  const copy = pages.projects;

  return (
    <PageShell
      graph={webPageGraph("CollectionPage", copy, [{ name: "Projects", path: routes.projects }], {
        about: organization,
      })}
    >
      <RibbonHero
        id="references"
        trail={[{ label: "Projects" }]}
        copy={copy}
        quote={routes.quote}
        whatsapp="Hello Al-Anayat, I've seen your reference projects and I'd like to discuss our mill."
        next="references-list"
      />
      <Register />
      <ContactCta titleId="references-cta-title" />
    </PageShell>
  );
}
