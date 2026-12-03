import type { ClientSlug } from "@/content/clients";
import { getProduct, type ProductSlug } from "@/content/products";
import { projects, testimonials } from "@/content/projects";

import { TestimonialShowcase, type TestimonialItem } from "./testimonial-showcase";

/** Render of the system each client's published projects centre on. */
const VISUAL: Partial<Record<ClientSlug, ProductSlug>> = {
  alkaram: "rotary-air-filter",
  "zaman-textile": "air-washer",
  "gul-ahmed": "housing-type-package-ac",
};

const SHORT_NAME: Partial<Record<ClientSlug, string>> = {
  alkaram: "Alkaram",
  "zaman-textile": "Zaman",
  "gul-ahmed": "Gul Ahmed",
};

const HONORIFICS = new Set(["mr", "mr.", "sb", "saith"]);

/** Initials for the speaker's monogram, ignoring honorifics ("Mr. Arif Sial" → "AS"). */
function monogram(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => !HONORIFICS.has(part.toLowerCase()))
    .map((part) => part.replace(/[^A-Za-z]/g, "").charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Testimonials() {
  const items: TestimonialItem[] = testimonials.map((testimonial) => ({
    quote: testimonial.quote,
    author: testimonial.author,
    role: testimonial.role,
    company: testimonial.company,
    shortName: SHORT_NAME[testimonial.clientSlug] ?? testimonial.company,
    monogram: monogram(testimonial.author),
    visual: getProduct(VISUAL[testimonial.clientSlug] ?? "air-washer").image,
    delivered: projects
      .filter((project) => project.clientSlug === testimonial.clientSlug)
      .slice(0, 2)
      .map((project) => ({
        summary: project.summary,
        location: project.location,
        figure: project.looms
          ? `${project.looms} looms`
          : project.plants
            ? `${project.plants} ${project.plcControlled ? "PLC plants" : "plants"}`
            : undefined,
      })),
  }));

  return <TestimonialShowcase items={items} />;
}
