import type { CSSProperties } from "react";

import { Container, SectionHeading } from "@/components/ui/primitives";
import { sectors } from "@/content/about";

import { SectorShowcase } from "./sector-showcase";

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

/** The industries served, each shown with what it puts into its air. */
export function Sectors() {
  return (
    <section
      id="about-sectors"
      aria-labelledby="about-sectors-title"
      className="bg-canvas py-20 sm:py-24 lg:py-32"
    >
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            id="about-sectors-title"
            eyebrow="Industries we serve"
            title="Four industries, each with its own air."
            className="lg:col-span-7"
          />
          <p
            className="reveal max-w-xl type-lead text-pretty text-steel-700 lg:col-span-5 lg:pb-1.5"
            style={delay(120)}
          >
            Every industry puts something different into its air, from lint in a spinning mill to
            rubber particles in a tyre plant. We engineer the systems that take it out.
          </p>
        </div>

        <div className="reveal mt-10 lg:mt-16" style={delay(200)}>
          <SectorShowcase sectors={sectors} />
        </div>
      </Container>
    </section>
  );
}
