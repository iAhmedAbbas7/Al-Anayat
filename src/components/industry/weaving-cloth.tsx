import type { CSSProperties } from "react";

import { seeded, smooth, type Point } from "./drawing";

/**
 * Drawing units, as in the spinning drawing: the warp runs along u (0 to 1600, left to right) in a
 * sheet centred on v = 0, drawn at y = MID + v, seen from above. Each department takes a fifth of
 * the length with its station in the middle, so the labels under the drawing line up with them.
 */
const LENGTH = 1600;
const HEIGHT = 340;
const MID = 150;
const STAGES = 5;
const station = (index: number) => (LENGTH * (index + 0.5)) / STAGES;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => clamp(t) * clamp(t) * (3 - 2 * clamp(t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const r = (value: number) => Math.round(value * 10) / 10;
const at = (u: number, v: number): Point => [u, MID + v];
const line = (points: readonly Point[]) => points.map(([x, y], index) => `${index ? "L" : "M"}${r(x)} ${r(y)}`).join(" ");

/** The warp: its ends side by side across the sheet. */
const ENDS = 11;
const HALF = 66;
const PITCH = (2 * HALF) / ENDS;
const lane = (end: number) => -HALF + PITCH * (end + 0.5);
/** Where every end has found its place in the sheet. */
const SHEET = 236;

/** The creel: two staggered columns of cones lying on their sides, one end from each, in sheet order. */
const CONES = [
  ...[-82.5, -49.5, -16.5, 16.5, 49.5, 82.5].map((v) => ({ u: 34, v })),
  ...[-66, -33, 0, 33, 66].map((v) => ({ u: 92, v })),
].sort((a, b) => a.v - b.v);
/** Half a cone's height `x` along it, from its base (−15) to its nose (+15). */
const coneHalf = (x: number) => mix(11, 4, (x + 15) / 30);

/** Machines along the way, by their place on u. */
const BEAM = { from: 262, to: 292 };
const SIZE_BOX = { from: 378, to: 452 };
const CYLINDERS = [520, 556];
const SHAFTS = [790, 812];
const REED = { from: 944, to: 952 };
/** The fell, where the cloth is made: each new pick of weft is laid in here and beaten up. */
const FELL = 984;
const PICKS = Array.from({ length: 35 }, (_, index) => FELL + PITCH / 2 + PITCH * index);
const LAMP = { from: 1326, to: 1334 };
const ROLL = { from: 1410, to: 1470 };
/** Half the gap where one thread passes under another. */
const GAP = 2.6;
/** Plain weave: the warp end is over the pick where their indices add up to an even number. */
const warpOver = (end: number, pick: number) => (end + pick) % 2 === 0;

/** Segments of a straight run from `from` to `to`, broken around each point in `gaps`. */
function broken(from: number, to: number, gaps: readonly number[], draw: (a: number, b: number) => string) {
  const parts: string[] = [];
  let cursor = from;
  for (const gap of gaps) {
    if (gap - GAP > cursor) parts.push(draw(cursor, gap - GAP));
    cursor = gap + GAP;
  }
  if (to > cursor) parts.push(draw(cursor, to));
  return parts.join(" ");
}

/**
 * One warp end: off its cone, into its place in the sheet, straight through sizing and the loom,
 * then woven: it dips under every other pick until the cloth reaches the roll.
 */
function warpEnd(end: number) {
  const { u, v } = CONES[end];
  const from = u + 19;
  const points: Point[] = [];
  for (let x = from; x < SHEET; x += 6) points.push(at(x, mix(v, lane(end), ease((x - from) / (SHEET - from)))));
  const y = r(MID + lane(end));
  const under = PICKS.filter((_, pick) => !warpOver(end, pick));
  return `${line(points)} L${SHEET} ${y} H${FELL} ${broken(FELL, ROLL.from, under, (a, b) => `M${r(a)} ${y} H${r(b)}`)}`;
}

/** One pick of weft, laid across the warp; it dips under every other end. */
function pick(index: number) {
  const x = r(PICKS[index]);
  const under = Array.from({ length: ENDS }, (_, end) => end)
    .filter((end) => warpOver(end, index))
    .map((end) => MID + lane(end));
  return broken(MID - HALF - 3, MID + HALF + 3, under, (a, b) => `M${x} ${r(a)} V${r(b)}`);
}

/** A cone on its side, its nose to the right, cross-wound, with its tube showing at the nose. */
function cone(u: number, v: number) {
  const outline = `${line([at(u - 15, v - 11), at(u + 15, v - 4), at(u + 15, v + 4), at(u - 15, v + 11)])} Z`;
  const tube = `M${u + 15} ${r(MID + v - 2.6)} H${u + 19} V${r(MID + v + 2.6)} H${u + 15}`;
  const winds = [-12, -2, 8]
    .flatMap((x) => [
      line([at(u + x, v - coneHalf(x)), at(u + x + 10, v + coneHalf(x + 10))]),
      line([at(u + x, v + coneHalf(x)), at(u + x + 10, v - coneHalf(x + 10))]),
    ])
    .join(" ");
  return { outline, tube, winds };
}

/** Lint shed at the loom, falling away into the extraction. */
function lint() {
  const random = seeded(7);
  const x = station(3);
  const pieces: string[] = [];
  const specks: Point[] = [];
  for (let k = 0; k < 6; k++) {
    let [px, py] = [x - 34 + random() * 68, 84 + k * 11 + random() * 6];
    let heading = random() * Math.PI * 2;
    const points: Point[] = [at(px, py)];
    for (let step = 0; step < 4; step++) {
      heading += (random() - 0.5) * 2.2;
      px += Math.cos(heading) * 5;
      py += Math.sin(heading) * 5;
      points.push(at(px, py));
    }
    pieces.push(smooth(points));
    specks.push(at(x - 40 + random() * 80, 80 + random() * 70));
  }
  return { pieces, specks };
}

/** A cylinder seen from above, across the sheet: a beam, a drying cylinder, the cloth roll. */
const across = (from: number, to: number, reach: number, radius: number) => (
  <rect x={from} y={MID - reach} width={to - from} height={2 * reach} rx={radius} />
);

const vars = (values: Record<string, string>) => values as CSSProperties;

/**
 * Yarn becoming cloth, from warping to inspection: ends come off a creel of cones into a sheet and
 * onto the warp beam, are sized, drawn through the heddles and the reed, and woven, an air jet
 * carrying each pick of weft across; the cloth is inspected and rolled. Conditioned air runs over the
 * whole length; lint is drawn away at the loom. Purely illustrative.
 */
export function WeavingCloth() {
  const cones = CONES.map(({ u, v }) => cone(u, v));
  const { pieces, specks } = lint();
  const sized = Array.from({ length: ENDS }, (_, end) => `M${SIZE_BOX.to} ${r(MID + lane(end))} H${REED.from}`).join(" ");
  const eyes = Array.from({ length: ENDS }, (_, end) => ({ x: SHAFTS[end % 2], y: r(MID + lane(end)) }));
  const dents = Array.from({ length: ENDS + 1 }, (_, k) => `M${REED.from} ${r(MID - HALF + PITCH * k)} H${REED.to}`).join(" ");
  const jet = `M${FELL} ${MID + HALF + 18} V${MID - HALF - 14}`;
  const extraction = station(3);

  return (
    <svg aria-hidden viewBox={`0 0 ${LENGTH} ${HEIGHT}`} className="thread-art block h-auto w-full overflow-visible">
      {/* The departments' bounds, as on a process chart. */}
      <path
        d={Array.from({ length: STAGES - 1 }, (_, k) => `M${((k + 1) * LENGTH) / STAGES} 8 V${HEIGHT - 6}`).join(" ")}
        className="thread-bounds"
      />

      {/* Conditioned air over the whole process. */}
      {[
        { v: -112, wave: 420, speed: "13s" },
        { v: -128, wave: 520, speed: "17s" },
      ].map(({ v, wave, speed }) => {
        const points: Point[] = [];
        for (let u = 12; u <= LENGTH - 12; u += 20) points.push(at(u, v + Math.sin((u / wave) * 2 * Math.PI) * 4));
        const d = line(points);
        return (
          <g key={v}>
            <path d={d} className="thread-air" />
            <path d={d} className="thread-air-flow" style={vars({ "--flow": speed })} />
          </g>
        );
      })}

      {/* Lint drawn away under the loom. */}
      <path d={`M${extraction} ${MID + 96} V${MID + 178}`} className="thread-air" />
      <path d={`M${extraction} ${MID + 96} V${MID + 178}`} className="thread-air-flow" style={vars({ "--flow": "6s" })} />
      <path d={`M${extraction - 6} ${MID + 172} l6 7 l6 -7`} className="thread-arrow" />

      {/* Size picked up in the size box stays on the warp up to the loom. */}
      <path d={sized} className="thread-size" />

      <g className="thread-fibre">
        {Array.from({ length: ENDS }, (_, end) => (
          <path key={end} d={warpEnd(end)} />
        ))}
        {PICKS.map((_, index) => (
          <path key={index} d={pick(index)} />
        ))}
        {pieces.map((d) => (
          <path key={d} d={d} className="thread-waste" />
        ))}
        {/* The weft, off its cone to the main nozzle. */}
        <path d={`M${FELL} ${MID + 112} V${MID + 98}`} />
      </g>
      {specks.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} className="thread-speck" />
      ))}

      {/* The creel. */}
      {cones.map(({ outline, tube }, index) => (
        <g key={index}>
          <path d={tube} className="thread-cone" />
          <path d={outline} className="thread-cone" />
        </g>
      ))}
      <g className="thread-winds">
        <path d={cones.map(({ winds }) => winds).join(" ")} />
      </g>

      {/* Warp beam between its flanges, size box with its size, drying cylinders. */}
      <g className="thread-machine">
        {across(BEAM.from, BEAM.to, HALF + 12, 5)}
        {[-1, 1].map((side) => (
          <rect
            key={side}
            x={BEAM.from - 8}
            y={MID + side * (HALF + 14) - 2}
            width={BEAM.to - BEAM.from + 16}
            height={4}
            rx={1.5}
          />
        ))}
        {across(SIZE_BOX.from, SIZE_BOX.to, HALF + 16, 6)}
        {CYLINDERS.map((x) => (
          <g key={x}>{across(x, x + 24, HALF + 10, 11)}</g>
        ))}
      </g>
      <path
        d={[-40, 0, 40]
          .map((v) => `M${SIZE_BOX.from + 10} ${MID + v} q8 -5 16 0 t16 0 t16 0 t16 0`)
          .join(" ")}
        className="thread-liquid"
      />

      {/* Drawing-in: each end through a heddle eye on one of two shafts, then a dent of the reed. */}
      <g className="thread-frame">
        {SHAFTS.map((x) => (
          <rect key={x} x={x - 4} y={MID - HALF - 10} width={8} height={2 * HALF + 20} rx={2} />
        ))}
        <rect x={REED.from} y={MID - HALF - 8} width={REED.to - REED.from} height={2 * HALF + 16} rx={1.5} />
        <path d={dents} />
      </g>
      {eyes.map(({ x, y }) => (
        <ellipse key={y} cx={x} cy={y} rx={1.8} ry={3.4} className="thread-eye" />
      ))}

      {/* The loom: weft off its cone, through the main nozzle, and across the warp on a jet of air. */}
      <path
        d={`M${FELL - 4} ${MID + 112} H${FELL + 4} L${FELL + 11} ${MID + 144} H${FELL - 11} Z`}
        className="thread-cone"
      />
      <path d={jet} className="thread-air" />
      <path d={jet} className="thread-air-flow" style={vars({ "--flow": "2.6s" })} />
      <path
        d={`M${FELL - 6} ${MID + HALF + 30} H${FELL + 6} L${FELL + 3} ${MID + HALF + 18} H${FELL - 3} Z`}
        className="thread-machine"
      />
      <path d={[44, 0, -44].map((v) => `M${FELL + 8} ${MID + v + 4} l6 -8`).join(" ")} className="thread-arrow" />

      {/* Inspection under a lamp, and the cloth roll. */}
      <path
        d={`M${LAMP.to} ${MID - HALF - 4} L${LAMP.to + 52} ${MID - HALF - 10} V${MID + HALF + 10} L${LAMP.to} ${MID + HALF + 4} Z`}
        className="thread-light"
      />
      <g className="thread-lamp">{across(LAMP.from, LAMP.to, HALF + 14, 2)}</g>
      <g className="thread-machine">
        {across(ROLL.from + 24, ROLL.to - 24, HALF + 16, 2)}
        {across(ROLL.from, ROLL.to, HALF + 6, 9)}
      </g>
      {/* The cloth on the roll. */}
      <g className="thread-winds">
        <path
          d={Array.from({ length: ENDS }, (_, end) => `M${ROLL.from + 5} ${r(MID + lane(end))} H${ROLL.to - 5}`).join(" ")}
        />
      </g>
    </svg>
  );
}
