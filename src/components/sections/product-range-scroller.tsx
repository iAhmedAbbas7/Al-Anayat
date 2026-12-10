"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import type { ProductLinkData } from "@/components/products/card-data";
import { CornerMarks } from "@/components/ui/corner-marks";
import { LinkArrow } from "@/components/ui/link-arrow";
import type { Spec } from "@/content/types";
import { useCrossing } from "@/hooks/use-crossing";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";
import { revealDelay } from "@/lib/motion";

interface RangeProduct extends ProductLinkData {
  specs: readonly Spec[];
}

export interface RangeFamily {
  slug: string;
  name: string;
  summary: string;
  count: number;
  href: string;
  products: readonly RangeProduct[];
}

interface ActiveState {
  family: number;
  product: number;
}

export function ProductRangeScroller({ families }: { families: readonly RangeFamily[] }) {
  const [active, setActive] = useState<ActiveState>({ family: 0, product: 0 });
  const rootRef = useRef<HTMLDivElement>(null);

  useCrossing(rootRef, { selector: "[data-product]", rootMargin: "-45% 0px -45% 0px" }, (card) =>
    setActive({ family: Number(card.dataset.family), product: Number(card.dataset.product) }),
  );

  return (
    <div ref={rootRef} className="mt-12 grid grid-cols-1 gap-x-16 lg:mt-20 lg:grid-cols-12">
      <div className="hidden lg:col-span-4 lg:block">
        <div className="reveal sticky top-28">
          <FamilyPanel families={families} active={active} />
        </div>
      </div>

      <div className="flex flex-col gap-14 lg:col-span-8 lg:gap-28">
        {families.map((family, familyIndex) => (
          <div key={family.slug} id={`family-${family.slug}`}>
            <div className="sticky top-16 z-20 -mx-5 mb-5 flex items-center justify-between gap-4 border-b border-white/10 bg-ink-950/85 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:hidden">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[0.68rem] text-brand-300">
                  {twoDigits(familyIndex + 1)}
                </span>
                <h3 className="text-[0.95rem] font-semibold">{family.name}</h3>
              </div>
              <Link href={family.href} className="shrink-0 font-mono text-xs text-steel-400">
                {family.count} →
              </Link>
            </div>

            <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 scrollbar-none gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
              {family.products.map((product, productIndex) => (
                <li
                  key={product.slug}
                  data-family={familyIndex}
                  data-product={productIndex}
                  className="reveal w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto"
                  style={revealDelay((productIndex % 2) * 110)}
                >
                  <RangeCard
                    product={product}
                    code={`${twoDigits(familyIndex + 1)}.${twoDigits(productIndex + 1)}`}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function FamilyPanel({
  families,
  active,
}: {
  families: readonly RangeFamily[];
  active: ActiveState;
}) {
  return (
    <div className="flex flex-col">
      <div
        aria-hidden
        className="relative h-20 font-display text-[5rem] leading-none font-semibold font-stretch-118%"
      >
        {families.map((family, index) => (
          <span
            key={family.slug}
            className={cn(
              "absolute top-0 left-0 text-transparent transition-[opacity,translate] duration-700 ease-out-expo [-webkit-text-stroke:1px_rgb(255_255_255/0.3)]",
              index === active.family ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
            )}
          >
            {twoDigits(index + 1)}
          </span>
        ))}
      </div>

      <div className="mt-8 grid">
        {families.map((family, index) => (
          <div
            key={family.slug}
            inert={index !== active.family}
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,translate,filter] duration-700 ease-out-expo",
              index === active.family
                ? "blur-0 translate-y-0 opacity-100"
                : "translate-y-3 opacity-0 blur-sm",
            )}
          >
            <h3 className="font-display text-[clamp(1.75rem,1.1rem+1.4vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-white font-stretch-110%">
              {family.name}
            </h3>
            <p className="mt-4 max-w-sm leading-relaxed text-pretty text-steel-400">
              {family.summary}
            </p>
            <Link
              href={family.href}
              className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition-colors hover:text-white"
            >
              All {family.count} products
              <LinkArrow direction="forward" group="link" />
            </Link>
          </div>
        ))}
      </div>

      <ol className="mt-12 border-t border-white/10" aria-label="Product families">
        {families.map((family, index) => {
          const progress =
            index < active.family
              ? 1
              : index === active.family
                ? (active.product + 1) / family.products.length
                : 0;
          return (
            <li key={family.slug} className="border-b border-white/10">
              <a
                href={`#family-${family.slug}`}
                aria-current={index === active.family ? "step" : undefined}
                className={cn(
                  "flex items-center justify-between gap-4 py-4 text-sm transition-colors duration-300",
                  index === active.family ? "text-white" : "text-steel-500 hover:text-steel-300",
                )}
              >
                <span className="flex items-center gap-4">
                  <span className="font-mono text-[0.68rem]">{twoDigits(index + 1)}</span>
                  {family.name}
                </span>
                <span
                  aria-hidden
                  className="relative h-0.5 w-14 shrink-0 overflow-hidden rounded-full bg-white/10"
                >
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-brand-400 transition-[width] duration-500 ease-out-expo"
                    style={{ width: `${progress * 100}%` }}
                  />
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function RangeCard({ product, code }: { product: RangeProduct; code: string }) {
  return (
    <Link
      href={product.href}
      prefetch
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/3 transition-[border-color,background-color,box-shadow] duration-500 ease-out-expo hover:border-brand-400/40 hover:bg-white/5 hover:shadow-[0_30px_60px_-30px_rgb(24_152_208/0.45)]"
    >
      <div className="relative flex aspect-16/11 items-center justify-center overflow-hidden bg-[radial-gradient(65%_60%_at_50%_45%,rgb(63_176_226/0.2),transparent_72%)] p-9">
        <CornerMarks inset={4} className="size-3.5 border-brand-400/40" />
        <div
          aria-hidden
          className="absolute bottom-[13%] left-1/2 h-6 w-1/2 -translate-x-1/2 rounded-[100%] bg-black/60 blur-xl"
        />
        <Image
          src={product.image}
          alt={product.imageAlt}
          sizes="(min-width: 1024px) 26rem, (min-width: 640px) 45vw, 80vw"
          style={{ maxWidth: `min(100%, ${product.maxDisplayWidth}px)` }}
          className="relative h-auto max-h-full w-auto object-contain drop-shadow-[0_24px_24px_rgb(0_0_0/0.5)] transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
        />
        <span className="absolute top-5 left-6 font-mono text-[0.62rem] tracking-[0.16em] text-steel-500">
          {code}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 border-t border-white/10 p-6">
        <div className="flex items-start justify-between gap-4">
          <h4 className="type-h3 text-[1.15rem] text-white">{product.name}</h4>
          <ArrowUpRight
            aria-hidden
            className="mt-0.5 size-5 text-steel-500 transition-[color,rotate] duration-300 group-hover:rotate-45 group-hover:text-brand-300"
          />
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-steel-400">{product.summary}</p>
        <dl className="mt-auto grid gap-2 pt-3">
          {product.specs.map((spec) => (
            <div
              key={spec.label}
              className="flex items-baseline justify-between gap-4 border-t border-white/7 pt-2.5"
            >
              <dt className="shrink-0 font-mono text-[0.62rem] tracking-[0.14em] text-steel-500 uppercase">
                {spec.label}
              </dt>
              <dd className="text-right text-xs text-pretty text-steel-200">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Link>
  );
}
