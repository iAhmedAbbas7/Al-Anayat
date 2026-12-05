import type { CSSProperties } from "react";

import { ring, seeded, smooth, type Point } from "./drawing";

/**
 * Drawing units: the process runs along u (0 to 1600, left to right), the strand is centred on
 * v = 0 and drawn at y = MID + v. Each department takes a seventh of the length with its station in
 * the middle, so labels laid out in a seven-column grid under the drawing line up with them.
 */
const LENGTH = 1600;
const HEIGHT = 340;
const MID = 150;
const STAGES = 7;
const station = (index: number) => (LENGTH * (index + 0.5)) / STAGES;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => clamp(t) * clamp(t) * (3 - 2 * clamp(t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const at = (u: number, v: number): Point => [u, MID + v];
const line = (points: readonly Point[]) =>
  points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** Half the strand's width along the process: tufts open into a web, then it is drawn ever finer. */
function width(u: number) {
  if (u < 250) return mix(30, 54, ease((u - 150) / 100));
  if (u < 380) return 54;
  if (u < 490) return mix(54, 13, ease((u - 380) / 110));
  if (u < 740) return 13;
  if (u < 900) return mix(13, 8.5, ease((u - 740) / 160));
  if (u < 1120) return mix(8.5, 5.5, ease((u - 900) / 220));
  return mix(5.5, 2, ease((u - 1120) / 200));
}

/** Crimp: fibres stay wavy until they are carded and combed straight. */
const crimp = (u: number) => mix(8, 0, ease((u - 180) / 260));

/** Twist: none until roving, then ever tighter (drawing units per turn). */
function pitch(u: number) {
  if (u < 900) return Infinity;
  if (u < 1110) return mix(260, 80, ease((u - 900) / 210));
  return mix(80, 26, ease((u - 1110) / 210));
}

/** Where the fibres become yarn, and the cone the yarn is wound onto. */
const YARN = 1318;
const CONE = { u: station(6), top: -84, bottom: 84, narrow: 24, wide: 52 };
const coneHalf = (v: number) => mix(CONE.narrow, CONE.wide, (v - CONE.top) / (CONE.bottom - CONE.top));
const NIP = CONE.u - coneHalf(0);

/** The twist so far at each u, accumulated in small steps. */
const TURNS = (() => {
  const turns = new Float64Array(LENGTH + 1);
  for (let u = 1; u <= LENGTH; u++) {
    const p = pitch(u);
    turns[u] = turns[u - 1] + (Number.isFinite(p) ? (2 * Math.PI) / p : 0);
  }
  return turns;
})();

type Removed = { u: number; v: number };

/**
 * The strand as fibres. Each keeps a lane across the strand, crimped at first; from roving on it
 * winds round the strand's axis, so the lanes cross as the twist tightens. A few fibres are taken
 * out on the way: short fibre at carding, noils at combing.
 */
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
    const phase = random() * Math.PI * 2;
    const theta = Math.asin(Math.max(-1, Math.min(1, lane)));
    const card = j === 4 || j === 11 || j === 17;
    const comb = j === 1 || j === 8 || j === 14 || j === 19;
    const end = card ? 330 + random() * 30 : comb ? 545 + random() * 45 : YARN + 6;

    const points: Point[] = [];
    let u = start;
    while (u < end) {
      const w = width(u);
      const settle = ease((u - start) / 100);
      const twist = ease((u - 900) / 140);
      const across = (1 - twist) * lane + twist * Math.sin(theta + TURNS[Math.round(u)]);
      const v = mix(from, w * across + crimp(u) * Math.sin(u / wave + phase), settle);
      points.push(at(u, v));
      // Fine steps where the fibre curls or twists, long ones where it runs straight.
      const p = pitch(u);
      u += crimp(u) > 0.2 ? 3.2 : Number.isFinite(p) ? Math.max(2.4, p / 9) : 24;
    }
    const last = points[points.length - 1];
    if (card || comb) removed.push({ u: last[0], v: last[1] - MID });
    fibres.push(line(points));
  }
  return { fibres, removed };
}

/** Cotton out of the opened bale: curly fibres in loose clumps. */
function tufts() {
  const random = seeded(3);
  const clumps = [
    { u: 64, v: -4, ru: 42, rv: 40 },
    { u: 112, v: 34, ru: 34, rv: 28 },
    { u: 138, v: -34, ru: 30, rv: 24 },
  ];
  return clumps.flatMap(({ u, v, ru, rv }) =>
    Array.from({ length: 36 }, () => {
      const angle = random() * Math.PI * 2;
      const reach = Math.sqrt(random());
      let x = u + Math.cos(angle) * ru * reach;
      let y = v + Math.sin(angle) * rv * reach;
      let heading = random() * Math.PI * 2;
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

/** Two more slivers join the strand at the drawing frame, each from its can. */
const CANS = [-1, 1].map((side) => ({ side, u: 612, v: side * 66 }));
function doubling() {
  const random = seeded(19);
  return CANS.flatMap(({ side, u: from, v: offset }) =>
    Array.from({ length: 5 }, (_, k) => {
      const spread = (k - 2) * 3 + (random() - 0.5);
      const points: Point[] = [];
      for (let u = from; u <= 800; u += 10) {
        const t = ease((u - from) / (800 - from));
        points.push(at(u, mix(offset + spread, side * 2 + (width(u) * (k - 2)) / 3.2, t)));
      }
      return line(points);
    }),
  );
}

/** What carding and combing take out, falling away into the extraction. */
function waste(removed: Removed[]) {
  const random = seeded(29);
  const pieces: string[] = [];
  const specks: Point[] = [];
  for (const index of [1, 2]) {
    const x = station(index);
    for (let k = 0; k < 5; k++) {
      let [px, py] = [x - 16 + random() * 32, 64 + k * 22 + random() * 8];
      let heading = random() * Math.PI * 2;
      const points: Point[] = [at(px, py)];
      for (let step = 0; step < 4; step++) {
        heading += (random() - 0.5) * 2;
        px += Math.cos(heading) * 5.5;
        py += Math.sin(heading) * 5.5;
        points.push(at(px, py));
      }
      pieces.push(smooth(points));
      // Trash shaken out at the cards.
      if (index === 1) specks.push(at(x - 22 + random() * 44, 58 + random() * 110));
    }
  }
  // Each removed fibre leaves the strand with a short curl, toward the extraction below.
  for (const { u, v } of removed) pieces.push(`M${u.toFixed(1)} ${(MID + v).toFixed(1)} q8 10 3 24`);
  return { pieces, specks };
}

/** The cone the yarn is wound onto, cross-wound, on its tube. */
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

const vars = (values: Record<string, string>) => values as CSSProperties;

/**
 * Cotton becoming yarn, from blow room to winding: tufts open into a carded web, condense into a
 * sliver, are combed, doubled and drafted, take their twist as roving and are spun and wound onto a
 * cone. Conditioned air runs over the whole length; card waste and comber noils are pulled away at
 * the machine. Purely illustrative.
 */
export function SpinningThread() {
  const { fibres, removed } = strand();
  const { pieces, specks } = waste(removed);
  const { outline, tube, winds } = cone();
  const twists = Array.from({ length: Math.floor((NIP - YARN) / 7) }, (_, k) => YARN + 4 + k * 7)
    .map((u) => `M${u.toFixed(1)} ${MID - 2.8} l3.4 5.6`)
    .join(" ");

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

      {/* Extraction at the cards and the combers. */}
      {[1, 2].map((index) => {
        const x = station(index);
        const d = `M${x} ${MID + 44} V${MID + 178}`;
        return (
          <g key={index}>
            <path d={d} className="thread-air" />
            <path d={d} className="thread-air-flow" style={vars({ "--flow": "6s" })} />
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

      {/* Yarn: one strand now, its twist shown by the turns along it. */}
      <path d={`M${YARN - 6} ${MID} H${NIP}`} className="thread-yarn" />
      <path d={twists} className="thread-twist" />

      <path d={tube} className="thread-cone" />
      <path d={outline} className="thread-cone" />
      <g className="thread-winds">
        {winds.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
