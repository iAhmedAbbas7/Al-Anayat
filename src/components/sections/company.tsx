import { ArrowRight, ArrowUpRight, Droplets, MapPin, Wind, Zap, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import mark from "@/assets/images/brand/logo-mark.webp";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitWords, type WordSegment } from "@/components/ui/split-words";
import { clients } from "@/content/clients";
import { otherSectors } from "@/content/industries";
import { routes } from "@/content/navigation";
import { getProduct, products, type ProductSlug } from "@/content/products";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

import { NetworkMap } from "./network-map";

/** Reference year so "years in operation" is static at build time. */
const REFERENCE_YEAR = 2026;

/** Statement segments; the highlight uses the brand colour. */
const STATEMENT: readonly WordSegment[] = [
  { text: `Since ${site.foundingYear}, we've engineered` },
  { text: "the air", className: "text-brand-600" },
  { text: "that Pakistan's mills run on." },
];

const PILLARS: readonly { icon: LucideIcon; label: string; title: string; body: string; product: ProductSlug }[] = [
  {
    icon: Zap,
    label: "Energy",
    title: "Lower power, higher performance",
    body: "Fans engineered for higher efficiency at lower power consumption across a wide operating range.",
    product: "carbon-hybrid-fibre-fan",
  },
  {
    icon: Droplets,
    label: "Water",
    title: "Cleaner water, less pollution",
    body: "304 stainless-steel rotary filtration keeps air-washer water clean and reduces water pollution.",
    product: "rotary-water-filter",
  },
  {
    icon: Wind,
    label: "Air",
    title: "Cleaner air at the source",
    body: "Waste collection systems that remove lint, dust and other contaminants from the air.",
    product: "dust-collection-system",
  },
];

const CORNERS = [
  "top-4 left-4 border-t border-l",
  "top-4 right-4 border-t border-r",
  "bottom-4 left-4 border-b border-l",
  "bottom-4 right-4 border-b border-r",
] as const;

const vars = (values: Record<string, string | number>) => values as CSSProperties;


function EstablishedCard() {
  const years = Math.floor((REFERENCE_YEAR - site.foundingYear) / 5) * 5;
  const facts = [
    { value: `${years}+`, label: "Years" },
    { value: String(products.length), label: "Products" },
    { value: `${clients.length}+`, label: "Mills served" },
  ];
  return (
    <div className="reveal reveal-zoom relative isolate flex min-h-[26rem] flex-col overflow-hidden rounded-[2rem] bg-ink-950 p-8 text-white sm:p-10 lg:col-span-5">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_80%_100%,black,transparent)]" />
        <div className="absolute -right-24 -bottom-24 size-[28rem] rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.32),transparent_65%)]" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <Image src={mark} alt="" sizes="96px" className="h-10 w-auto" />
        <span className="font-mono text-[0.65rem] tracking-[0.16em] text-steel-400 uppercase">
          Head office · {site.offices[0].city}
        </span>
      </div>
      <p className="mt-auto pt-14 font-mono text-xs tracking-[0.18em] text-brand-300 uppercase">Established</p>
      <p className="est-number mt-2 font-display text-[clamp(5.5rem,3.6rem+6vw,9.5rem)] leading-[0.88] font-semibold tracking-[-0.05em] [font-stretch:118%]">
        {site.foundingYear}
      </p>
      <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-steel-400">{fact.label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tracking-tight [font-stretch:112%]">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Company() {
  return (
    <section aria-labelledby="company-title" className="relative isolate overflow-hidden bg-canvas py-20 sm:py-24 lg:py-32">
      <Container>
        {/* 1 — Who we are */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          <div className="flex flex-col lg:col-span-7 lg:pr-6">
            <Eyebrow className="reveal">About Al-Anayat</Eyebrow>
            <h2
              id="company-title"
              className="reveal reveal-words mt-6 font-display text-[clamp(2.2rem,1.3rem+3vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance text-ink-950 [font-stretch:110%]"
            >
              <SplitWords segments={STATEMENT} />
            </h2>
            <p className="reveal mt-5 font-display text-xl font-semibold tracking-tight text-steel-500 [font-stretch:110%]" style={vars({ "--reveal-delay": "450ms" })}>
              {site.tagline}.
            </p>
            <p className="reveal type-lead mt-8 max-w-2xl text-pretty text-steel-700">
              An engineering and manufacturing company specialising in air conditioning, automated heating,
              ventilation and waste collection systems. Every system is custom designed to fit its environment —
              reliable, cost-effective and flexible enough to match any requirement.
            </p>
            <ul className="reveal mt-8 flex flex-wrap gap-2 lg:mt-auto lg:pt-8" aria-label="Industries served">
              {["Textiles", ...otherSectors].map((sector) => (
                <li key={sector} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink-900">
                  {sector}
                </li>
              ))}
            </ul>
          </div>
          <EstablishedCard />
        </div>

        {/* 2 — Mission & vision, told through the products that deliver it */}
        <div className="mt-24 lg:mt-32">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="reveal lg:col-span-7">
              <Eyebrow>Mission &amp; vision</Eyebrow>
              <h3 className="mt-5 font-display text-[clamp(1.9rem,1.2rem+2.2vw,3.2rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-ink-950 [font-stretch:110%]">
                Energy efficient. Environmentally responsible.
              </h3>
            </div>
            <p className="reveal max-w-md text-pretty text-steel-700 lg:col-span-5 lg:justify-self-end" style={vars({ "--reveal-delay": "120ms" })}>
              We manufacture products that are energy efficient and environmentally friendly — leading through
              innovation, sustainability and solutions customised to every client.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 lg:mt-14 lg:gap-5">
            {PILLARS.map((pillar, index) => {
              const product = getProduct(pillar.product);
              return (
                <li
                  key={pillar.label}
                  className="reveal group flex flex-col overflow-hidden rounded-[2rem] border border-line bg-white transition-[border-color,box-shadow] duration-500 ease-out-expo hover:border-brand-300 hover:shadow-[0_30px_60px_-30px_rgb(13_101_145/0.35)]"
                  style={vars({ "--reveal-delay": `${index * 110}ms` })}
                >
                  <div className="bg-stage relative flex aspect-[16/10] items-center justify-center overflow-hidden p-10">
                    {CORNERS.map((corner) => (
                      <span key={corner} aria-hidden className={cn("absolute size-3.5 border-brand-500/40", corner)} />
                    ))}
                    <Image
                      src={product.image}
                      alt={product.imageAlt}
                      sizes="(min-width: 768px) 30vw, 90vw"
                      style={{ maxWidth: `min(100%, ${product.maxDisplayWidth}px)` }}
                      className="h-auto max-h-full w-auto object-contain drop-shadow-[0_22px_24px_rgb(8_17_28/0.22)] transition-transform duration-700 ease-out-expo group-hover:scale-[1.06]"
                    />
                    <span className="absolute top-5 left-6 inline-flex items-center gap-2 rounded-full border border-line bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink-900 backdrop-blur">
                      <pillar.icon aria-hidden className="size-3.5 text-brand-600" strokeWidth={2} />
                      {pillar.label}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 border-t border-line p-7">
                    <h4 className="font-display text-xl font-semibold tracking-tight text-ink-950 [font-stretch:106%]">
                      {pillar.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-pretty text-steel-700">{pillar.body}</p>
                    <Link
                      href={routes.product(product.slug)}
                      prefetch
                      className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-brand-700 hover:text-brand-800"
                    >
                      {product.name}
                      <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 3 — Where we work */}
        <div className="mt-24 grid grid-cols-1 items-center gap-10 lg:mt-32 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <NetworkMap />
          </div>
          <div className="flex flex-col gap-6 lg:col-span-6">
            <Eyebrow className="reveal">Where we work</Eyebrow>
            <h3 className="reveal font-display text-[clamp(1.9rem,1.2rem+2.2vw,3.2rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-ink-950 [font-stretch:110%]">
              Rooted in Okara. Trusted across Pakistan.
            </h3>
            <p className="reveal text-pretty text-steel-700">
              From our head office in Okara and our office in Karachi, we deliver and support projects for mills in
              Karachi, Kotri, Nooriabad and Faisalabad.
            </p>
            <ul className="mt-2 flex flex-col gap-3">
              {site.offices.map((office, index) => (
                <li key={office.name} className="reveal" style={vars({ "--reveal-delay": `${index * 100}ms` })}>
                  <a
                    href={office.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-4 rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-500 ease-out-expo hover:border-brand-300 hover:shadow-[0_24px_50px_-30px_rgb(13_101_145/0.4)]"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink-950 text-brand-300 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white">
                      <MapPin aria-hidden className="size-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[0.66rem] tracking-[0.16em] text-brand-700 uppercase">
                        {index === 0 ? "Head office" : "Regional office"}
                      </span>
                      <span className="mt-1 block text-lg font-semibold text-ink-950">
                        {office.city}, {office.region}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-steel-600">
                        {office.address}
                        <span className="sr-only"> (opens Google Maps)</span>
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="mt-1 size-5 shrink-0 text-steel-400 transition-[rotate,color] duration-300 group-hover:rotate-45 group-hover:text-brand-600"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
