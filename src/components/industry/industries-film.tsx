"use client";

import { ArrowRight, ArrowUpRight, ChevronsDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

export interface ChainIndustry {
  readonly slug: string;
  readonly name: string;
  /** For the progress bar. */
  readonly shortName: string;
  /** What the industry turns into what, such as "Fibre to yarn". */
  readonly material: string;
  /** Its statement, read as one sentence: `muted` set back, then `statement`. */
  readonly muted: string;
  readonly statement: string;
  /** Its departments, in order: one per equal share of its drawing's length. */
  readonly stages: readonly string[];
  /** The jobs its page's film walks through. */
  readonly jobs: readonly string[];
  readonly href: string;
}

interface Timeline {
  /** Start and end of each beat, as a fraction of the film. */
  readonly starts: readonly number[];
  readonly ends: readonly number[];
  /** Total scroll length, in film units. */
  readonly weight: number;
}

/** Relative scroll length of the opening and of each industry. */
const OPENING_WEIGHT = 0.8;
const BEAT_WEIGHT = 1;
/** The opening starts once the section's top passes this fraction of the viewport. */
const PRE_ROLL = 0.35;
/** Length of the chain's move from one drawing to the next, in ms. */
const FLIGHT_MS = 1200;
/** A drawing wider than the frame is panned with this much of the frame's width left at each end. */
const INSET = 0.06;

const pad = (value: number) => String(value).padStart(2, "0");
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const order = (index: number) => ({ ["--i" as string]: index }) as CSSProperties;
const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function buildTimeline(beats: number): Timeline {
  const weights = [OPENING_WEIGHT, ...Array.from({ length: beats }, () => BEAT_WEIGHT)];
  const weight = weights.reduce((sum, value) => sum + value, 0);
  const starts: number[] = [];
  const ends: number[] = [];
  let cursor = 0;
  for (const value of weights) {
    starts.push(cursor / weight);
    cursor += value;
    ends.push(cursor / weight);
  }
  return { starts, ends, weight };
}

/**
 * The industries as one film. The stage pins for the length of the section; under the captions,
 * each industry's process drawing lies end to end with the next, in the order the cotton travels.
 * The opening draws the first one on; then each industry takes a beat: the chain slides to its
 * drawing, which lights up and names its departments while the caption gives its statement, its
 * jobs and the way to its page. Where a drawing is wider than the frame (portrait screens), the
 * chain pans along it as the beat plays. Beats swap at scroll thresholds; the progress bar and the
 * pan are scrubbed.
 */
export function IndustriesFilm({
  film,
  industries,
  drawings,
}: {
  film: { eyebrow: string; title: string; highlight: string; intro: string };
  industries: readonly ChainIndustry[];
  /** Each industry's process drawing (an SVG, 1600 × 340 drawing units), in the same order. */
  drawings: readonly ReactNode[];
}) {
  const timeline = useMemo(() => buildTimeline(industries.length), [industries.length]);
  // The server renders the opening, so the stage is never blank if someone scrolls in before hydration.
  const [active, setActive] = useState(0);
  // The drawings draw on once, as the film first comes up.
  const [seen, setSeen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  // The drawing in the middle of the frame: the first one until the industries begin.
  const lit = Math.max(0, active - 1);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const track = frame?.querySelector<HTMLElement>(".chain-track");
    if (!section || !stage || !frame || !track) return;
    const scrubber = stage.querySelector<HTMLElement>("[data-scrubber]");
    const links = Array.from(track.querySelectorAll<HTMLElement>(":scope > .chain-link"));
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let request = 0;
    let tick = 0;
    let index = -2;
    let local = 0;
    let pinned = false;
    let width = 0;
    let spans: { left: number; width: number }[] = [];
    /** Where the chain is (its offset in px), and the move under way to a new beat. */
    let camera: number | null = null;
    let flight: { from: number; start: number } | null = null;

    const measure = () => {
      width = frame.clientWidth;
      spans = links.map((link) => ({ left: link.offsetLeft, width: link.offsetWidth }));
    };

    /** Where the chain sits to frame drawing `link`, `t` (0–1) of the way along it if it needs a pan. */
    const framing = (link: number, t: number) => {
      const span = spans[link];
      const inset = width * INSET;
      if (span.width + 2 * inset <= width) return width / 2 - (span.left + span.width / 2);
      const start = inset - span.left;
      return start + (width - 2 * inset - span.width) * t;
    };

    /** Where the chain belongs for the playing beat, this far into it. */
    const target = () => {
      if (index < 1) return framing(0, 0);
      const link = index - 1;
      if (reduced.matches) {
        // Without motion it cuts from view to view instead of panning, through as many views as
        // it takes to show the whole drawing. They overlap by a fifth, so what one cuts off at its
        // edge the next shows whole.
        const views = Math.max(2, Math.ceil(spans[link].width / (width * (1 - 2 * INSET) * 0.8)));
        return framing(link, Math.min(views - 1, Math.floor(local * views)) / (views - 1));
      }
      // It holds still briefly at each end of the beat, so the first and last views can be read.
      return framing(link, clamp01((local - 0.12) / 0.76));
    };

    const roll = (now: number) => {
      tick = 0;
      if (!spans.length) return;
      let next = target();
      if (flight) {
        const t = Math.min(1, (now - flight.start) / FLIGHT_MS);
        next = flight.from + (next - flight.from) * easeInOut(t);
        if (t < 1) tick = requestAnimationFrame(roll);
        else flight = null;
      }
      if (camera !== null && Math.abs(camera - next) < 0.05) return;
      camera = next;
      track.style.transform = `translate3d(${next.toFixed(1)}px, 0, 0)`;
    };

    const update = () => {
      request = 0;
      const rect = section.getBoundingClientRect();
      const stageHeight = stage.offsetHeight;
      const span = section.offsetHeight - stageHeight;
      const progress = span > 0 ? clamp01(-rect.top / span) : 0;

      let next = timeline.ends.findIndex((end) => progress < end);
      if (next < 0) next = timeline.ends.length - 1;
      if (rect.top > window.innerHeight * PRE_ROLL) next = -1;
      local = next < 0 ? 0 : clamp01((progress - timeline.starts[next]) / (timeline.ends[next] - timeline.starts[next]));
      // The bar fills industry by industry; the opening leaves it empty.
      scrubber?.style.setProperty("--fill", (next > 0 ? (next - 1 + local) / industries.length : 0).toFixed(4));

      if (next !== index) {
        // A new beat: the chain moves there from wherever it is, even mid-move.
        if (camera !== null && !reduced.matches) flight = { from: camera, start: performance.now() };
        index = next;
        setActive(next);
        if (next >= 0) setSeen(true);
      }
      if (!tick) roll(performance.now());

      // While the stage is pinned, other fixed chrome (the phone action bar) steps aside.
      const nextPinned = rect.top <= 0.5 && rect.bottom >= stageHeight - 0.5;
      if (nextPinned !== pinned) {
        pinned = nextPinned;
        if (pinned) root.dataset.film = "";
        else delete root.dataset.film;
      }
    };

    const schedule = () => {
      if (!request) request = requestAnimationFrame(update);
    };
    /** A new frame size (or motion setting) puts the chain in place at once. */
    const reframe = () => {
      measure();
      cancelAnimationFrame(tick);
      tick = 0;
      flight = null;
      camera = null;
      roll(performance.now());
    };

    measure();
    update();
    const observer = new ResizeObserver(reframe);
    observer.observe(frame);
    reduced.addEventListener("change", reframe);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(request);
      cancelAnimationFrame(tick);
      observer.disconnect();
      reduced.removeEventListener("change", reframe);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete root.dataset.film;
    };
  }, [timeline, industries.length]);

  /** Scrolls the page to the start of a beat. */
  const jumpTo = (index: number, smooth: boolean) => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = section.offsetHeight - stage.offsetHeight;
    window.scrollTo({
      top: Math.round(top + timeline.starts[index] * span + 2),
      behavior: smooth && motionOk() ? "smooth" : "instant",
    });
  };

  /**
   * Scrolls past the film to whatever follows it. Focus stays on the Skip button, the film's last
   * focusable element, so the next Tab continues into the next section.
   */
  const skip = () => {
    const section = sectionRef.current;
    if (!section) return;
    window.scrollTo({
      top: Math.round(section.getBoundingClientRect().bottom + window.scrollY),
      behavior: motionOk() ? "smooth" : "instant",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="industries-film"
      aria-labelledby="industries-film-title"
      className="relative scroll-mt-0 bg-white text-ink-950 [--film-unit:58svh] lg:[--film-unit:42svh]"
      style={{ height: `calc(100svh + ${timeline.weight} * var(--film-unit))` }}
    >
      <div
        ref={stageRef}
        data-kind={active < 0 ? "pre" : active === 0 ? "opening" : "job"}
        className="film mill-film sticky top-0 flex h-svh flex-col overflow-hidden pt-20 pb-(--scrub-pb) [--scrub-pb:max(1rem,env(safe-area-inset-bottom))] lg:pt-24 lg:[--scrub-pb:1.5rem]"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="bg-grid-light absolute inset-0 mask-[radial-gradient(ellipse_80%_70%_at_50%_60%,black,transparent)]" />
          <div className="absolute -bottom-1/3 left-1/2 h-[70%] w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(24_152_208/0.07),transparent)]" />
        </div>

        {/*
          Every caption shares one cell, so the drawings below never move when they swap. In portrait
          the frame takes only the height its drawing needs; what is left splits above this and
          above the progress bar, so the caption and its drawing stay together.
        */}
        <Container className="relative grid shrink-0 portrait:mt-auto">
          <div
            data-state={active <= 0 ? "active" : "after"}
            onFocus={() => {
              if (active > 0) jumpTo(0, false);
            }}
            className="film-beat col-start-1 row-start-1 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12"
          >
            <div className="lg:col-span-7">
              <div className="film-in" style={order(0)}>
                <Eyebrow>{film.eyebrow}</Eyebrow>
              </div>
              <h2
                id="industries-film-title"
                className="film-in mt-3 font-display text-[clamp(1.85rem,min(4.4vw,6.6svh),3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance font-stretch-112% lg:mt-5"
                style={order(1)}
              >
                {film.title}{" "}
                <span className="bg-linear-to-r from-brand-500 via-brand-600 to-brand-700 bg-clip-text text-transparent">
                  {film.highlight}
                </span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p
                className="film-in mt-3 max-w-xl text-[0.9rem] leading-relaxed text-pretty text-steel-700 sm:text-base lg:mt-0 lg:text-[1.05rem]"
                style={order(2)}
              >
                {film.intro}
              </p>
              <p
                className="film-in mt-4 inline-flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase max-sm:hidden lg:mt-5 [@media(max-height:30rem)]:hidden"
                style={order(3)}
              >
                <span aria-hidden className="film-cue relative h-7 w-4.5 rounded-full border border-ink-900/25" />
                Scroll to follow the cotton
              </p>
            </div>
          </div>

          {industries.map((industry, index) => {
            const beat = index + 1;
            const current = beat === active;
            const name = industry.name.toLowerCase();
            return (
              <div
                key={industry.slug}
                data-state={current ? "active" : beat < active ? "after" : "before"}
                // Keyboard users tabbing into a later industry bring the film to it.
                onFocus={() => {
                  if (!current) jumpTo(beat, false);
                }}
                className="film-beat col-start-1 row-start-1 lg:grid lg:grid-cols-12 lg:gap-12"
              >
                <div className="lg:col-span-7">
                  <p
                    className="film-in flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] uppercase sm:text-[0.64rem]"
                    style={order(0)}
                  >
                    <span className="text-brand-700">
                      {pad(beat)} / {pad(industries.length)}
                    </span>
                    <span aria-hidden className="h-px w-5 bg-ink-900/15" />
                    <span className="text-steel-500">{industry.material}</span>
                  </p>
                  <h3
                    className="film-in mt-2 font-display text-[clamp(1.85rem,min(4.4vw,6.6svh),3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance font-stretch-112% lg:mt-4"
                    style={order(1)}
                  >
                    {industry.name}
                  </h3>
                  <p
                    className="film-in mt-2 max-w-xl text-[0.95rem] leading-relaxed text-pretty sm:text-[1.05rem] lg:mt-4 lg:text-[1.2rem] lg:leading-snug"
                    style={order(2)}
                  >
                    <span className="text-steel-500">{industry.muted}</span>{" "}
                    <span className="text-ink-900">{industry.statement}</span>
                  </p>
                  <Link
                    href={industry.href}
                    prefetch={current}
                    className="film-in group mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 lg:hidden"
                    style={order(3)}
                  >
                    Explore {name}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>

                <div className="film-in hidden lg:col-span-5 lg:mt-1 lg:block" style={order(3)}>
                  <p className="font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase">
                    Jobs in this industry
                  </p>
                  <ol
                    aria-label={`${industry.name}: jobs`}
                    className="mt-3 grid grid-cols-2 gap-x-6 border-t border-ink-900/10"
                  >
                    {industry.jobs.map((job, position) => (
                      <li
                        key={job}
                        className="flex items-center gap-3 border-b border-ink-900/10 py-2 text-[0.88rem] text-steel-800"
                      >
                        <span className="font-mono text-[0.6rem] text-brand-600 tabular-nums">{pad(position + 1)}</span>
                        {job}
                      </li>
                    ))}
                  </ol>
                  {/* Every industry is in the page at once, so only the one on screen prefetches. */}
                  <ButtonLink href={industry.href} prefetch={current} className="mt-6">
                    Explore {name}
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                    />
                  </ButtonLink>
                </div>
              </div>
            );
          })}
        </Container>

        <div
          ref={frameRef}
          className="chain-frame relative mx-5 mt-4 min-h-0 flex-1 sm:mx-8 md:mx-0 lg:mt-6 portrait:mb-6 portrait:flex-initial"
        >
          <div className="chain-track thread" data-seen={seen || undefined}>
            {industries.map((industry, index) => (
              <div
                key={industry.slug}
                data-lit={index === lit || undefined}
                data-active={index === active - 1 || undefined}
                className="chain-link"
              >
                {drawings[index]}
                <ol
                  aria-label={`${industry.name}: departments`}
                  className="chain-stages"
                  style={{ ["--n" as string]: industry.stages.length }}
                >
                  {industry.stages.map((stage, position) => (
                    <li key={stage} style={order(position)} className="chain-stage">
                      <span aria-hidden className="chain-tick" />
                      <span className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-700">{pad(position + 1)}</span>
                      <span className="chain-stage-name">{stage}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>

        <Container className="relative shrink-0 portrait:mt-auto">
          <Scrubber industries={industries} active={active} onJump={(index) => jumpTo(index, true)} onSkip={skip} />
        </Container>
      </div>
    </section>
  );
}

/** Progress through the industries: one segment each, filled as the film plays. Every one is a jump target. */
function Scrubber({
  industries,
  active,
  onJump,
  onSkip,
}: {
  industries: readonly ChainIndustry[];
  active: number;
  onJump: (index: number) => void;
  onSkip: () => void;
}) {
  return (
    <nav
      aria-label="Industries in the film"
      data-scrubber
      className="film-scrubber mt-3 flex items-end gap-4 sm:mt-4 sm:gap-8"
      style={{ ["--count" as string]: industries.length }}
    >
      <ol
        className="grid min-w-0 flex-1 gap-1.5 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${industries.length}, minmax(0, 1fr))` }}
      >
        {industries.map((industry, index) => {
          const beat = index + 1;
          const current = beat === active;
          return (
            <li key={industry.slug}>
              <button
                type="button"
                onClick={() => onJump(beat)}
                aria-label={`${pad(beat)}: ${industry.name}`}
                aria-current={current ? "step" : undefined}
                className="group block w-full py-1.5 text-left"
              >
                <span
                  className={cn(
                    "block truncate font-mono text-[0.56rem] tracking-[0.14em] uppercase transition-colors duration-500 sm:text-[0.6rem]",
                    current ? "text-brand-700" : "text-steel-500 group-hover:text-ink-900",
                  )}
                >
                  {pad(beat)}
                  <span className="max-sm:hidden"> {industry.shortName}</span>
                </span>
                <span className="relative mt-2 block h-0.5 overflow-hidden rounded-full bg-ink-900/10">
                  <span className="mill-seg absolute inset-0 rounded-full bg-brand-500" style={{ ["--n" as string]: index }} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={onSkip}
        aria-label="Skip the tour"
        className="mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink-900/12 bg-white px-3 py-1.5 font-mono text-[0.56rem] tracking-[0.14em] text-steel-600 uppercase transition-colors duration-300 hover:border-ink-900/30 hover:text-ink-950 sm:text-[0.6rem]"
      >
        Skip<span className="max-sm:hidden"> the tour</span>
        <ChevronsDown aria-hidden className="size-3" />
      </button>
    </nav>
  );
}
