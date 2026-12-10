"use client";

import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";

import { CornerMarks } from "@/components/ui/corner-marks";
import { PlayPauseIcon } from "@/components/ui/play-pause-icon";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitWords } from "@/components/ui/split-words";
import { useInView } from "@/hooks/use-in-view";
import { useInteractionPause } from "@/hooks/use-interaction-pause";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";
import { revealDelay } from "@/lib/motion";

interface DeliveredProject {
  summary: string;
  location: string;
  figure?: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
  shortName: string;
  monogram: string;
  visual: StaticImageData;
  delivered: readonly DeliveredProject[];
}

const SLIDE_DURATION = "10s";
const roundButton =
  "flex size-11 items-center justify-center rounded-full border border-white/15 text-steel-200 transition-colors hover:border-white/35 hover:text-white";
export function TestimonialShowcase({ items }: { items: readonly TestimonialItem[] }) {
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, pauseHandlers] = useInteractionPause();
  const rootRef = useRef<HTMLElement>(null);
  const seen = useInView(rootRef, { threshold: 0.3, once: true });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const paused = userPaused || interacting || !seen;

  const go = (index: number) => setActive((index + items.length) % items.length);
  const advance = () => setActive((index) => (index + 1) % items.length);
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: items.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (moves[event.key] + items.length) % items.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      ref={rootRef}
      aria-labelledby="testimonials-title"
      {...pauseHandlers}
      className="relative isolate overflow-hidden bg-ink-950 py-20 text-white sm:py-24 lg:py-32 pointer-coarse:content-auto"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_70%_60%_at_70%_40%,black,transparent)]" />
        <div className="absolute top-[30%] right-[-8%] size-200 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.2),transparent_65%)]" />
      </div>

      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="reveal max-w-xl">
            <Eyebrow tone="dark">In their words</Eyebrow>
            <h2 id="testimonials-title" className="mt-5 type-h2 text-balance">
              What mill leaders say.
            </h2>
          </div>
          <div className="reveal flex items-center gap-3" style={revealDelay(100)}>
            <span className="mr-2 font-mono text-sm text-steel-500">
              <span className="text-white">{twoDigits(active + 1)}</span> /{" "}
              {twoDigits(items.length)}
            </span>
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => go(active - 1)}
              className={roundButton}
            >
              <ArrowLeft aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => go(active + 1)}
              className={roundButton}
            >
              <ArrowRight aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              aria-label={userPaused ? "Play testimonials" : "Pause testimonials"}
              onClick={() => setUserPaused((value) => !value)}
              className={roundButton}
            >
              <PlayPauseIcon paused={userPaused} className="size-4" />
            </button>
          </div>
        </div>

        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${active}`}
          aria-live={paused ? "polite" : "off"}
          className="reveal mt-14 grid grid-cols-1 items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14"
          style={revealDelay(150)}
        >
          <div className="grid lg:col-span-7">
            {items.map((item, index) => {
              const current = index === active;
              return (
                <figure
                  key={item.author}
                  aria-hidden={!current}
                  className={cn(
                    "col-start-1 row-start-1 transition-opacity duration-500",
                    current ? "opacity-100" : "pointer-events-none opacity-0",
                  )}
                >
                  <span
                    aria-hidden
                    className="block h-12 bg-linear-to-b from-brand-300 to-brand-600 bg-clip-text font-display text-[6.5rem] leading-[0.85] font-semibold text-transparent"
                  >
                    “
                  </span>
                  <blockquote
                    key={current ? `quote-${active}-${seen}` : `idle-${index}`}
                    className={cn(
                      "mt-6 font-display text-[clamp(1.75rem,1.1rem+2.1vw,3.15rem)] leading-[1.13] font-medium tracking-tight text-balance font-stretch-104%",
                      current && seen && "words-live",
                    )}
                  >
                    <SplitWords segments={[{ text: item.quote }]} />
                  </blockquote>
                  <figcaption className="mt-10 flex items-center gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-400 to-brand-700 font-display text-lg font-semibold font-stretch-110% ring-4 ring-white/5">
                      {item.monogram}
                    </span>
                    <span>
                      <span className="block font-semibold">{item.author}</span>
                      <span className="block text-sm text-steel-400">
                        {item.role}, {item.company}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/3 shadow-[0_40px_100px_-50px_rgb(24_152_208/0.6)]">
              <div className="relative aspect-16/11 overflow-hidden bg-[radial-gradient(65%_60%_at_50%_48%,rgb(63_176_226/0.22),transparent_72%)]">
                <CornerMarks inset={4} className="size-4 border-brand-400/40" />
                <div
                  aria-hidden
                  className="absolute bottom-[13%] left-1/2 h-8 w-1/2 -translate-x-1/2 rounded-[100%] bg-black/60 blur-xl"
                />
                {items.map((item, index) => (
                  <div
                    key={item.author}
                    aria-hidden
                    className={cn(
                      "absolute inset-0 flex items-center justify-center px-[14%] pt-[18%] pb-[13%] transition-[opacity,scale,filter] duration-700 ease-out-expo",
                      index === active
                        ? "blur-0 scale-100 opacity-100"
                        : "scale-95 opacity-0 blur-sm",
                    )}
                  >
                    <Image
                      src={item.visual}
                      alt=""
                      sizes="(min-width: 1024px) 28rem, 90vw"
                      className="h-full w-full object-contain drop-shadow-[0_28px_28px_rgb(0_0_0/0.5)]"
                    />
                  </div>
                ))}
                <span className="absolute top-6 left-7 font-mono text-[0.62rem] tracking-[0.16em] text-steel-400 uppercase">
                  {twoDigits(active + 1)} · Delivered
                </span>
              </div>

              <div className="grid border-t border-white/10 p-6 sm:p-7">
                {items.map((item, index) => (
                  <div
                    key={item.author}
                    aria-hidden={index !== active}
                    className={cn(
                      "col-start-1 row-start-1 transition-opacity duration-500",
                      index === active ? "opacity-100" : "pointer-events-none opacity-0",
                    )}
                  >
                    <p className="type-eyebrow text-steel-500">Delivered for {item.shortName}</p>
                    <ul className="mt-2 divide-y divide-white/10">
                      {item.delivered.map((project) => (
                        <li
                          key={`${project.summary}-${project.location}`}
                          className="flex items-start justify-between gap-4 py-3.5"
                        >
                          <span>
                            <span className="block text-sm leading-relaxed text-steel-200">
                              {project.summary}
                            </span>
                            <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-steel-500">
                              <MapPin aria-hidden className="size-3.5 text-brand-300" />
                              {project.location}
                            </span>
                          </span>
                          {project.figure ? (
                            <span className="shrink-0 rounded-full border border-brand-400/30 bg-brand-500/10 px-2.5 py-1 font-mono text-[0.62rem] tracking-[0.12em] text-brand-200 uppercase">
                              {project.figure}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Testimonials"
          className="reveal mt-14 grid grid-cols-3 gap-3 sm:gap-6 lg:mt-20"
          style={revealDelay(200)}
        >
          {items.map((item, index) => {
            const selected = index === active;
            return (
              <button
                key={item.author}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`${baseId}-tab-${index}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={onTabKeyDown}
                className="group relative flex flex-col gap-1 pt-5 text-left"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/15" />
                <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 overflow-hidden">
                  <span
                    key={selected ? `active-${active}` : `idle-${index}`}
                    className="hero-progress absolute inset-0 bg-brand-400"
                    data-state={index < active ? "done" : selected ? "active" : "idle"}
                    data-paused={paused}
                    style={{ "--slide-duration": SLIDE_DURATION }}
                    onAnimationEnd={selected ? advance : undefined}
                  />
                </span>
                <span className="font-mono text-[0.68rem] tracking-[0.14em] text-brand-300">
                  {twoDigits(index + 1)}
                </span>
                <span
                  className={cn(
                    "text-sm font-semibold transition-colors duration-300 sm:text-base",
                    selected ? "text-white" : "text-steel-400 group-hover:text-steel-200",
                  )}
                >
                  {item.shortName}
                </span>
                <span className="hidden text-sm text-steel-500 sm:block">{item.author}</span>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
