import { mix, smoothstep, TAU } from "@/lib/math";
import { line, ring, smooth, type Point } from "@/lib/path";
import { seeded } from "@/lib/random";

import { offsetFrom, PROCESS_LENGTH, stations } from "./drawing";
import { AirStream, OverheadAir, StageBounds } from "./drawing-parts";

const MID = 150;
const STAGES = 7;
const station = stations(STAGES);
const at = offsetFrom(MID);

function width(u: number) {
  if (u < 250) return mix(30, 54, smoothstep((u - 150) / 100));
  if (u < 380) return 54;
  if (u < 490) return mix(54, 13, smoothstep((u - 380) / 110));
  if (u < 740) return 13;
  if (u < 900) return mix(13, 8.5, smoothstep((u - 740) / 160));
  if (u < 1120) return mix(8.5, 5.5, smoothstep((u - 900) / 220));
  return mix(5.5, 2, smoothstep((u - 1120) / 200));
}

const crimp = (u: number) => mix(8, 0, smoothstep((u - 180) / 260));

function pitch(u: number) {
  if (u < 900) return Infinity;
  if (u < 1110) return mix(260, 80, smoothstep((u - 900) / 210));
  return mix(80, 26, smoothstep((u - 1110) / 210));
}

const YARN = 1318;
const CONE = { u: station(6), top: -84, bottom: 84, narrow: 24, wide: 52 };
const coneHalf = (v: number) =>
  mix(CONE.narrow, CONE.wide, (v - CONE.top) / (CONE.bottom - CONE.top));
const NIP = CONE.u - coneHalf(0);

const TURNS = (() => {
  const turns = new Float64Array(PROCESS_LENGTH + 1);
  for (let u = 1; u <= PROCESS_LENGTH; u++) {
    const p = pitch(u);
    turns[u] = turns[u - 1] + (Number.isFinite(p) ? TAU / p : 0);
  }
  return turns;
})();

type Removed = { u: number; v: number };

function strand() {
  const random = seeded(11);
  const count = 21;
  const fibres: string[] = [];
  const removed: Removed[] = [];
  for (let j = 0; j < count; j++) {
    const lane = -1 + (2 * (j + 0.5)) / count + (random() - 0.5) * 0.05;
    const start = 112 + random() * 56;
    const from = (random() - 0.5) * 84;
    const wave = 11 + random() * 8;
    const phase = random() * TAU;
    const theta = Math.asin(Math.max(-1, Math.min(1, lane)));
    const card = j === 4 || j === 11 || j === 17;
    const comb = j === 1 || j === 8 || j === 14 || j === 19;
    const end = card ? 330 + random() * 30 : comb ? 545 + random() * 45 : YARN + 6;

    const points: Point[] = [];
    let u = start;
    while (u < end) {
      const w = width(u);
      const settle = smoothstep((u - start) / 100);
      const twist = smoothstep((u - 900) / 140);
      const across = (1 - twist) * lane + twist * Math.sin(theta + TURNS[Math.round(u)]);
      const v = mix(from, w * across + crimp(u) * Math.sin(u / wave + phase), settle);
      points.push(at(u, v));
      const p = pitch(u);
      u += crimp(u) > 0.2 ? 3.2 : Number.isFinite(p) ? Math.max(2.4, p / 9) : 24;
    }
    const last = points[points.length - 1];
    if (card || comb) removed.push({ u: last[0], v: last[1] - MID });
    fibres.push(line(points));
  }
  return { fibres, removed };
}

function tufts() {
  const random = seeded(3);
  const clumps = [
    { u: 64, v: -4, ru: 42, rv: 40 },
    { u: 112, v: 34, ru: 34, rv: 28 },
    { u: 138, v: -34, ru: 30, rv: 24 },
  ];
  return clumps.flatMap(({ u, v, ru, rv }) =>
    Array.from({ length: 36 }, () => {
      const angle = random() * TAU;
      const reach = Math.sqrt(random());
      let x = u + Math.cos(angle) * ru * reach;
      let y = v + Math.sin(angle) * rv * reach;
      let heading = random() * TAU;
      const points: Point[] = [at(x, y)];
      for (let step = 0; step < 6; step++) {
        heading += (random() - 0.5) * 2.4;
        x += Math.cos(heading) * (5 + random() * 4);
        y += Math.sin(heading) * (5 + random() * 4);
        points.push(at(x, y));
      }
      return smooth(points);
    }),
  );
}

const CANS = [-1, 1].map((side) => ({ side, u: 612, v: side * 66 }));
function doubling() {
  const random = seeded(19);
  return CANS.flatMap(({ side, u: from, v: offset }) =>
    Array.from({ length: 5 }, (_, k) => {
      const spread = (k - 2) * 3 + (random() - 0.5);
      const points: Point[] = [];
      for (let u = from; u <= 800; u += 10) {
        const t = smoothstep((u - from) / (800 - from));
        points.push(at(u, mix(offset + spread, side * 2 + (width(u) * (k - 2)) / 3.2, t)));
      }
      return line(points);
    }),
  );
}

function waste(removed: Removed[]) {
  const random = seeded(29);
  const pieces: string[] = [];
  const specks: Point[] = [];
  for (const index of [1, 2]) {
    const x = station(index);
    for (let k = 0; k < 5; k++) {
      let [px, py] = [x - 16 + random() * 32, 64 + k * 22 + random() * 8];
      let heading = random() * TAU;
      const points: Point[] = [at(px, py)];
      for (let step = 0; step < 4; step++) {
        heading += (random() - 0.5) * 2;
        px += Math.cos(heading) * 5.5;
        py += Math.sin(heading) * 5.5;
        points.push(at(px, py));
      }
      pieces.push(smooth(points));
      if (index === 1) specks.push(at(x - 22 + random() * 44, 58 + random() * 110));
    }
  }
  for (const { u, v } of removed)
    pieces.push(`M${u.toFixed(1)} ${(MID + v).toFixed(1)} q8 10 3 24`);
  return { pieces, specks };
}

function cone() {
  const { u, top, bottom, narrow, wide } = CONE;
  const outline = `${line([at(u - narrow, top), at(u + narrow, top), at(u + wide, bottom), at(u - wide, bottom)])} Z`;
  const tube = `${line([at(u - 12, top - 18), at(u + 12, top - 18), at(u + 14, top), at(u - 14, top)])} Z`;
  const winds: string[] = [];
  for (let v = top + 6; v < bottom - 6; v += 13) {
    const v2 = Math.min(bottom, v + 22);
    winds.push(line([at(u - coneHalf(v), v), at(u + coneHalf(v2), v2)]));
    winds.push(line([at(u - coneHalf(v2), v2), at(u + coneHalf(v), v)]));
  }
  return { outline, tube, winds };
}

export function SpinningThread() {
  const { fibres, removed } = strand();
  const { pieces, specks } = waste(removed);
  const { outline, tube, winds } = cone();
  const twists = Array.from({ length: Math.floor((NIP - YARN) / 7) }, (_, k) => YARN + 4 + k * 7)
    .map((u) => `M${u.toFixed(1)} ${MID - 2.8} l3.4 5.6`)
    .join(" ");

  return (
    <>
      <StageBounds stages={STAGES} />

      <OverheadAir mid={MID} />

      {[1, 2].map((index) => {
        const x = station(index);
        const d = `M${x} ${MID + 44} V${MID + 178}`;
        return (
          <g key={index}>
            <AirStream d={d} flow="6s" />
            <path d={`M${x - 6} ${MID + 172} l6 7 l6 -7`} className="thread-arrow" />
          </g>
        );
      })}

      <g className="thread-fibre">
        {tufts().map((d) => (
          <path key={d} d={d} className="thread-tuft" />
        ))}
        {fibres.map((d) => (
          <path key={d} d={d} />
        ))}
        {doubling().map((d) => (
          <path key={d} d={d} />
        ))}
        {pieces.map((d) => (
          <path key={d} d={d} className="thread-waste" />
        ))}
      </g>
      {specks.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} className="thread-speck" />
      ))}
      {CANS.map(({ u, v }) => (
        <path key={v} d={ring(u, MID + v, 7)} className="thread-can" />
      ))}

      <path d={`M${YARN - 6} ${MID} H${NIP}`} className="thread-yarn" />
      <path d={twists} className="thread-twist" />

      <path d={tube} className="thread-cone" />
      <path d={outline} className="thread-cone" />
      <g className="thread-winds">
        {winds.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </>
  );
}
