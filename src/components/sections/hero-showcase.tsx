"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useState } from "react";

import { CornerMarks } from "@/components/ui/corner-marks";
import { LinkArrow } from "@/components/ui/link-arrow";
import { PlayPauseIcon } from "@/components/ui/play-pause-icon";
import { useInteractionPause } from "@/hooks/use-interaction-pause";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";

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
const LEAD_IMAGE = { preload: true } as const;
const QUEUED_IMAGE = { loading: "eager", fetchPriority: "low" } as const;

export function HeroShowcase({ slides }: { slides: readonly HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, pauseHandlers] = useInteractionPause();
  const paused = userPaused || interacting;
  const current = slides[active];

  const advance = () => setActive((index) => (index + 1) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Al-Anayat systems"
      {...pauseHandlers}
    >
      <div className="relative aspect-6/5 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(70%_62%_at_50%_40%,rgb(63_176_226/0.17),transparent_72%),linear-gradient(180deg,rgb(255_255_255/0.06),rgb(255_255_255/0.015))] sm:rounded-4xl">
        <CornerMarks inset={4} className="size-5 border-brand-400/50" />
        <div
          aria-hidden
          className="absolute inset-x-10 top-[76%] h-px bg-linear-to-r from-transparent via-white/15 to-transparent"
        />
        <div
          aria-hidden
          className="absolute bottom-[17%] left-1/2 h-10 w-[58%] -translate-x-1/2 rounded-[100%] bg-black/60 blur-2xl"
        />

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
              {...(index === 0 ? LEAD_IMAGE : QUEUED_IMAGE)}
              src={slide.image}
              alt={slide.imageAlt}
              sizes="(min-width: 1024px) 40rem, 92vw"
              className="h-full w-full object-contain drop-shadow-[0_36px_36px_rgb(0_0_0/0.5)]"
            />
          </div>
        ))}

        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 font-mono text-[0.68rem] tracking-[0.14em] uppercase sm:px-8 sm:pt-7">
          <span className="text-brand-300">
            {twoDigits(active + 1)}{" "}
            <span className="text-steel-500">/ {twoDigits(slides.length)}</span>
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
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-steel-400">
                {slide.spec}
              </p>
            </div>
          ))}
        </div>
        <Link
          href={current.href}
          prefetch
          className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-medium text-brand-300 transition-colors hover:text-white sm:self-auto"
        >
          View product
          <LinkArrow direction="out" group="link" />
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
                  style={{ "--slide-duration": SLIDE_DURATION }}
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
          <PlayPauseIcon paused={userPaused} />
        </button>
      </div>
    </section>
  );
}
