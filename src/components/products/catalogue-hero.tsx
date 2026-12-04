import { ArrowDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Container, Eyebrow } from "@/components/ui/primitives";
import { industries } from "@/content/industries";
import { routes } from "@/content/navigation";
import {
  getProduct,
  getProductsByFamily,
  productFamilies,
  products,
  type ProductSlug,
} from "@/content/products";
import type { ProductFamilySlug } from "@/content/types";
import { cn } from "@/lib/cn";

/** Representative render for each family tile. */
const FAMILY_VISUAL: Record<ProductFamilySlug, ProductSlug> = {
  "air-handling": "air-washer",
  fans: "radial-fan",
  filtration: "rotary-air-filter",
  controls: "automation-panel",
};

const CORNERS = [
  "top-3 left-3 border-t border-l",
  "top-3 right-3 border-t border-r",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
] as const;

/** Staggered CSS entrance (no JavaScript, so the hero never waits on hydration). */
const enter = (ms: number) => ({ ["--hero-delay" as string]: `${ms}ms` }) as CSSProperties;
const pad = (value: number) => String(value).padStart(2, "0");

export function CatalogueHero() {
  const facts = [
    { value: products.length, label: "Products" },
    { value: productFamilies.length, label: "Families" },
    { value: industries.length, label: "Applications" },
  ];

  return (
    <section aria-labelledby="catalogue-title" className="relative isolate overflow-hidden bg-ink-950 text-white">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050a12_0%,#071523_58%,#050a12_100%)]" />
        <div className="bg-grid-dark absolute inset-0 mask-[radial-gradient(ellipse_75%_60%_at_50%_22%,black_15%,transparent_75%)]" />
        <div className="absolute -top-80 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.2),transparent_62%)]" />
        <div className="absolute -bottom-56 -left-40 size-144 rounded-full bg-[radial-gradient(circle,rgb(13_101_145/0.16),transparent_65%)]" />
      </div>

      <Container className="pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-24">
        <nav aria-label="Breadcrumb" style={enter(0)} className="hero-in">
          <ol className="flex items-center gap-2.5 font-mono text-[0.68rem] tracking-[0.16em] text-steel-500 uppercase">
            <li>
              <Link href={routes.home} className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden className="text-steel-700">
              /
            </li>
            <li aria-current="page" className="text-steel-300">
              Products
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <div style={enter(60)} className="hero-in">
              <Eyebrow tone="dark">Product catalogue</Eyebrow>
            </div>
            <h1 id="catalogue-title" style={enter(140)} className="hero-in type-hero mt-6 text-balance">
              From the air washer{" "}
              <span className="bg-linear-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
                to the bale press.
              </span>
            </h1>
          </div>

          <div style={enter(220)} className="hero-in lg:col-span-5 lg:pb-1.5">
            <p className="type-lead max-w-xl text-pretty text-steel-300">
              Every component of a mill&apos;s air and waste systems, designed, manufactured and commissioned by
              Al-Anayat.
            </p>
            <dl className="mt-7 grid max-w-md grid-cols-3 border-t border-white/10 pt-5">
              {facts.map((fact, index) => (
                <div key={fact.label} className={cn("flex flex-col gap-1.5", index > 0 && "border-l border-white/10 pl-4 sm:pl-6")}>
                  <dt className="order-2 text-xs text-steel-400">{fact.label}</dt>
                  <dd className="order-1 font-display text-[1.9rem] leading-none font-semibold tracking-[-0.03em] text-white tabular-nums font-stretch-115%">
                    {pad(fact.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <ul aria-label="Product families" className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-16 lg:grid-cols-4 lg:gap-5">
          {productFamilies.map((family, index) => {
            const visual = getProduct(FAMILY_VISUAL[family.slug]);
            const count = getProductsByFamily(family.slug).length;
            return (
              <li key={family.slug} style={enter(320 + index * 90)} className="hero-in">
                <a
                  href={`#${family.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-white/10 bg-white/3.5 transition-[border-color,background-color,box-shadow] duration-500 ease-out-expo hover:border-brand-400/45 hover:bg-white/6 hover:shadow-[0_30px_60px_-30px_rgb(24_152_208/0.55)]"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-[radial-gradient(60%_58%_at_50%_46%,rgb(63_176_226/0.22),transparent_72%)]">
                    {CORNERS.map((corner) => (
                      <span key={corner} aria-hidden className={cn("absolute size-3 border-brand-400/40", corner)} />
                    ))}
                    <span
                      aria-hidden
                      className="absolute bottom-[12%] left-1/2 h-5 w-1/2 -translate-x-1/2 rounded-[100%] bg-black/55 blur-xl"
                    />
                    <Image
                      src={visual.image}
                      alt=""
                      preload
                      sizes="(min-width: 1024px) 18rem, 46vw"
                      className="absolute inset-0 m-auto h-[72%] w-[80%] object-contain drop-shadow-[0_22px_22px_rgb(0_0_0/0.5)] transition-transform duration-700 ease-out-expo group-hover:scale-[1.06]"
                    />
                    <span className="absolute top-3.5 left-4 font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 sm:top-4 sm:left-5">
                      {pad(index + 1)}
                    </span>
                  </span>
                  <span className="flex flex-1 items-end justify-between gap-3 border-t border-white/10 p-4 sm:p-5">
                    <span className="flex flex-col gap-1.5">
                      <span className="text-[0.9rem] leading-snug font-semibold text-white sm:text-base">{family.name}</span>
                      <span className="font-mono text-[0.62rem] tracking-[0.14em] text-steel-400 uppercase">
                        {count} products
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-steel-300 transition-[background-color,border-color,color] duration-300 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white sm:flex"
                    >
                      <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
