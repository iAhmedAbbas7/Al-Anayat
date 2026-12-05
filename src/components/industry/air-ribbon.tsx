import type { CSSProperties } from "react";

/**
 * Drawing units. The ribbon repeats every PERIOD along x: one period is drawn and repeated along a
 * strip, and the strip slides one period to the right per cycle, so the ribbon flows on with no
 * seam. The strip takes the height of its space, so the ribbon keeps its proportions on any screen.
 */
const PERIOD = 1600;
const HEIGHT = 560;
/** Copies drawn: enough for a space up to (COPIES - 1) * PERIOD / HEIGHT times wider than it is tall. */
const COPIES = 4;
/** One period on screen, in units of the space's height (cqh). */
const SPAN = Math.round((100 * PERIOD * 1000) / HEIGHT) / 1000;
const LINES = 32;
const SEGMENTS = 16;
const TAU = 2 * Math.PI;

const phase = (x: number) => (TAU * x) / PERIOD;
/** The ribbon's middle: one long, slow swell per period. */
const middle = (x: number) => HEIGHT / 2 + 36 * Math.sin(phase(x));
/** Half its width, breathing once per period. */
const half = (x: number) => 140 + 32 * Math.sin(phase(x) + 2.1);
/** One turn per period, a little uneven so its waists are not evenly spaced. */
const turn = (x: number) => phase(x) + 0.45 * Math.sin(phase(x) + 0.8) + 0.7;
/** It has some depth too, so each waist is a narrow bundle of lines rather than a point. */
const DEPTH = 9;

/** Where a line lies at x: `across` the ribbon's width and `through` its depth, both −1 to 1. */
const level = (x: number, across: number, through: number) =>
  middle(x) + half(x) * across * Math.cos(turn(x)) - DEPTH * through * Math.sin(turn(x));

const r = (value: number) => Math.round(value * 10) / 10;

/** One line over one period, as cubic Béziers that match its slope at every joint. */
function strand(across: number, through: number) {
  const step = PERIOD / SEGMENTS;
  const at = (x: number) => level(x, across, through);
  const slope = (x: number) => at(x + 0.5) - at(x - 0.5);
  let d = `M0 ${r(at(0))}`;
  for (let i = 0; i < SEGMENTS; i++) {
    const [x0, x1] = [i * step, (i + 1) * step];
    d +=
      ` C${r(x0 + step / 3)} ${r(at(x0) + (slope(x0) * step) / 3)}` +
      ` ${r(x1 - step / 3)} ${r(at(x1) - (slope(x1) * step) / 3)} ${x1} ${r(at(x1))}`;
  }
  return d;
}

/** Lines evenly across the width, scattered through the depth; brighter toward the edges. */
const STRANDS = Array.from({ length: LINES }, (_, index) => {
  const across = -1 + (2 * index) / (LINES - 1);
  return {
    d: strand(across, Math.sin(index * 2.4)),
    opacity: Math.round((0.13 + 0.5 * Math.abs(across) ** 3) * 100) / 100,
  };
});
const EDGES = [STRANDS[0].d, STRANDS[LINES - 1].d];

/**
 * A ribbon of air across the foot of the industry hero: fine lines that twist slowly as they flow,
 * like a sliver of fibre being spun. It unfurls as the page opens, then keeps flowing. `id` must be
 * unique across pages (visited pages stay mounted), so it carries the page's slug.
 */
export function AirRibbon({ id }: { id: string }) {
  return (
    <div aria-hidden className="ribbon absolute inset-0">
      {/*
        The strip is the space's width plus one period, scaled to the space's height and cut off at
        its right edge, so only what can come into view is ever painted. It starts one period back
        and flows forward by one period per cycle.
      */}
      <svg
        viewBox={`0 0 ${PERIOD * COPIES} ${HEIGHT}`}
        preserveAspectRatio="xMinYMid slice"
        className="ribbon-flow absolute top-0 left-0 h-full text-brand-300"
        style={{ width: `calc(100% + ${SPAN}cqh)`, transform: `translateX(-${SPAN}cqh)` } as CSSProperties}
      >
        <g id={id} fill="none" stroke="currentColor">
          {EDGES.map((d) => (
            <path key={`glow-${d}`} d={d} strokeWidth={6} strokeOpacity={0.05} vectorEffect="non-scaling-stroke" />
          ))}
          {STRANDS.map(({ d, opacity }) => (
            <path key={d} d={d} strokeWidth={1} strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        {Array.from({ length: COPIES - 1 }, (_, index) => (
          <use key={index} href={`#${id}`} x={PERIOD * (index + 1)} />
        ))}
      </svg>
    </div>
  );
}
