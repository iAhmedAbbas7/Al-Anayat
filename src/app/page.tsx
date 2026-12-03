import { Automation } from "@/components/sections/automation";
import { ClientMarquee } from "@/components/sections/client-marquee";
import { Company } from "@/components/sections/company";
import { ContactCta } from "@/components/sections/contact-cta";
import { Hero } from "@/components/sections/hero";
import { Industries } from "@/components/sections/industries";
import { Process } from "@/components/sections/process";
import { ProductShowcase } from "@/components/sections/product-showcase";
import { Projects } from "@/components/sections/projects";
import { Testimonials } from "@/components/sections/testimonials";
import { RevealObserver } from "@/components/ui/reveal-observer";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ClientMarquee />
      <Industries />
      <ProductShowcase />
      <Process />
      <Automation />
      <Projects />
      <Testimonials />
      <Company />
      <ContactCta />
      {/* Mounted in the page (not the layout) so it only runs once this content has hydrated. */}
      <RevealObserver />
    </>
  );
}
