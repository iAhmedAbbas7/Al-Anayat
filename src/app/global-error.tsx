"use client";

import { BrandLogo } from "@/components/layout/brand-logo";
import { ErrorScreen } from "@/components/status/error-screen";
import { Container } from "@/components/ui/primitives";
import { routes } from "@/content/routes";
import { site } from "@/content/site";

import { fontVariables } from "./fonts";
import "./globals.css";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body className="min-h-dvh bg-ink-950">
        <title>{`Something went wrong | ${site.name}`}</title>
        <header className="absolute inset-x-0 top-0 z-10">
          <Container className="flex h-18 items-center lg:h-20">
            <a href={routes.home} className="rounded-md" aria-label={`${site.name} — home`}>
              <BrandLogo loading="eager" />
            </a>
          </Container>
        </header>
        <main id="main">
          <ErrorScreen error={error} retry={retry} hard />
        </main>
      </body>
    </html>
  );
}
