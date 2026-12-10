import { Container, SectionHeading } from "@/components/ui/primitives";
import { industries } from "@/content/industries";
import { routes } from "@/content/routes";
import { getProduct, getProductsByIndustry } from "@/content/products";

import { IndustriesScroller, type IndustryStep } from "./industries-scroller";

export function Industries() {
  const steps: IndustryStep[] = industries.map((industry) => {
    const products = getProductsByIndustry(industry.slug);
    const featured = getProduct(industry.heroProduct);
    return {
      slug: industry.slug,
      name: industry.name,
      summary: industry.summary,
      href: routes.industry(industry.slug),
      count: products.length,
      productName: featured.name,
      image: featured.image,
      imageAlt: featured.imageAlt,
      products: products
        .filter((product) => product.slug !== featured.slug)
        .slice(0, 4)
        .map((product) => product.name),
    };
  });

  return (
    <section
      aria-labelledby="industries-title"
      className="relative bg-canvas pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-32 pointer-coarse:content-auto"
    >
      <Container>
        <SectionHeading
          id="industries-title"
          eyebrow="Applications"
          title="Built for every stage of the mill."
          description="From the blow room to the weaving hall, our systems condition the air, capture the waste and keep every process running in its ideal climate."
        />
        <IndustriesScroller steps={steps} />
      </Container>
    </section>
  );
}
