import { mix, round1 as r, smoothstep, TAU } from "@/lib/math";
import { line, smooth, type Point } from "@/lib/path";
import { seeded } from "@/lib/random";

import { offsetFrom, stations } from "./drawing";
import { AirStream, OverheadAir, StageBounds } from "./drawing-parts";

const MID = 150;
const STAGES = 5;
const station = stations(STAGES);
const at = offsetFrom(MID);

const ENDS = 11;
const HALF = 66;
const PITCH = (2 * HALF) / ENDS;
const lane = (end: number) => -HALF + PITCH * (end + 0.5);
const SHEET = 236;

const CONES = [
  ...[-82.5, -49.5, -16.5, 16.5, 49.5, 82.5].map((v) => ({ u: 34, v })),
  ...[-66, -33, 0, 33, 66].map((v) => ({ u: 92, v })),
].sort((a, b) => a.v - b.v);
const coneHalf = (x: number) => mix(11, 4, (x + 15) / 30);

const BEAM = { from: 262, to: 292 };
const SIZE_BOX = { from: 378, to: 452 };
const CYLINDERS = [520, 556];
const SHAFTS = [790, 812];
const REED = { from: 944, to: 952 };
const FELL = 984;
const PICKS = Array.from({ length: 35 }, (_, index) => FELL + PITCH / 2 + PITCH * index);
const LAMP = { from: 1326, to: 1334 };
const ROLL = { from: 1410, to: 1470 };
const GAP = 2.6;
const warpOver = (end: number, pick: number) => (end + pick) % 2 === 0;

function broken(
  from: number,
  to: number,
  gaps: readonly number[],
  draw: (a: number, b: number) => string,
) {
  const parts: string[] = [];
  let cursor = from;
  for (const gap of gaps) {
    if (gap - GAP > cursor) parts.push(draw(cursor, gap - GAP));
    cursor = gap + GAP;
  }
  if (to > cursor) parts.push(draw(cursor, to));
  return parts.join(" ");
}

function warpEnd(end: number) {
  const { u, v } = CONES[end];
  const from = u + 19;
  const points: Point[] = [];
  for (let x = from; x < SHEET; x += 6)
    points.push(at(x, mix(v, lane(end), smoothstep((x - from) / (SHEET - from)))));
  const y = r(MID + lane(end));
  const under = PICKS.filter((_, pick) => !warpOver(end, pick));
  return `${line(points)} L${SHEET} ${y} H${FELL} ${broken(FELL, ROLL.from, under, (a, b) => `M${r(a)} ${y} H${r(b)}`)}`;
}

function pick(index: number) {
  const x = r(PICKS[index]);
  const under = Array.from({ length: ENDS }, (_, end) => end)
    .filter((end) => warpOver(end, index))
    .map((end) => MID + lane(end));
  return broken(MID - HALF - 3, MID + HALF + 3, under, (a, b) => `M${x} ${r(a)} V${r(b)}`);
}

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

function lint() {
  const random = seeded(7);
  const x = station(3);
  const pieces: string[] = [];
  const specks: Point[] = [];
  for (let k = 0; k < 6; k++) {
    let [px, py] = [x - 34 + random() * 68, 84 + k * 11 + random() * 6];
    let heading = random() * TAU;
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

const across = (from: number, to: number, reach: number, radius: number) => (
  <rect x={from} y={MID - reach} width={to - from} height={2 * reach} rx={radius} />
);

export function WeavingCloth() {
  const cones = CONES.map(({ u, v }) => cone(u, v));
  const { pieces, specks } = lint();
  const sized = Array.from(
    { length: ENDS },
    (_, end) => `M${SIZE_BOX.to} ${r(MID + lane(end))} H${REED.from}`,
  ).join(" ");
  const eyes = Array.from({ length: ENDS }, (_, end) => ({
    x: SHAFTS[end % 2],
    y: r(MID + lane(end)),
  }));
  const dents = Array.from(
    { length: ENDS + 1 },
    (_, k) => `M${REED.from} ${r(MID - HALF + PITCH * k)} H${REED.to}`,
  ).join(" ");
  const jet = `M${FELL} ${MID + HALF + 18} V${MID - HALF - 14}`;
  const extraction = station(3);

  return (
    <>
      <StageBounds stages={STAGES} />

      <OverheadAir mid={MID} />

      <AirStream d={`M${extraction} ${MID + 96} V${MID + 178}`} flow="6s" />
      <path d={`M${extraction - 6} ${MID + 172} l6 7 l6 -7`} className="thread-arrow" />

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
        <path d={`M${FELL} ${MID + 112} V${MID + 98}`} />
      </g>
      {specks.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} className="thread-speck" />
      ))}

      {cones.map(({ outline, tube }, index) => (
        <g key={index}>
          <path d={tube} className="thread-cone" />
          <path d={outline} className="thread-cone" />
        </g>
      ))}
      <g className="thread-winds">
        <path d={cones.map(({ winds }) => winds).join(" ")} />
      </g>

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

      <g className="thread-frame">
        {SHAFTS.map((x) => (
          <rect key={x} x={x - 4} y={MID - HALF - 10} width={8} height={2 * HALF + 20} rx={2} />
        ))}
        <rect
          x={REED.from}
          y={MID - HALF - 8}
          width={REED.to - REED.from}
          height={2 * HALF + 16}
          rx={1.5}
        />
        <path d={dents} />
      </g>
      {eyes.map(({ x, y }) => (
        <ellipse key={y} cx={x} cy={y} rx={1.8} ry={3.4} className="thread-eye" />
      ))}

      <path
        d={`M${FELL - 4} ${MID + 112} H${FELL + 4} L${FELL + 11} ${MID + 144} H${FELL - 11} Z`}
        className="thread-cone"
      />
      <AirStream d={jet} flow="2.6s" />
      <path
        d={`M${FELL - 6} ${MID + HALF + 30} H${FELL + 6} L${FELL + 3} ${MID + HALF + 18} H${FELL - 3} Z`}
        className="thread-machine"
      />
      <path
        d={[44, 0, -44].map((v) => `M${FELL + 8} ${MID + v + 4} l6 -8`).join(" ")}
        className="thread-arrow"
      />

      <path
        d={`M${LAMP.to} ${MID - HALF - 4} L${LAMP.to + 52} ${MID - HALF - 10} V${MID + HALF + 10} L${LAMP.to} ${MID + HALF + 4} Z`}
        className="thread-light"
      />
      <g className="thread-lamp">{across(LAMP.from, LAMP.to, HALF + 14, 2)}</g>
      <g className="thread-machine">
        {across(ROLL.from + 24, ROLL.to - 24, HALF + 16, 2)}
        {across(ROLL.from, ROLL.to, HALF + 6, 9)}
      </g>
      <g className="thread-winds">
        <path
          d={Array.from(
            { length: ENDS },
            (_, end) => `M${ROLL.from + 5} ${r(MID + lane(end))} H${ROLL.to - 5}`,
          ).join(" ")}
        />
      </g>
    </>
  );
}
