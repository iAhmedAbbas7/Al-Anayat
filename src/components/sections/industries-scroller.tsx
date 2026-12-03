"use client";

import { ArrowRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { cn } from "@/lib/cn";

export interface IndustryStep {
  slug: string;
  name: string;
  summary: string;
  href: string;
  count: number;
  productName: string;
  image: StaticImageData;
  imageAlt: string;
  products: readonly string[];
}

const CORNERS = [
  "top-5 left-5 border-t border-l",
  "top-5 right-5 border-t border-r",
  "bottom-5 left-5 border-b border-l",
  "bottom-5 right-5 border-b border-r",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Scroll-driven story: the step crossing the middle of the viewport becomes active, and the pinned
 * stage (desktop) swaps to its product. Below `lg`, each step carries its own visual instead.
 */
export function IndustriesScroller({ steps }: { steps: readonly IndustryStep[] }) {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    stepRefs.current.forEach((element) => element && observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-16">
      <div className="hidden lg:col-span-6 lg:block">
        <div className="reveal reveal-zoom sticky top-28">
          <Stage steps={steps} active={active} />
        </div>
      </div>

      <ol className="flex flex-col gap-5 lg:col-span-6 lg:gap-0">
        {steps.map((step, index) => (
          <li
            key={step.slug}
            ref={(element) => {
              stepRefs.current[index] = element;
            }}
            data-index={index}
            className="reveal flex items-center lg:min-h-[78vh]"
          >
            <article
              className={cn(
                "relative w-full overflow-hidden rounded-[1.75rem] border border-line bg-white p-6 transition-[opacity,border-color,box-shadow] duration-700 ease-out-expo sm:p-8 lg:max-w-xl lg:overflow-visible lg:rounded-none lg:border-0 lg:border-l-2 lg:bg-transparent lg:py-2 lg:pr-0 lg:pl-10",
                index === active ? "lg:border-brand-500 lg:opacity-100" : "lg:border-line lg:opacity-35",
              )}
            >
              <MobileVisual step={step} />

              <p className="flex items-center gap-3 font-mono text-xs tracking-[0.14em] uppercase">
                <span className="text-brand-700">{pad(index + 1)}</span>
                <span aria-hidden className="h-px w-8 bg-steel-300" />
                <span className="text-steel-600">{step.count} products</span>
              </p>
              <h3 className="type-h2 mt-5 text-ink-950">{step.name}</h3>
              <p className="type-lead mt-5 text-pretty text-steel-700">{step.summary}</p>

              <ul className="mt-7 flex flex-wrap gap-2" aria-label={`Key ${step.name.toLowerCase()} products`}>
                {step.products.map((product) => (
                  <li
                    key={product}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-ink-900"
                  >
                    <span aria-hidden className="size-1.5 rounded-full bg-brand-500" />
                    {product}
                  </li>
                ))}
              </ul>

              <Link href={step.href} className="group mt-9 inline-flex items-center gap-3.5 text-sm font-semibold text-ink-950">
                <span className="flex size-11 items-center justify-center rounded-full bg-ink-950 text-white transition-colors duration-300 group-hover:bg-brand-600">
                  <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
                Explore {step.name.toLowerCase()}
              </Link>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stage({ steps, active }: { steps: readonly IndustryStep[]; active: number }) {
  return (
    <div className="relative h-[min(42rem,calc(100svh-9rem))] overflow-hidden rounded-[2rem] bg-ink-950 text-white shadow-[0_50px_100px_-40px_rgb(5_10_18/0.6)]">
      <div aria-hidden className="absolute inset-0">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]" />
        <div className="absolute top-[38%] left-1/2 size-[34rem] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.3),transparent_65%)]" />
        <div className="absolute bottom-[15%] left-1/2 h-12 w-[55%] -translate-x-1/2 rounded-[100%] bg-black/70 blur-2xl" />
      </div>
      {CORNERS.map((corner) => (
        <span key={corner} aria-hidden className={cn("absolute size-5 border-brand-400/50", corner)} />
      ))}

      {/* Giant outlined index */}
      <div aria-hidden className="absolute top-9 right-10 z-10 font-display text-[4.25rem] leading-none font-semibold [font-stretch:118%]">
        {steps.map((step, index) => (
          <span
            key={step.slug}
            className={cn(
              "absolute top-0 right-0 text-transparent transition-[opacity,translate] duration-700 ease-out-expo [-webkit-text-stroke:1px_rgb(255_255_255/0.32)]",
              index === active ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0",
            )}
          >
            {pad(index + 1)}
          </span>
        ))}
      </div>

      <p className="absolute top-8 left-8 font-mono text-[0.68rem] tracking-[0.16em] text-brand-300 uppercase">
        Applications <span className="text-steel-500">/ {pad(steps.length)}</span>
      </p>

      {steps.map((step, index) => (
        <div
          key={step.slug}
          aria-hidden={index !== active}
          className={cn(
            "absolute inset-0 flex items-center justify-center px-[14%] pt-[24%] pb-[22%] transition-[opacity,scale,translate,filter] duration-[900ms] ease-out-expo",
            index === active ? "translate-y-0 scale-100 opacity-100 blur-0" : "translate-y-6 scale-90 opacity-0 blur-md",
          )}
        >
          <Image
            src={step.image}
            alt={index === active ? step.imageAlt : ""}
            sizes="(min-width: 1024px) 40vw, 1px"
            className="h-full w-full animate-float object-contain drop-shadow-[0_40px_40px_rgb(0_0_0/0.55)]"
            style={{ animationDelay: `${index * -1.3}s` } as CSSProperties}
          />
        </div>
      ))}

      <div className="absolute inset-x-8 bottom-8 flex items-end justify-between gap-6">
        <div className="grid">
          {steps.map((step, index) => (
            <p
              key={step.slug}
              aria-hidden={index !== active}
              className={cn(
                "col-start-1 row-start-1 transition-opacity duration-500",
                index === active ? "opacity-100" : "opacity-0",
              )}
            >
              <span className="block font-mono text-[0.65rem] tracking-[0.16em] text-steel-500 uppercase">Featured</span>
              <span className="mt-1 block text-sm font-medium text-white">{step.productName}</span>
            </p>
          ))}
        </div>
        <div aria-hidden className="flex gap-1.5">
          {steps.map((step, index) => (
            <span
              key={step.slug}
              className={cn(
                "h-1 rounded-full transition-[width,background-color] duration-500 ease-out-expo",
                index === active ? "w-8 bg-brand-400" : "w-3 bg-white/20",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MobileVisual({ step }: { step: IndustryStep }) {
  return (
    <div className="relative mb-7 aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-ink-950 lg:hidden">
      <div aria-hidden className="absolute top-1/2 left-1/2 size-[22rem] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.3),transparent_65%)]" />
      <div aria-hidden className="absolute bottom-[12%] left-1/2 h-8 w-[55%] -translate-x-1/2 rounded-[100%] bg-black/70 blur-xl" />
      <Image
        src={step.image}
        alt={step.imageAlt}
        sizes="(min-width: 640px) 36rem, 90vw"
        className="relative h-full w-full object-contain p-[12%] drop-shadow-[0_24px_24px_rgb(0_0_0/0.55)]"
      />
      <span className="absolute top-4 left-4 font-mono text-[0.62rem] tracking-[0.16em] text-brand-300 uppercase">
        {step.productName}
      </span>
    </div>
  );
}
