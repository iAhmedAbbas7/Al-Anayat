import { ArrowLeft, Phone } from "lucide-react";
import type { Metadata } from "next";

import { StatusScreen } from "@/components/status/status-screen";
import { ButtonLink } from "@/components/ui/primitives";
import { routes, sectionLinks } from "@/content/navigation";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/**
 * Any address the site doesn't have, and any notFound() no segment handles. Sent with every page,
 * so it stays a Server Component of plain links.
 */
export default function NotFound() {
  return (
    <StatusScreen
      id="not-found"
      eyebrow="Error 404"
      title="This address"
      highlight="leads nowhere."
      lead="The page may have moved, or the link may have a typo. Everything we make, and every industry we serve, is one step away."
      actions={
        <>
          <ButtonLink href={routes.home} size="lg">
            <ArrowLeft aria-hidden className="size-4" />
            Back to home
          </ButtonLink>
          <ButtonLink href={site.phones[0].href} variant="outlineDark" size="lg">
            <Phone aria-hidden className="size-4" />
            {site.phones[0].display}
          </ButtonLink>
        </>
      }
      links={sectionLinks}
      drawing="missing"
      sheet={{ number: "AA-404", title: "Page not found", status: "Missing" }}
    />
  );
}
