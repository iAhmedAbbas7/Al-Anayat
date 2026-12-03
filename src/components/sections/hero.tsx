import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import type { CSSProperties } from "react";

import { ButtonLink, Container } from "@/components/ui/primitives";
import { routes } from "@/content/navigation";
import { getProduct, type ProductSlug } from "@/content/products";
import { getProjectStats } from "@/content/projects";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

import { HeroShowcase, type HeroSlide } from "./hero-showcase";

/** Reference year for "years in operation" so the figure is static at build time. */
const REFERENCE_YEAR = 2026;

const SHOWCASE: readonly { slug: ProductSlug; category: string }[] = [
  { slug: "air-washer", category: "Air humidification" },
  { slug: "radial-fan", category: "Industrial fans" },
  { slug: "rotary-air-filter", category: "Filtration" },
  { slug: "fibre-compactor", category: "Waste collection" },
];

/** Staggered CSS entrance for hero elements. */
const enter = (ms: number) => ({ ["--hero-delay" as string]: `${ms}ms` }) as CSSProperties;

/** Rounds a lower-bound figure down to a clean value for an "N+" display. */
function floorTo(value: number, step: number): number {
  return Math.floor(value / step) * step;
}

export function Hero() {
  const stats = getProjectStats();
  const figures = [
    { value: floorTo(REFERENCE_YEAR - site.foundingYear, 5), label: "Years of air engineering" },
    { value: 29, label: "Textile mills served" },
    { value: floorTo(stats.humidificationPlants, 10), label: "Humidification plants delivered" },
    { value: floorTo(stats.loomsServed, 50), label: "Looms running on our air" },
  ];

  const slides: HeroSlide[] = SHOWCASE.map(({ slug, category }) => {
    const product = getProduct(slug);
    return {
      slug,
      category,
      href: routes.product(slug),
      name: product.name,
      spec: product.specs.length
        ? product.specs.map((spec) => `${spec.label}: ${spec.value}`).join(" · ")
        : product.highlights.slice(0, 2).join(" · "),
      image: product.image,
      imageAlt: product.imageAlt,
    };
  });

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink-950 text-white">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050a12_0%,#071523_60%,#050a12_100%)]" />
        <div className="bg-grid-dark absolute inset-y-0 right-0 w-full [mask-image:radial-gradient(ellipse_55%_60%_at_72%_45%,black_15%,transparent_75%)] lg:w-3/5" />
        <div className="absolute top-[4%] right-[-6%] size-[46rem] rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.2),transparent_65%)]" />
        <div className="absolute -bottom-40 -left-40 size-[36rem] rounded-full bg-[radial-gradient(circle,rgb(13_101_145/0.18),transparent_65%)]" />
      </div>

      <Container className="grid grid-cols-1 items-center gap-14 pt-28 pb-14 sm:pt-32 lg:grid-cols-12 lg:gap-10 lg:pt-36 lg:pb-20 xl:gap-16">
        <div className="flex flex-col items-start gap-7 lg:col-span-6">
          <p style={enter(0)} className="hero-in inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-4 pl-1 text-[0.8rem] text-steel-300">
            <span className="rounded-full bg-brand-500/15 px-2.5 py-1 font-mono whitespace-nowrap text-[0.65rem] tracking-[0.14em] text-brand-300 uppercase">
              Since {site.foundingYear}
            </span>
            <span>
              Engineering &amp; manufacturing<span className="hidden sm:inline"> in Pakistan</span>
            </span>
          </p>

          <h1 id="hero-title" style={enter(90)} className="hero-in type-hero text-balance">
            Precision{" "}
            <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
              air engineering
            </span>{" "}
            for textile mills.
          </h1>

          <p style={enter(180)} className="hero-in type-lead max-w-xl text-pretty text-steel-300">
            Air humidification plants, waste collection systems and energy-efficient industrial fans —
            designed, manufactured and commissioned by Al-Anayat for spinning, weaving and ginning mills.
          </p>

          <div style={enter(270)} className="hero-in flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <ButtonLink href={routes.quote} size="lg">
              Request a quote
              <ArrowUpRight
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
              />
            </ButtonLink>
            <ButtonLink href={routes.products} variant="outlineDark" size="lg">
              Explore products
              <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5" />
            </ButtonLink>
          </div>

          <a
            href={site.phones[0].href}
            style={enter(360)}
            className="hero-in group mt-1 inline-flex items-center gap-3.5 rounded-full py-1 pr-2"
          >
            <span className="relative flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] transition-colors duration-300 group-hover:border-brand-400/60">
              <Phone aria-hidden className="size-4 text-brand-300" />
              <span aria-hidden className="absolute top-0.5 right-0.5 size-2 rounded-full bg-brand-400 ring-2 ring-ink-950" />
            </span>
            <span className="flex flex-col">
              <span className="text-xs text-steel-400">Speak directly with an engineer</span>
              <span className="text-[0.95rem] font-medium text-white transition-colors group-hover:text-brand-300">
                {site.phones[0].display}
              </span>
            </span>
          </a>
        </div>

        <div style={enter(200)} className="hero-in lg:col-span-6">
          <HeroShowcase slides={slides} />
        </div>
      </Container>

      <div className="border-t border-white/10 bg-ink-950/50">
        <Container>
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {figures.map((figure, index) => (
              <div
                key={figure.label}
                className={cn(
                  "flex flex-col gap-2 py-7 sm:py-9",
                  index > 0 && "lg:border-l lg:border-white/10 lg:pl-10",
                  index % 2 === 1 && "border-l border-white/10 pl-6 sm:pl-8",
                  index >= 2 && "border-t border-white/10 lg:border-t-0",
                )}
              >
                <dt className="order-2 text-sm text-steel-400">{figure.label}</dt>
                <dd className="type-stat order-1 text-white">
                  {figure.value}
                  <span className="text-brand-400">+</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>
    </section>
  );
}
