"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";

import { FilmBackdrop } from "@/components/film/film-backdrop";
import { FilmMeta, FilmOpening, type FilmCopy } from "@/components/film/film-captions";
import { FilmScrubber } from "@/components/film/film-controls";
import { Container } from "@/components/ui/primitives";
import type { MillZone } from "@/content/industry-pages";
import type { IndustrySlug } from "@/content/types";
import { useFilm } from "@/hooks/use-film";
import { beatFill, beatTimeline, cameraRig, filmLength, watchFilm } from "@/lib/film";
import { twoDigits } from "@/lib/format";
import { clamp01 } from "@/lib/math";
import { REDUCED_MOTION, stagger } from "@/lib/motion";

import { MillArt } from "./industry-art";
import { tagOrder, type MillBox, type MillDrawing } from "./mill";

export interface FilmJob {
  readonly zone: MillZone;
  readonly label: string;
  readonly title: string;
  readonly body: string;
  readonly products: readonly {
    readonly slug: string;
    readonly name: string;
    readonly href: string;
  }[];
}

interface Camera {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

function frame(box: MillBox, view: MillBox, width: number, height: number): Camera {
  const z = Math.min(width / box.width, height / box.height);
  const centre = (start: number, size: number, visible: number, focus: number) =>
    visible >= size
      ? start + size / 2
      : Math.min(Math.max(focus, start + visible / 2), start + size - visible / 2);
  return {
    x: centre(view.x, view.width, width / z, box.x + box.width / 2),
    y: centre(view.y, view.height, height / z, box.y + box.height / 2),
    z,
  };
}

function blend(from: Camera, to: Camera, t: number): Camera {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    z: from.z * (to.z / from.z) ** t,
  };
}

function along(
  path: readonly MillBox[],
  progress: number,
  view: MillBox,
  width: number,
  height: number,
): Camera {
  const position = progress * (path.length - 1);
  const index = Math.min(Math.max(0, path.length - 2), Math.floor(position));
  const from = frame(path[index], view, width, height);
  return path.length < 2
    ? from
    : blend(from, frame(path[index + 1], view, width, height), position - index);
}

const same = (a: Camera, b: Camera) =>
  Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01 && Math.abs(a.z / b.z - 1) < 1e-5;

const LABEL_INSET = 6;

export function MillFilm({
  slug,
  film,
  jobs,
  drawing,
}: {
  slug: IndustrySlug;
  film: FilmCopy;
  jobs: readonly FilmJob[];
  drawing: MillDrawing;
}) {
  const timeline = useMemo(() => beatTimeline(jobs.length), [jobs.length]);
  const { sectionRef, stageRef, active, setActive, jumpTo, skip } = useFilm(timeline);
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
    const labels = Array.from(view.querySelectorAll<HTMLElement>(".mill-tag"));
    const leaders = Array.from(svg.querySelectorAll<SVGGElement>(".mill-leader"));
    const wide = window.matchMedia("(min-width: 64rem)");
    const reduced = window.matchMedia(REDUCED_MOTION);
    let index = -2;
    let local = 0;
    let width = 0;
    let height = 0;
    let labelWidths: number[] | null = null;

    const shoot = (next: Camera) => {
      const w = width / next.z;
      const h = height / next.z;
      const x = next.x - w / 2;
      const y = next.y - h / 2;
      svg.setAttribute(
        "viewBox",
        `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`,
      );
      view.style.setProperty("--vb-x", x.toFixed(2));
      view.style.setProperty("--vb-y", y.toFixed(2));
      view.style.setProperty("--cam-z", next.z.toFixed(4));
      if (!labelWidths) {
        labelWidths = labels.map(
          (label) => label.firstElementChild?.getBoundingClientRect().width ?? 0,
        );
      }
      const widths = labelWidths;
      labels.forEach((label, index) => {
        const tag = drawing.tags[index];
        const pinX = (tag.at[0] - x) * next.z;
        const pinY = (tag.at[1] - y) * next.z;
        const seen = pinX >= 0 && pinX <= width && pinY >= 0 && pinY <= height ? "1" : "0";
        label.style.setProperty("--seen", seen);
        leaders[index]?.style.setProperty("--seen", seen);
        const anchor = (tag.to[0] - x) * next.z;
        const left = tag.align === "end" ? anchor - widths[index] : anchor;
        const shift = Math.max(
          LABEL_INSET - left,
          Math.min(0, width - LABEL_INSET - left - widths[index]),
        );
        label.style.setProperty("--shift", `${shift.toFixed(1)}px`);
      });
    };

    const target = (): Camera => {
      const shot = index > 0 ? jobs[index - 1].zone : "opening";
      if (wide.matches)
        return frame(drawing.wide[shot] ?? drawing.view, drawing.view, width, height);
      const path = drawing.narrow[shot] ?? [drawing.view];
      if (reduced.matches) {
        return frame(
          path[Math.min(path.length - 1, Math.floor(local * path.length))],
          drawing.view,
          width,
          height,
        );
      }
      return along(path, clamp01((local - 0.12) / 0.76), drawing.view, width, height);
    };

    const rig = cameraRig({ ready: () => width > 0 && height > 0, target, blend, same, shoot });

    const reframe = () => {
      const rect = view.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      labelWidths = null;
      rig.reset();
    };

    const rect = view.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const stop = watchFilm(section, stage, timeline, (shot) => {
      local = shot.local;
      scrubber?.style.setProperty("--fill", beatFill(shot, jobs.length));
      if (shot.index !== index) {
        if (!reduced.matches) rig.fly();
        index = shot.index;
        setActive(shot.index);
      }
      rig.follow();
    });
    view.dataset.cam = "";
    let live = true;
    void document.fonts.ready.then(() => {
      if (live) reframe();
    });

    const observer = new ResizeObserver(([entry]) => {
      if (
        Math.abs(entry.contentRect.width - width) > 0.5 ||
        Math.abs(entry.contentRect.height - height) > 0.5
      )
        reframe();
    });
    observer.observe(view);
    wide.addEventListener("change", reframe);
    reduced.addEventListener("change", reframe);
    return () => {
      live = false;
      stop();
      rig.stop();
      observer.disconnect();
      wide.removeEventListener("change", reframe);
      reduced.removeEventListener("change", reframe);
    };
  }, [timeline, jobs, drawing, sectionRef, stageRef, setActive]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby={titleId}
      className="relative bg-white text-ink-950 [--film-unit:58svh] lg:[--film-unit:42svh]"
      style={filmLength(timeline.weight)}
    >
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
        <FilmBackdrop />

        <Container className="relative flex h-full flex-col pt-20 pb-(--scrub-pb) lg:pt-24">
          <div className="grid shrink-0">
            <FilmOpening
              titleId={titleId}
              film={film}
              cue="Scroll to follow the air"
              active={active}
              onReturn={() => jumpTo(0, false)}
            />

            {jobs.map((item, index) => {
              const beat = index + 1;
              return (
                <div
                  key={item.zone}
                  data-state={beat === active ? "active" : beat < active ? "after" : "before"}
                  onFocus={() => {
                    if (beat !== active) jumpTo(beat, false);
                  }}
                  className="film-beat col-start-1 row-start-1 lg:grid lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-7">
                    <FilmMeta label={item.label}>
                      Job {twoDigits(beat)} / {twoDigits(jobs.length)}
                    </FilmMeta>
                    <h3
                      className="film-in mt-2 font-display text-[clamp(1.55rem,min(3.2vw,5.4svh),3rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance font-stretch-110% lg:mt-4"
                      style={stagger(1)}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="film-in mt-2 max-w-xl text-[0.88rem] leading-relaxed text-pretty text-steel-700 sm:text-base lg:mt-4 lg:text-[1.05rem]"
                      style={stagger(2)}
                    >
                      {item.body}
                    </p>
                  </div>
                  <div className="film-in mt-3.5 lg:col-span-5 lg:mt-1" style={stagger(3)}>
                    <p className="hidden font-mono text-[0.6rem] tracking-[0.16em] text-steel-600 uppercase lg:block">
                      Products in this job
                    </p>
                    <ul
                      aria-label={`${item.title}: products`}
                      className="grid grid-cols-2 gap-x-4 gap-y-1 lg:mt-3 lg:gap-x-6 lg:gap-y-0 lg:border-t lg:border-ink-900/10"
                    >
                      {item.products.map((product, position) => (
                        <li key={product.slug} className="min-w-0 lg:border-b lg:border-ink-900/10">
                          <Link
                            href={product.href}
                            prefetch={beat === active}
                            className="group flex items-baseline gap-2 py-0.5 text-[0.78rem] leading-snug text-steel-800 transition-colors duration-300 hover:text-brand-700 lg:items-center lg:gap-3 lg:py-2 lg:text-[0.88rem]"
                          >
                            <span className="font-mono text-[0.55rem] text-brand-600 tabular-nums lg:text-[0.6rem]">
                              {twoDigits(position + 1)}
                            </span>
                            <span className="min-w-0 flex-1">{product.name}</span>
                            <ArrowUpRight
                              aria-hidden
                              className="hidden size-3.5 text-steel-400 transition-[color,rotate] duration-300 group-hover:rotate-45 group-hover:text-brand-600 lg:block"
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
            <MillArt industry={slug} drawing={drawing} />
            {drawing.tags.map((tag) => (
              <span
                key={tag.label}
                aria-hidden
                data-z={tag.zone}
                data-align={tag.align ?? "start"}
                className="mill-tag"
                style={{ "--tx": tag.to[0], "--ty": tag.to[1], ...tagOrder(drawing.tags, tag) }}
              >
                <span>{tag.label}</span>
              </span>
            ))}
          </div>

          <FilmScrubber
            label="Jobs in the mill"
            beats={jobs.map((item) => ({ key: item.zone, label: item.label, title: item.title }))}
            active={active}
            onJump={(index) => jumpTo(index, true)}
            onSkip={skip}
          />
        </Container>
      </div>
    </section>
  );
}
