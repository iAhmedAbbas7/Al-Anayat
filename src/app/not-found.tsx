import { ArrowLeft, Phone } from "lucide-react";
import type { Metadata } from "next";

import { AirflowLines } from "@/components/ui/airflow-lines";
import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Page in progress", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-dvh items-center overflow-hidden bg-ink-950 py-32 text-white">
      <AirflowLines className="-z-10 opacity-50" />
      <Container className="flex flex-col items-start gap-6">
        <Eyebrow tone="dark">Coming in the next phase</Eyebrow>
        <h1 className="type-h2 max-w-3xl text-balance">This page is being re-engineered.</h1>
        <p className="type-lead max-w-xl text-steel-300">
          We&apos;re rebuilding every part of the Al-Anayat website. In the meantime, our team is one call
          away.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={routes.home} size="lg">
            <ArrowLeft aria-hidden className="size-4" />
            Back to home
          </ButtonLink>
          <ButtonLink href={site.phones[0].href} variant="outlineDark" size="lg">
            <Phone aria-hidden className="size-4" />
            {site.phones[0].display}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
