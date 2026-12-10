import type { CSSProperties } from "react";

import { clamp01, easeInOutCubic } from "./math";
import { prefersReducedMotion } from "./motion";
import { watchScroll } from "./scroll";

export interface FilmTimeline {
  readonly offsets: readonly number[];
  readonly starts: readonly number[];
  readonly ends: readonly number[];
  readonly weight: number;
}

interface FilmFrame {
  readonly index: number;
  readonly local: number;
  readonly progress: number;
}

const CAMERA_FLIGHT_MS = 1200;

const OPENING_WEIGHT = 0.8;
const BEAT_WEIGHT = 1;
const PRE_ROLL = 0.35;

export function buildTimeline(weights: readonly number[]): FilmTimeline {
  const offsets: number[] = [];
  const starts: number[] = [];
  const ends: number[] = [];
  let cursor = 0;
  for (const value of weights) {
    offsets.push(cursor);
    cursor += value;
  }
  const weight = cursor;
  weights.forEach((value, index) => {
    starts.push(offsets[index] / weight);
    ends.push((offsets[index] + value) / weight);
  });
  return { offsets, starts, ends, weight };
}

export const beatTimeline = (beats: number) =>
  buildTimeline([OPENING_WEIGHT, ...Array.from({ length: beats }, () => BEAT_WEIGHT)]);

export const filmLength = (weight: number): CSSProperties => ({
  height: `calc(100svh + ${weight} * var(--film-unit))`,
});

export const beatFill = ({ index, local }: FilmFrame, beats: number) =>
  (index > 0 ? (index - 1 + local) / beats : 0).toFixed(4);

export function watchFilm(
  section: HTMLElement,
  stage: HTMLElement,
  timeline: FilmTimeline,
  onFrame: (frame: FilmFrame) => void,
) {
  const root = document.documentElement;
  let pinned = false;

  const update = () => {
    const rect = section.getBoundingClientRect();
    const height = stage.offsetHeight;
    const span = section.offsetHeight - height;
    const progress = span > 0 ? clamp01(-rect.top / span) : 0;

    let index = timeline.ends.findIndex((end) => progress < end);
    if (index < 0) index = timeline.ends.length - 1;
    if (rect.top > window.innerHeight * PRE_ROLL) index = -1;
    const local =
      index < 0
        ? 0
        : clamp01(
            (progress - timeline.starts[index]) / (timeline.ends[index] - timeline.starts[index]),
          );
    onFrame({ index, local, progress });

    const nextPinned = rect.top <= 0.5 && rect.bottom >= height - 0.5;
    if (nextPinned !== pinned) {
      pinned = nextPinned;
      if (pinned) root.dataset.film = "";
      else delete root.dataset.film;
    }
  };

  const stop = watchScroll(update, { immediate: true });
  return () => {
    stop();
    delete root.dataset.film;
  };
}

interface CameraRig {
  readonly follow: () => void;
  readonly fly: () => void;
  readonly reset: () => void;
  readonly stop: () => void;
}

export function cameraRig<View>({
  ready,
  target,
  blend,
  same,
  shoot,
}: {
  ready: () => boolean;
  target: () => View;
  blend: (from: View, to: View, t: number) => View;
  same: (a: View, b: View) => boolean;
  shoot: (view: View) => void;
}): CameraRig {
  let tick = 0;
  let camera: View | null = null;
  let flight: { from: View; start: number } | null = null;

  const roll = (now: number) => {
    tick = 0;
    if (!ready()) return;
    let next = target();
    if (flight) {
      const t = Math.min(1, (now - flight.start) / CAMERA_FLIGHT_MS);
      next = blend(flight.from, next, easeInOutCubic(t));
      if (t < 1) tick = requestAnimationFrame(roll);
      else flight = null;
    }
    if (camera !== null && same(camera, next)) return;
    camera = next;
    shoot(next);
  };

  return {
    follow: () => {
      if (!tick) roll(performance.now());
    },
    fly: () => {
      if (camera !== null) flight = { from: camera, start: performance.now() };
    },
    reset: () => {
      cancelAnimationFrame(tick);
      tick = 0;
      flight = null;
      camera = null;
      roll(performance.now());
    },
    stop: () => cancelAnimationFrame(tick),
  };
}

export function scrollToBeat(
  section: HTMLElement | null,
  stage: HTMLElement | null,
  start: number,
  smooth: boolean,
) {
  if (!section || !stage) return;
  const top = section.getBoundingClientRect().top + window.scrollY;
  const span = section.offsetHeight - stage.offsetHeight;
  window.scrollTo({
    top: Math.round(top + start * span + 2),
    behavior: smooth && !prefersReducedMotion() ? "smooth" : "instant",
  });
}

export function scrollPast(section: HTMLElement | null) {
  if (!section) return;
  window.scrollTo({
    top: Math.round(section.getBoundingClientRect().bottom + window.scrollY),
    behavior: prefersReducedMotion() ? "instant" : "smooth",
  });
}
