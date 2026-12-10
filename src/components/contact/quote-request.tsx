import { Suspense } from "react";

import { Container, SectionIntro } from "@/components/ui/primitives";
import { catalogue } from "@/content/catalogue";
import { completeSystems } from "@/content/enquiry";
import { revealDelay } from "@/lib/motion";

import type { EquipmentGroup } from "./enquiry-model";
import { PrefilledQuoteForm, QuoteForm } from "./quote-form";

const GROUPS: readonly EquipmentGroup[] = [
  {
    label: "Complete systems",
    options: completeSystems.map(({ value, label }) => ({ value, label })),
  },
  ...catalogue.map((chapter) => ({
    label: chapter.family.name,
    options: chapter.entries.map(({ product, code }) => ({
      value: product.slug,
      label: product.name,
      code,
      image: product.image,
      boxed: product.imageTreatment === "boxed",
    })),
  })),
];

export function QuoteRequest() {
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="relative isolate bg-ink-950 py-20 text-white sm:py-24 lg:py-32"
    >
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_75%_55%_at_50%_0%,black,transparent_78%)]" />
        <div className="absolute -top-80 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_62%)]" />
      </div>

      <Container>
        <SectionIntro
          id="quote-title"
          tone="dark"
          eyebrow="Request a quote"
          title="Brief our engineers."
        >
          Four short parts, two of them optional. Your enquiry opens ready to send in WhatsApp or
          your email app, straight to our engineers.
        </SectionIntro>

        <div className="reveal mt-12 lg:mt-16" style={revealDelay(200)}>
          <Suspense fallback={<QuoteForm groups={GROUPS} />}>
            <PrefilledQuoteForm groups={GROUPS} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
