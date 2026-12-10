"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { FilmBackdrop } from "@/components/film/film-backdrop";
import { FilmMeta, FilmOpening, type FilmCopy } from "@/components/film/film-captions";
import { FilmScrubber } from "@/components/film/film-controls";
import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container } from "@/components/ui/primitives";
import type { IndustrySlug } from "@/content/types";
import { useFilm } from "@/hooks/use-film";
import { beatFill, beatTimeline, cameraRig, filmLength, watchFilm } from "@/lib/film";
import { twoDigits } from "@/lib/format";
import { clamp01, mix } from "@/lib/math";
import { REDUCED_MOTION, stagger } from "@/lib/motion";

import { ProcessArt } from "./industry-art";

export interface ChainIndustry {
  readonly slug: IndustrySlug;
  readonly name: string;
  readonly shortName: string;
  readonly material: string;
  readonly muted: string;
  readonly statement: string;
  readonly stages: readonly string[];
  readonly jobs: readonly string[];
  readonly href: string;
}

const INSET = 0.06;

interface Cell {
  readonly left: number;
  readonly right: number;
}

function stageCuts(cells: readonly Cell[], usable: number, travel: number): number[] {
  if (travel <= 0) return [0];
  if (cells.length === 0) {
    const views = Math.max(2, Math.ceil((travel + usable) / (usable * 0.8)));
    return Array.from({ length: views }, (_, view) => view / (views - 1));
  }
  const cuts: number[] = [];
  let first = cells[0];
  let last = cells[0];
  const frameGroup = () => cuts.push(clamp01((first.left + last.right - usable) / 2 / travel));
  for (const cell of cells.slice(1)) {
    if (cell.right - first.left > usable) {
      frameGroup();
      first = cell;
    }
    last = cell;
  }
  frameGroup();
  return cuts;
}

export function IndustriesFilm({
  film,
  industries,
}: {
  film: FilmCopy;
  industries: readonly ChainIndustry[];
}) {
  const timeline = useMemo(() => beatTimeline(industries.length), [industries.length]);
  const { sectionRef, stageRef, active, setActive, jumpTo, skip } = useFilm(timeline);
  const [seen, setSeen] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const lit = Math.max(0, active - 1);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const track = frame?.querySelector<HTMLElement>(".chain-track");
    if (!section || !stage || !frame || !track) return;
    const scrubber = stage.querySelector<HTMLElement>("[data-scrubber]");
    const links = Array.from(track.querySelectorAll<HTMLElement>(":scope > .chain-link"));
    const reduced = window.matchMedia(REDUCED_MOTION);
    let index = -2;
    let local = 0;
    let width = 0;
    let spans: { left: number; width: number }[] = [];
    let cuts: number[][] = [];

    const measure = () => {
      width = frame.clientWidth;
      spans = links.map((link) => ({ left: link.offsetLeft, width: link.offsetWidth }));
      const usable = width * (1 - 2 * INSET);
      cuts = links.map((link, position) => {
        const origin = link.getBoundingClientRect().left;
        const cells = Array.from(link.querySelectorAll<HTMLElement>(".chain-stage"), (cell) => {
          const box = cell.getBoundingClientRect();
          return { left: box.left - origin, right: box.right - origin };
        }).filter((cell) => cell.right > cell.left);
        return stageCuts(cells, usable, spans[position].width - usable);
      });
    };

    const framing = (link: number, t: number) => {
      const span = spans[link];
      const inset = width * INSET;
      if (span.width + 2 * inset <= width) return width / 2 - (span.left + span.width / 2);
      const start = inset - span.left;
      return start + (width - 2 * inset - span.width) * t;
    };

    const target = () => {
      if (index < 1) return framing(0, 0);
      const link = index - 1;
      if (reduced.matches) {
        const views = cuts[link];
        return framing(link, views[Math.min(views.length - 1, Math.floor(local * views.length))]);
      }
      return framing(link, clamp01((local - 0.12) / 0.76));
    };

    const rig = cameraRig({
      ready: () => spans.length > 0,
      target,
      blend: mix,
      same: (a, b) => Math.abs(a - b) < 0.05,
      shoot: (next) => {
        track.style.transform = `translate3d(${next.toFixed(1)}px, 0, 0)`;
      },
    });

    const reframe = () => {
      measure();
      rig.reset();
    };

    measure();
    const stop = watchFilm(section, stage, timeline, (shot) => {
      local = shot.local;
      scrubber?.style.setProperty("--fill", beatFill(shot, industries.length));
      if (shot.index !== index) {
        if (!reduced.matches) rig.fly();
        index = shot.index;
        setActive(shot.index);
        if (shot.index >= 0) setSeen(true);
      }
      rig.follow();
    });
    const observer = new ResizeObserver(reframe);
    observer.observe(frame);
    reduced.addEventListener("change", reframe);
    return () => {
      stop();
      rig.stop();
      observer.disconnect();
      reduced.removeEventListener("change", reframe);
    };
  }, [timeline, industries.length, sectionRef, stageRef, setActive]);

  return (
    <section
      ref={sectionRef}
      id="industries-film"
      aria-labelledby="industries-film-title"
      className="relative scroll-mt-0 bg-white text-ink-950 [--film-unit:58svh] lg:[--film-unit:42svh]"
      style={filmLength(timeline.weight)}
    >
      <div
        ref={stageRef}
        data-kind={active < 0 ? "pre" : active === 0 ? "opening" : "job"}
        className="film mill-film sticky top-0 flex h-svh flex-col overflow-hidden pt-20 pb-(--scrub-pb) [--scrub-pb:max(1rem,env(safe-area-inset-bottom))] lg:pt-24 lg:[--scrub-pb:1.5rem]"
      >
        <FilmBackdrop />

        <Container className="relative grid shrink-0 portrait:mt-auto">
          <FilmOpening
            titleId="industries-film-title"
            film={film}
            cue="Scroll to follow the cotton"
            cueClassName="max-sm:hidden [@media(max-height:30rem)]:hidden"
            active={active}
            onReturn={() => jumpTo(0, false)}
          />

          {industries.map((industry, index) => {
            const beat = index + 1;
            const current = beat === active;
            const name = industry.name.toLowerCase();
            return (
              <div
                key={industry.slug}
                data-state={current ? "active" : beat < active ? "after" : "before"}
                onFocus={() => {
                  if (!current) jumpTo(beat, false);
                }}
                className="film-beat col-start-1 row-start-1 lg:grid lg:grid-cols-12 lg:gap-12"
              >
                <div className="lg:col-span-7">
                  <FilmMeta label={industry.material}>
                    {twoDigits(beat)} / {twoDigits(industries.length)}
                  </FilmMeta>
                  <h3
                    className="film-in mt-2 font-display text-[clamp(1.85rem,min(4.4vw,6.6svh),3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance font-stretch-112% lg:mt-4"
                    style={stagger(1)}
                  >
                    {industry.name}
                  </h3>
                  <p
                    className="film-in mt-2 max-w-xl text-[0.95rem] leading-relaxed text-pretty sm:text-[1.05rem] lg:mt-4 lg:text-[1.2rem] lg:leading-snug"
                    style={stagger(2)}
                  >
                    <span className="text-steel-600">{industry.muted}</span>{" "}
                    <span className="text-ink-900">{industry.statement}</span>
                  </p>
                  <Link
                    href={industry.href}
                    prefetch={current}
                    className="film-in group mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 lg:hidden"
                    style={stagger(3)}
                  >
                    Explore {name}
                    <LinkArrow direction="forward" group="link" />
                  </Link>
                </div>

                <div className="film-in hidden lg:col-span-5 lg:mt-1 lg:block" style={stagger(3)}>
                  <p className="font-mono text-[0.6rem] tracking-[0.16em] text-steel-600 uppercase">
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
                        <span className="font-mono text-[0.6rem] text-brand-600 tabular-nums">
                          {twoDigits(position + 1)}
                        </span>
                        {job}
                      </li>
                    ))}
                  </ol>
                  <ButtonLink href={industry.href} prefetch={current} className="mt-6">
                    Explore {name}
                    <LinkArrow direction="out" />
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
                <ProcessArt industry={industry.slug} near={Math.abs(index - lit) <= 1} />
                <ol
                  aria-label={`${industry.name}: departments`}
                  className="chain-stages"
                  style={{ "--n": industry.stages.length }}
                >
                  {industry.stages.map((stage, position) => (
                    <li key={stage} style={stagger(position)} className="chain-stage">
                      <span aria-hidden className="chain-tick" />
                      <span className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-700">
                        {twoDigits(position + 1)}
                      </span>
                      <span className="chain-stage-name">{stage}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>

        <Container className="relative shrink-0 portrait:mt-auto">
          <FilmScrubber
            label="Industries in the film"
            beats={industries.map((industry) => ({
              key: industry.slug,
              label: industry.shortName,
              title: industry.name,
            }))}
            active={active}
            onJump={(index) => jumpTo(index, true)}
            onSkip={skip}
            labelsFrom="lg"
          />
        </Container>
      </div>
    </section>
  );
}
