import { Suspense, type CSSProperties } from "react";

import { Container, SectionHeading } from "@/components/ui/primitives";
import { catalogue } from "@/content/catalogue";
import { completeSystems } from "@/content/enquiry";

import type { EquipmentGroup } from "./enquiry-model";
import { PrefilledQuoteForm, QuoteForm } from "./quote-form";

/**
 * What an enquiry can be about: whole systems first, then the catalogue family by family. Shaped
 * here, on the server, so the product modules stay out of the browser.
 */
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

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

/** The quote request (`#quote`, where every "Request a quote" leads): one calm card of four parts. */
export function QuoteRequest() {
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="relative isolate bg-ink-950 py-20 text-white sm:py-24 lg:py-32"
    >
      {/* Clipped on its own: the section itself mustn't clip the equipment list as it opens. */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_75%_55%_at_50%_0%,black,transparent_78%)]" />
        <div className="absolute -top-80 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_62%)]" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            id="quote-title"
            tone="dark"
            eyebrow="Request a quote"
            title="Brief our engineers."
            className="lg:col-span-7"
          />
          <p
            className="reveal max-w-xl type-lead text-pretty text-steel-300 lg:col-span-5 lg:pb-1.5"
            style={delay(120)}
          >
            Four short parts, two of them optional. Your enquiry opens ready to send in WhatsApp or
            your email app, straight to our engineers.
          </p>
        </div>

        <div className="reveal mt-12 lg:mt-16" style={delay(200)}>
          {/* Prerendered blank; the browser swaps in the form prefilled from the address. */}
          <Suspense fallback={<QuoteForm groups={GROUPS} />}>
            <PrefilledQuoteForm groups={GROUPS} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
