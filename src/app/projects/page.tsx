import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

import { StatusScreen } from "@/components/status/status-screen";
import { ButtonLink } from "@/components/ui/primitives";
import { routes, sectionLinks } from "@/content/navigation";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Reference projects", robots: { index: false } };

/** Placeholder until the projects page is built; the homepage carries the highlights meanwhile. */
export default function ProjectsPage() {
  return (
    <StatusScreen
      id="projects-planned"
      eyebrow="Coming in the next phase"
      title="Reference projects"
      highlight="are being drawn up."
      lead={`We're documenting all ${projects.length} reference projects, mill by mill. Until this page is ready, the highlights are on the homepage.`}
      actions={
        <>
          <ButtonLink href={`${routes.home}#projects-title`} size="lg">
            See the highlights
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5"
            />
          </ButtonLink>
          <ButtonLink href={routes.quote} variant="outlineDark" size="lg">
            Request a quote
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
            />
          </ButtonLink>
        </>
      }
      links={sectionLinks}
      drawing="planned"
      sheet={{ number: "AA-PRJ", title: "Projects page", status: "In design" }}
    />
  );
}
