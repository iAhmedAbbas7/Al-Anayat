import { ArrowLeft, Phone } from "lucide-react";

import { AirflowLines } from "@/components/ui/airflow-lines";
import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { routes } from "@/content/navigation";
import { products } from "@/content/products";
import { site } from "@/content/site";

/** Shown for a product address that isn't in the catalogue (not for unbuilt pages, which use the root one). */
export default function ProductNotFound() {
  return (
    <section className="relative isolate flex min-h-dvh items-center overflow-hidden bg-ink-950 py-32 text-white">
      <AirflowLines className="-z-10 opacity-50" />
      <Container className="flex flex-col items-start gap-6">
        <Eyebrow tone="dark">Product not found</Eyebrow>
        <h1 className="type-h2 max-w-3xl text-balance">That product isn&apos;t in our catalogue.</h1>
        <p className="type-lead max-w-xl text-steel-300">
          It may have been renamed. Browse the full range, or ask our team about it directly.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={routes.products} size="lg">
            <ArrowLeft aria-hidden className="size-4" />
            Browse all {products.length} products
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
