import { Container, SectionIntro } from "@/components/ui/primitives";
import { sectors } from "@/content/about";
import { revealDelay } from "@/lib/motion";

import { SectorShowcase } from "./sector-showcase";

export function Sectors() {
  return (
    <section
      id="about-sectors"
      aria-labelledby="about-sectors-title"
      className="bg-canvas py-20 sm:py-24 lg:py-32 pointer-coarse:content-auto"
    >
      <Container>
        <SectionIntro
          id="about-sectors-title"
          eyebrow="Industries we serve"
          title="Four industries, each with its own air."
        >
          Every industry puts something different into its air, from lint in a spinning mill to
          rubber particles in a tyre plant. We engineer the systems that take it out.
        </SectionIntro>

        <div className="reveal mt-10 lg:mt-16" style={revealDelay(200)}>
          <SectorShowcase sectors={sectors} />
        </div>
      </Container>
    </section>
  );
}
