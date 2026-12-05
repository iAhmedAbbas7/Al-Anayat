"use client";

import { ArrowUpRight, ChevronsDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Container, Eyebrow } from "@/components/ui/primitives";
import type { MillZone } from "@/content/industry-pages";
import { cn } from "@/lib/cn";

import { tagOrder, type MillBox, type MillDrawing } from "./mill";

export interface FilmJob {
  readonly zone: MillZone;
  readonly label: string;
  readonly title: string;
  readonly body: string;
  readonly products: readonly { readonly slug: string; readonly name: string; readonly href: string }[];
}

interface Timeline {
  /** Where each beat starts, in film units from the top of the section. */
  readonly offsets: readonly number[];
  /** Start and end of each beat, as a fraction of the film. */
  readonly starts: readonly number[];
  readonly ends: readonly number[];
  /** Total scroll length, in film units. */
  readonly weight: number;
}

/** A camera position: the drawing point at the centre of the frame, and drawing units per pixel. */
interface Camera {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Relative scroll length of the opening and of each job. */
const OPENING_WEIGHT = 0.8;
const JOB_WEIGHT = 1;
/** The opening starts once the section's top passes this fraction of the viewport. */
const PRE_ROLL = 0.35;
/** Length of a camera move between two framings, in ms. */
const FLIGHT_MS = 1200;

const pad = (value: number) => String(value).padStart(2, "0");
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const order = (index: number) => ({ ["--i" as string]: index }) as CSSProperties;
const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function buildTimeline(jobs: number): Timeline {
  const weights = [OPENING_WEIGHT, ...Array.from({ length: jobs }, () => JOB_WEIGHT)];
  const weight = weights.reduce((sum, value) => sum + value, 0);
  const offsets: number[] = [];
  let cursor = 0;
  for (const value of weights) {
    offsets.push(cursor);
    cursor += value;
  }
  return {
    offsets,
    starts: offsets.map((offset) => offset / weight),
    ends: offsets.map((offset, index) => (offset + weights[index]) / weight),
    weight,
  };
}

/** Frames `box` in a `width` × `height` frame without showing past the drawing's edges. */
function frame(box: MillBox, view: MillBox, width: number, height: number): Camera {
  const z = Math.min(width / box.width, height / box.height);
  const centre = (start: number, size: number, visible: number, focus: number) =>
    visible >= size ? start + size / 2 : Math.min(Math.max(focus, start + visible / 2), start + size - visible / 2);
  return {
    x: centre(view.x, view.width, width / z, box.x + box.width / 2),
    y: centre(view.y, view.height, height / z, box.y + box.height / 2),
    z,
  };
}

/** Between two cameras. Zoom changes geometrically, so a long zoom feels as even as a short one. */
function blend(from: Camera, to: Camera, t: number): Camera {
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, z: from.z * (to.z / from.z) ** t };
}

/** The camera `progress` (0–1) of the way along a path of framings. */
function along(path: readonly MillBox[], progress: number, view: MillBox, width: number, height: number): Camera {
  const position = progress * (path.length - 1);
  const index = Math.min(Math.max(0, path.length - 2), Math.floor(position));
  const from = frame(path[index], view, width, height);
  return path.length < 2 ? from : blend(from, frame(path[index + 1], view, width, height), position - index);
}

const same = (a: Camera, b: Camera) =>
  Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01 && Math.abs(a.z / b.z - 1) < 1e-5;

/** Labels keep at least this far (px) inside the frame. */
const LABEL_INSET = 6;

/**
 * A walk through the mill as a film. The section drawing pins for the length of the section; an
 * opening shows the whole mill running, then each job takes a beat: the camera flies to its part
 * of the mill, its equipment lights up and its air starts to move, and the caption names the
 * products that do the job. On phones the camera then follows the job's air as the beat plays.
 * Beats swap at scroll thresholds; the progress bar and the phone camera are scrubbed.
 */
export function MillFilm({
  slug,
  film,
  jobs,
  drawing,
  children,
}: {
  slug: string;
  film: { eyebrow: string; title: string; highlight: string; intro: string };
  jobs: readonly FilmJob[];
  drawing: MillDrawing;
  /** The drawing itself: an SVG whose zones (`data-z`) match the jobs. */
  children: ReactNode;
}) {
  const timeline = useMemo(() => buildTimeline(jobs.length), [jobs.length]);
  // The server renders the opening, so the stage is never blank if someone scrolls in before hydration.
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const job = active > 0 ? jobs[active - 1] : undefined;
  const titleId = `${slug}-film-title`;

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const view = frameRef.current;
    const svg = view?.querySelector("svg");
    if (!section || !stage || !view || !svg) return;
    const scrubber = stage.querySelector<HTMLElement>("[data-scrubber]");
    // Labels and their leaders, both in the order of `drawing.tags`, which they are rendered from.
    const labels = Array.from(view.querySelectorAll<HTMLElement>(".mill-tag"));
    const leaders = Array.from(svg.querySelectorAll<SVGGElement>(".mill-leader"));
    const root = document.documentElement;
    const wide = window.matchMedia("(min-width: 64rem)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let request = 0;
    let tick = 0;
    let index = -2;
    let local = 0;
    let pinned = false;
    let width = 0;
    let height = 0;
    let camera: Camera | null = null;
    let flight: { from: Camera; start: number } | null = null;
    let labelWidths: number[] | null = null;

    /** Points the drawing at `next`; the labels follow through the variables set on the frame. */
    const shoot = (next: Camera) => {
      const w = width / next.z;
      const h = height / next.z;
      const x = next.x - w / 2;
      const y = next.y - h / 2;
      svg.setAttribute("viewBox", `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
      view.style.setProperty("--vb-x", x.toFixed(2));
      view.style.setProperty("--vb-y", y.toFixed(2));
      view.style.setProperty("--cam-z", next.z.toFixed(4));
      const widths = (labelWidths ??= labels.map(
        (label) => label.firstElementChild?.getBoundingClientRect().width ?? 0,
      ));
      labels.forEach((label, index) => {
        const tag = drawing.tags[index];
        // A label steps out while its equipment is out of shot (as the phone camera pans)...
        const pinX = (tag.at[0] - x) * next.z;
        const pinY = (tag.at[1] - y) * next.z;
        const seen = pinX >= 0 && pinX <= width && pinY >= 0 && pinY <= height ? "1" : "0";
        label.style.setProperty("--seen", seen);
        leaders[index]?.style.setProperty("--seen", seen);
        // ...and one that would run past the frame's edge slides back inside it.
        const anchor = (tag.to[0] - x) * next.z;
        const left = tag.align === "end" ? anchor - widths[index] : anchor;
        const shift = Math.max(LABEL_INSET - left, Math.min(0, width - LABEL_INSET - left - widths[index]));
        label.style.setProperty("--shift", `${shift.toFixed(1)}px`);
      });
    };

    /** Where the camera belongs for the playing beat, this far into it. */
    const target = (): Camera => {
      const shot = index > 0 ? jobs[index - 1].zone : "opening";
      if (wide.matches) return frame(drawing.wide[shot] ?? drawing.view, drawing.view, width, height);
      const path = drawing.narrow[shot] ?? [drawing.view];
      // Without motion the camera cuts from framing to framing instead of panning.
      if (reduced.matches) {
        return frame(path[Math.min(path.length - 1, Math.floor(local * path.length))], drawing.view, width, height);
      }
      // It holds still briefly at each end of the beat, so the first and last views can be read.
      return along(path, clamp01((local - 0.12) / 0.76), drawing.view, width, height);
    };

    const roll = (now: number) => {
      tick = 0;
      if (!width || !height) return;
      let next = target();
      if (flight) {
        const t = Math.min(1, (now - flight.start) / FLIGHT_MS);
        next = blend(flight.from, next, easeInOut(t));
        if (t < 1) tick = requestAnimationFrame(roll);
        else flight = null;
      }
      if (camera && same(camera, next)) return;
      camera = next;
      shoot(next);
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
      // The bar fills job by job; the opening leaves it empty.
      scrubber?.style.setProperty("--fill", (next > 0 ? (next - 1 + local) / jobs.length : 0).toFixed(4));

      if (next !== index) {
        // A new beat: the camera flies there from wherever it is, even mid-flight.
        if (camera && !reduced.matches) flight = { from: camera, start: performance.now() };
        index = next;
        setActive(next);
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

    /** Re-frames at once for a new frame size or setting (or once the label font has loaded). */
    const reframe = () => {
      const rect = view.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      labelWidths = null;
      cancelAnimationFrame(tick);
      tick = 0;
      flight = null;
      camera = null;
      roll(performance.now());
    };

    const schedule = () => {
      if (!request) request = requestAnimationFrame(update);
    };
    const rect = view.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    update();
    view.dataset.cam = "";
    let live = true;
    void document.fonts.ready.then(() => {
      if (live) reframe();
    });

    const observer = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.width - width) > 0.5 || Math.abs(entry.contentRect.height - height) > 0.5) reframe();
    });
    observer.observe(view);
    wide.addEventListener("change", reframe);
    reduced.addEventListener("change", reframe);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      live = false;
      cancelAnimationFrame(request);
      cancelAnimationFrame(tick);
      observer.disconnect();
      wide.removeEventListener("change", reframe);
      reduced.removeEventListener("change", reframe);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete root.dataset.film;
    };
  }, [timeline, jobs, drawing]);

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
      aria-labelledby={titleId}
      className="relative bg-white text-ink-950 [--film-unit:58svh] lg:[--film-unit:42svh]"
      style={{ height: `calc(100svh + ${timeline.weight} * var(--film-unit))` }}
    >
      {/* Jump targets (from the hero line-up): each sits where its job's beat begins. */}
      {jobs.map((item, index) => (
        <span
          key={item.zone}
          id={`${slug}-${item.zone}`}
          aria-hidden
          className="pointer-events-none absolute left-0 size-px scroll-mt-0"
          style={{ top: `calc(${timeline.offsets[index + 1]} * var(--film-unit) + 2px)` }}
        />
      ))}

      <div
        ref={stageRef}
        data-kind={active < 0 ? "pre" : active === 0 ? "opening" : "job"}
        className="film mill-film sticky top-0 h-svh overflow-hidden [--scrub-pb:max(1rem,env(safe-area-inset-bottom))] lg:[--scrub-pb:1.5rem]"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="bg-grid-light absolute inset-0 mask-[radial-gradient(ellipse_80%_70%_at_50%_60%,black,transparent)]" />
          <div className="absolute -bottom-1/3 left-1/2 h-[70%] w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(24_152_208/0.07),transparent)]" />
        </div>

        <Container className="relative flex h-full flex-col pt-20 pb-(--scrub-pb) lg:pt-24">
          {/* Every caption shares one cell, so the drawing below never moves when they swap. */}
          <div className="grid shrink-0">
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
                  id={titleId}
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
                  className="film-in mt-4 inline-flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase lg:mt-5"
                  style={order(3)}
                >
                  <span aria-hidden className="film-cue relative h-7 w-4.5 rounded-full border border-ink-900/25" />
                  Scroll to follow the air
                </p>
              </div>
            </div>

            {jobs.map((item, index) => {
              const beat = index + 1;
              return (
                <div
                  key={item.zone}
                  data-state={beat === active ? "active" : beat < active ? "after" : "before"}
                  // Keyboard users tabbing into a later job bring the film to it.
                  onFocus={() => {
                    if (beat !== active) jumpTo(beat, false);
                  }}
                  className="film-beat col-start-1 row-start-1 lg:grid lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-7">
                    <p
                      className="film-in flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] uppercase sm:text-[0.64rem]"
                      style={order(0)}
                    >
                      <span className="text-brand-700">
                        Job {pad(beat)} / {pad(jobs.length)}
                      </span>
                      <span aria-hidden className="h-px w-5 bg-ink-900/15" />
                      <span className="text-steel-500">{item.label}</span>
                    </p>
                    <h3
                      className="film-in mt-2 font-display text-[clamp(1.55rem,min(3.2vw,5.4svh),3rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance font-stretch-110% lg:mt-4"
                      style={order(1)}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="film-in mt-2 max-w-xl text-[0.88rem] leading-relaxed text-pretty text-steel-700 sm:text-base lg:mt-4 lg:text-[1.05rem]"
                      style={order(2)}
                    >
                      {item.body}
                    </p>
                  </div>
                  <div className="film-in mt-3.5 lg:col-span-5 lg:mt-1" style={order(3)}>
                    <p className="hidden font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase lg:block">
                      Products in this job
                    </p>
                    <ul
                      aria-label={`${item.title}: products`}
                      className="grid grid-cols-2 gap-x-4 gap-y-1 lg:mt-3 lg:gap-x-6 lg:gap-y-0 lg:border-t lg:border-ink-900/10"
                    >
                      {item.products.map((product, position) => (
                        <li key={product.slug} className="min-w-0 lg:border-b lg:border-ink-900/10">
                          {/* Every job is in the page at once, so only the one on screen prefetches. */}
                          <Link
                            href={product.href}
                            prefetch={beat === active}
                            className="group flex items-baseline gap-2 py-0.5 text-[0.78rem] leading-snug text-steel-800 transition-colors duration-300 hover:text-brand-700 lg:items-center lg:gap-3 lg:py-2 lg:text-[0.88rem]"
                          >
                            <span className="font-mono text-[0.55rem] text-brand-600 tabular-nums lg:text-[0.6rem]">
                              {pad(position + 1)}
                            </span>
                            <span className="min-w-0 flex-1">{product.name}</span>
                            <ArrowUpRight
                              aria-hidden
                              className="hidden size-3.5 shrink-0 text-steel-400 transition-[color,rotate] duration-300 group-hover:rotate-45 group-hover:text-brand-600 lg:block"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            ref={frameRef}
            data-zone={job?.zone ?? "all"}
            className="mill relative mt-3 min-h-0 flex-1 overflow-hidden sm:mt-5"
          >
            {children}
            {drawing.tags.map((tag) => (
              <span
                key={tag.label}
                aria-hidden
                data-z={tag.zone}
                data-align={tag.align ?? "start"}
                className="mill-tag"
                style={{ ["--tx" as string]: tag.to[0], ["--ty" as string]: tag.to[1], ...tagOrder(drawing.tags, tag) }}
              >
                <span>{tag.label}</span>
              </span>
            ))}
          </div>

          <Scrubber jobs={jobs} active={active} onJump={(index) => jumpTo(index, true)} onSkip={skip} />
        </Container>
      </div>
    </section>
  );
}

/** Progress through the jobs: one segment each, filled as the film plays. Every job is a jump target. */
function Scrubber({
  jobs,
  active,
  onJump,
  onSkip,
}: {
  jobs: readonly FilmJob[];
  active: number;
  onJump: (index: number) => void;
  onSkip: () => void;
}) {
  return (
    <nav
      aria-label="Jobs in the mill"
      data-scrubber
      className="film-scrubber mt-3 flex items-end gap-4 sm:mt-4 sm:gap-8"
      style={{ ["--count" as string]: jobs.length }}
    >
      <ol
        className="grid min-w-0 flex-1 gap-1.5 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${jobs.length}, minmax(0, 1fr))` }}
      >
        {jobs.map((job, index) => {
          const beat = index + 1;
          const current = beat === active;
          return (
            <li key={job.zone}>
              <button
                type="button"
                onClick={() => onJump(beat)}
                aria-label={`Job ${beat}: ${job.title}`}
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
                  <span className="max-sm:hidden"> {job.label}</span>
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
