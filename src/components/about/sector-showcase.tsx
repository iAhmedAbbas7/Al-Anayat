"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent } from "react";

import type { Sector } from "@/content/about";
import { cn } from "@/lib/cn";

import { AirSample } from "./air-sample";

const pad = (value: number) => String(value).padStart(2, "0");

/** The stage's corner marks, as on the product stages. */
const CORNERS = [
  "top-4 left-4 border-t border-l",
  "top-4 right-4 border-t border-r",
  "bottom-4 left-4 border-b border-l",
  "bottom-4 right-4 border-b border-r",
] as const;

/**
 * The industries, one at a time, each beside a sample of its air. From a laptop up, the list runs
 * itself: the sector in view opens and its sample fills the lens while a line along its top fills,
 * then the next takes over. A pointer or focus in the showcase holds it (so does scrolling away, or
 * reduced motion), and pointing at or focusing a sector shows it. On smaller screens every sector is
 * open, its sample beside its name. Each sector is a single link: to the textile industries, or a
 * quote request with the sector chosen.
 */
export function SectorShowcase({ sectors }: { sectors: readonly Sector[] }) {
  const [active, setActive] = useState(0);
  /** A pointer or focus is in the showcase. */
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.45,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const running = inView && !held;
  const current = sectors[active];

  const release = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false);
  };

  return (
    <div
      ref={root}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHeld(true);
      }}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={release}
      className="grid grid-cols-1 lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-16"
    >
      <ol className="lg:col-span-6">
        {sectors.map((sector, index) => {
          const on = index === active;
          return (
            <li
              key={sector.slug}
              data-active={on}
              className="group/sector relative border-t border-line last:border-b"
            >
              {/* The time this sector has left, filling along its top (where the list runs itself). */}
              {on ? (
                <span
                  key={active}
                  aria-hidden
                  data-running={running || undefined}
                  onAnimationEnd={() => setActive((index + 1) % sectors.length)}
                  className="sector-timer absolute inset-x-0 -top-px hidden h-0.5 origin-left bg-brand-500 lg:block"
                />
              ) : null}
              <Link
                href={sector.href}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                onFocus={() => setActive(index)}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 py-6 outline-offset-4 sm:items-start sm:gap-x-7 lg:block lg:py-7"
              >
                {/* On a phone the sample heads the sector and the text below runs the full width;
                    from a small tablet up it stands beside all of it. */}
                <AirSample
                  kind={sector.sample}
                  field={160}
                  className="size-16 ring-1 ring-line sm:row-span-3 sm:size-22 lg:hidden"
                />
                <span className="flex min-w-0 items-start gap-4">
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[0.68rem] tracking-[0.16em] text-brand-700">
                      {pad(index + 1)}
                    </span>
                    <span className="mt-2 block font-display text-[clamp(1.55rem,1.2rem+1.3vw,2.4rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-ink-950 [font-stretch:108%] transition-colors duration-500 lg:text-steel-500 lg:group-hover/sector:text-ink-900 lg:group-data-[active=true]/sector:text-ink-950">
                      {sector.name}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="mt-6 size-5 shrink-0 text-steel-400 transition-[rotate,color] duration-300 group-hover/sector:rotate-45 group-hover/sector:text-brand-600 lg:mt-7"
                  />
                </span>
                <span className="col-span-2 mt-4 block text-sm text-steel-600 sm:col-span-1 sm:col-start-2 sm:mt-2">
                  {sector.systems.join(" · ")}
                </span>
                {/* Open on smaller screens; from a laptop up, only the sector shown. */}
                <span className="col-span-2 grid transition-[grid-template-rows] duration-700 ease-out-expo sm:col-span-1 sm:col-start-2 lg:grid-rows-[0fr] lg:group-data-[active=true]/sector:grid-rows-[1fr]">
                  <span className="block overflow-hidden">
                    <span className="block pt-4 text-pretty text-steel-700 lg:max-w-lg">
                      {sector.body}
                    </span>
                    <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                      {sector.cta}
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform duration-300 group-hover/sector:translate-x-0.5"
                      />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      {/* The lens, from a laptop up: the sample of the sector shown. */}
      <div aria-hidden className="hidden lg:col-span-6 lg:block">
        <div className="relative mx-auto aspect-square w-full max-w-[34rem] rounded-[2rem] border border-line bg-white shadow-[0_40px_100px_-70px_rgb(13_101_145/0.55)]">
          <div className="absolute inset-0 rounded-[2rem] bg-grid-light mask-[radial-gradient(circle_at_50%_50%,black_30%,transparent_72%)]" />
          {CORNERS.map((corner) => (
            <span key={corner} className={cn("absolute size-3.5 border-brand-500/40", corner)} />
          ))}

          <div className="absolute inset-[13%]">
            {/* The mount's scale: fine marks all round, and a stronger one every thirty degrees. */}
            <svg viewBox="0 0 100 100" className="absolute -inset-[5%] size-[110%]" fill="none">
              <circle
                cx="50"
                cy="50"
                r="49"
                stroke="#a3aaac"
                strokeWidth="0.35"
                strokeDasharray="0.25 2.315"
              />
              <circle
                cx="50"
                cy="50"
                r="49"
                stroke="#535b61"
                strokeWidth="1.2"
                strokeDasharray="0.35 25.31"
              />
            </svg>
            <div className="absolute inset-0 rounded-full border border-line bg-white p-[3.5%] shadow-[0_30px_70px_-40px_rgb(5_10_18/0.35)]">
              <div className="relative size-full">
                {sectors.map((sector, index) => (
                  <AirSample
                    key={sector.slug}
                    kind={sector.sample}
                    crosshair
                    paused={index !== active}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-700 ease-out",
                      index === active ? "opacity-100" : "opacity-0",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="absolute inset-x-11 top-7 flex items-baseline justify-between gap-4 font-mono text-[0.62rem] tracking-[0.16em] text-steel-500 uppercase">
            <span>
              Air sample {pad(active + 1)} / {pad(sectors.length)}
            </span>
            <span key={current.slug} className="animate-rise-in motion-reduce:animate-none">
              {current.name}
            </span>
          </div>
          <div className="absolute inset-x-11 bottom-7 flex items-baseline justify-between gap-4">
            <span className="font-mono text-[0.62rem] tracking-[0.16em] text-steel-500 uppercase">
              In the air
            </span>
            <span
              key={current.slug}
              className="animate-rise-in text-right text-[0.95rem] font-semibold text-ink-950 motion-reduce:animate-none"
            >
              {current.inAir}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
