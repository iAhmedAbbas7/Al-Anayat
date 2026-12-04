"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useState, type FocusEvent, type PointerEvent } from "react";

import { cn } from "@/lib/cn";

export interface HeroSlide {
  slug: string;
  href: string;
  name: string;
  category: string;
  spec: string;
  image: StaticImageData;
  imageAlt: string;
}

const SLIDE_DURATION = "7s";
const CORNERS = [
  "top-4 left-4 border-t border-l",
  "top-4 right-4 border-t border-r",
  "bottom-4 left-4 border-b border-l",
  "bottom-4 right-4 border-b border-r",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Accessible auto-advancing showcase (WAI-ARIA carousel pattern). The active progress bar's CSS
 * animation drives advancement, so pausing (hover, focus, or the pause button) is exact, and
 * `prefers-reduced-motion` disables auto-advance entirely.
 */
export function HeroShowcase({ slides }: { slides: readonly HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const paused = userPaused || interacting;
  const current = slides[active];

  const advance = () => setActive((index) => (index + 1) % slides.length);
  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setInteracting(true);
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Al-Anayat systems"
      onPointerEnter={onPointerEnter}
      onPointerLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={onBlur}
    >
      <div className="relative aspect-[6/5] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(70%_62%_at_50%_40%,rgb(63_176_226/0.17),transparent_72%),linear-gradient(180deg,rgb(255_255_255/0.06),rgb(255_255_255/0.015))] sm:rounded-[2rem]">
        {CORNERS.map((corner) => (
          <span key={corner} aria-hidden className={cn("absolute size-5 border-brand-400/50", corner)} />
        ))}
        <div aria-hidden className="absolute inset-x-10 top-[76%] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <div aria-hidden className="absolute bottom-[17%] left-1/2 h-10 w-[58%] -translate-x-1/2 rounded-[100%] bg-black/60 blur-2xl" />

        {slides.map((slide, index) => (
          <div
            key={slide.slug}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}: ${slide.name}`}
            aria-hidden={index !== active}
            inert={index !== active}
            className={cn(
              "absolute inset-0 flex items-center justify-center px-[11%] pt-[13%] pb-[15%] transition-[opacity,transform] duration-700 ease-out-expo",
              index === active ? "scale-100 opacity-100" : "scale-[0.96] opacity-0",
            )}
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              preload={index === 0}
              sizes="(min-width: 1024px) 40rem, 92vw"
              className="h-full w-full object-contain drop-shadow-[0_36px_36px_rgb(0_0_0/0.5)]"
            />
          </div>
        ))}

        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 font-mono text-[0.68rem] tracking-[0.14em] uppercase sm:px-8 sm:pt-7">
          <span className="text-brand-300">
            {pad(active + 1)} <span className="text-steel-500">/ {pad(slides.length)}</span>
          </span>
          <span className="text-steel-400">{current.category}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="grid" aria-live={paused ? "polite" : "off"}>
          {slides.map((slide, index) => (
            <div
              key={slide.slug}
              aria-hidden={index !== active}
              className={cn(
                "col-start-1 row-start-1 transition-opacity duration-500",
                index === active ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <p className="type-h3 text-white">{slide.name}</p>
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-steel-400">{slide.spec}</p>
            </div>
          ))}
        </div>
        <Link
          href={current.href}
          prefetch
          className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-medium text-brand-300 transition-colors hover:text-white sm:self-auto"
        >
          View product
          <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="flex flex-1 gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.slug}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show ${slide.name}`}
              aria-current={index === active}
              className="relative h-9 flex-1 rounded"
            >
              <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded-full bg-white/15">
                <span
                  key={index === active ? `active-${active}` : `idle-${index}`}
                  className="hero-progress absolute inset-0 rounded-full bg-brand-400"
                  data-state={index < active ? "done" : index === active ? "active" : "idle"}
                  data-paused={paused}
                  style={{ ["--slide-duration" as string]: SLIDE_DURATION }}
                  onAnimationEnd={index === active ? advance : undefined}
                />
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setUserPaused((value) => !value)}
          aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-steel-300 transition-colors hover:border-white/30 hover:text-white"
        >
          {userPaused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
        </button>
      </div>
    </section>
  );
}
