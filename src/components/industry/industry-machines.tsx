import type { CSSProperties } from "react";

import { Container, SectionHeading } from "@/components/ui/primitives";
import { getIndustry } from "@/content/industries";
import type { IndustryPage } from "@/content/industry-pages";
import { routes } from "@/content/navigation";
import { getProduct, productFamilies } from "@/content/products";

import { MachineDeck, type MachineSheet } from "./machine-deck";

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

/** The machine that leads each job, as a deck of drawing sheets under a spotlight. */
export function IndustryMachines({ page }: { page: IndustryPage }) {
  const industry = getIndustry(page.slug);
  const titleId = `${page.slug}-machines-title`;
  const sheets: MachineSheet[] = page.jobs.map((job) => {
    const product = getProduct(job.products[0]);
    return {
      zone: job.zone,
      job: job.label,
      name: product.name,
      summary: product.summary,
      notes: product.highlights,
      family: productFamilies.find((family) => family.slug === product.family)?.shortName ?? "",
      href: routes.product(product.slug),
      image: product.image,
      imageAlt: product.imageAlt,
      maxDisplayWidth: product.maxDisplayWidth,
    };
  });

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate overflow-hidden bg-ink-950 pt-16 pb-16 text-white sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.12),transparent)]" />
        {/* The light the deck sits in. */}
        <div className="absolute top-[28%] left-1/2 h-[80%] w-full -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(24_152_208/0.17),transparent)]" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            id={titleId}
            tone="dark"
            eyebrow="Lead equipment"
            title="The machines behind every job."
            className="lg:col-span-7"
          />
          <p
            className="reveal max-w-md text-pretty text-steel-300 lg:col-span-5 lg:justify-self-end lg:pb-1.5 lg:text-right lg:text-[1.05rem]"
            style={delay(120)}
          >
            Each job in the mill is led by a machine Al-Anayat designs and manufactures.
          </p>
        </div>

        <div className="mt-14 sm:mt-16 lg:mt-20">
          <MachineDeck
            slug={page.slug}
            industry={industry.name}
            label={`Lead machines for ${industry.name.toLowerCase()} mills`}
            sheets={sheets}
          />
        </div>
      </Container>
    </section>
  );
}
