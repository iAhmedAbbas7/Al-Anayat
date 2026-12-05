import type { CSSProperties } from "react";

import { seeded, smooth, type Point } from "./drawing";

/**
 * Drawing units, as in the other process drawings: the waste travels along u (0 to 1600, left to
 * right) from a ring frame to the compactor, its air along y = MID. Each stage takes a fifth of the
 * length with its station in the middle, so the labels under the drawing line up with them.
 */
const LENGTH = 1600;
const HEIGHT = 340;
const STAGES = 5;
const station = (index: number) => (LENGTH * (index + 0.5)) / STAGES;

const TAU = 2 * Math.PI;
const deg = (value: number) => (value * Math.PI) / 180;
const r = (value: number) => Math.round(value * 10) / 10;
const polar = (cx: number, cy: number, radius: number, angle: number): Point => [
  cx + Math.cos(angle) * radius,
  cy + Math.sin(angle) * radius,
];
const line = (points: readonly Point[]) => points.map(([x, y], index) => `${index ? "L" : "M"}${r(x)} ${r(y)}`).join(" ");

/** The waste line's centre and half its bore, from the frame to the filters. */
const MID = 150;
const BORE = 10;
/** The ring frame, seen from the front: its spinning positions and the heights of its rails. */
const FRAME = { from: 20, to: 280 };
const POSITIONS = [46, 98, 150, 202, 254];
/** Positions whose yarn has broken: the Pneumafil nozzle under the rollers takes their fibre. */
const BROKEN = [98, 202];
const NIP = 126;
const LAPPET = 184;
const RING_RAIL = { top: 228, bottom: 236 };
/** The transport fan's wheel, and its scroll's radius from the tongue round to the outlet. */
const FAN = { x: 500, y: 196, inner: 41.6, outer: 56, outlet: 536 };
/** Where the waste line steps down to the fan's inlet. */
const STEP = 372;
/** The pre-filter's housing, and its disc with the suction nozzle across the top of it. */
const PRE = { from: 698, to: 902, top: 48, bottom: 252, x: 800, radius: 86 };
/** The fine filter's housing, and the drum turning in it; the drum opens into the clean-air side. */
const FINE = { from: 1000, to: 1236, top: 60, bottom: 240 };
const DRUM = { from: 1030, to: 1204, top: 96, bottom: 204 };
/** The fibre line, from the pre-filter's nozzle over the fine filter to the compactor. */
const FIBRE_BORE = 6;
const FIBRE_LINE: readonly Point[] = [
  [PRE.x, 60],
  [PRE.x, 24],
  [1372, 24],
  [1372, 92],
  [1404, 92],
];
/** The compactor: its drive on top, the inlet head, the barrel its screw packs the waste down. */
const COMPACTOR = { x: 1440, head: { top: 70, bottom: 126, half: 36 }, barrel: { top: 136, bottom: 222, half: 28 } };
const OUTLET = { top: 232, bottom: 244, half: 14 };
const BLOCK = { from: 1398, to: 1482, top: 292, bottom: 326 };

const unit = ([x1, y1]: Point, [x2, y2]: Point): Point => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  return [(x2 - x1) / length, (y2 - y1) / length];
};

/** A duct along a square-cornered route, its corners rounded: its centre line and its two walls. */
function duct(route: readonly Point[], radius: number, bore: number) {
  const path = (offset: number) =>
    route
      .map(([x, y], index) => {
        const into = index > 0 ? unit(route[index - 1], [x, y]) : undefined;
        const out = index < route.length - 1 ? unit([x, y], route[index + 1]) : undefined;
        // Each leg's right-hand side (on screen, with y down).
        const right = ([tx, ty]: Point): Point => [-ty, tx];
        if (!into && out) return `M${r(x + offset * right(out)[0])} ${r(y + offset * right(out)[1])}`;
        if (into && !out) return `L${r(x + offset * right(into)[0])} ${r(y + offset * right(into)[1])}`;
        if (!into || !out) return "";
        const turn = Math.sign(into[0] * out[1] - into[1] * out[0]); // 1 turns right
        const bend = radius - offset * turn;
        const qx = x + offset * (right(into)[0] + right(out)[0]);
        const qy = y + offset * (right(into)[1] + right(out)[1]);
        return `L${r(qx - into[0] * bend)} ${r(qy - into[1] * bend)} A${bend} ${bend} 0 0 ${turn > 0 ? 1 : 0} ${r(qx + out[0] * bend)} ${r(qy + out[1] * bend)}`;
      })
      .join(" ");
  return { centre: path(0), walls: `${path(-bore)} ${path(bore)}` };
}

/** A loose fibre: a short random walk, smoothed. */
function wisp(x: number, y: number, random: () => number, steps = 4, step = 4.5) {
  let heading = random() * TAU;
  const points: Point[] = [[x, y]];
  for (let k = 0; k < steps; k++) {
    heading += (random() - 0.5) * 2.2;
    x += Math.cos(heading) * step;
    y += Math.sin(heading) * step;
    points.push([x, y]);
  }
  return smooth(points);
}

/** Fibres carried along a straight run of duct, crimped, each keeping to its lane. */
function carried(from: Point, to: Point, bore: number, count: number, random: () => number, bias = 0) {
  const [dx, dy] = unit(from, to);
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return Array.from({ length: count }, () => {
    // With a bias, more of them toward the end of the run.
    const start = length * (bias ? Math.pow(random(), 1 / (1 + bias)) : random()) * 0.9;
    const end = Math.min(length - 2, start + 16 + random() * 18);
    const lane = (random() - 0.5) * 2 * (bore - 3);
    const phase = random() * TAU;
    const points: Point[] = [];
    for (let s = start; s <= end; s += 3) {
      const across = lane + Math.sin(s / 4 + phase) * 1.3;
      points.push([from[0] + dx * s - dy * across, from[1] + dy * s + dx * across]);
    }
    return line(points);
  });
}

/** The waste at the frame: fly in the air round it, and the broken ends going into the nozzles. */
function fly() {
  const random = seeded(7);
  const loose = Array.from({ length: 12 }, () => {
    const x = FRAME.from + 16 + random() * (FRAME.to - FRAME.from - 32);
    const y = random() < 0.4 ? 92 + random() * 8 : 170 + random() * 44;
    return wisp(x, y, random);
  });
  const drawn = BROKEN.flatMap((x) => [-1.6, 0, 1.6].map((dx) => smooth([[x + dx, NIP], [x + dx * 2 + 2, NIP + 4], [x + dx, NIP + 9]])));
  return [...loose, ...drawn];
}

/** Waste riding the line in tufts: before the fan, and on from it to the pre-filter. */
function tufts() {
  const random = seeded(11);
  return [
    [412, FAN.y],
    [578, MID],
    [628, MID],
  ].flatMap(([cx, cy]) =>
    Array.from({ length: 8 }, () => {
      const [x, y] = polar(cx, cy, random() * 5, random() * TAU);
      return wisp(x - 4, Math.min(cy + 3, Math.max(cy - 3, y)), random, 3, 3.4);
    }),
  );
}

/** Waste matted on the pre-filter's disc: more of it the further the disc has turned from the nozzle. */
function mat() {
  const random = seeded(17);
  const fibres: string[] = [];
  while (fibres.length < 130) {
    const angle = deg(-90) + Math.sqrt(random()) * TAU;
    const radius = Math.sqrt(18 ** 2 + random() * (76 ** 2 - 18 ** 2));
    const [x, y] = polar(PRE.x, MID, radius, angle);
    if (Math.abs(x - PRE.x) < 12 && y < MID) continue;
    fibres.push(wisp(x, y, random, 3, 4));
  }
  return fibres;
}

/** Dust: what gets past the pre-filter, on the fine filter's drum, and falling from its nozzle. */
function dust() {
  const random = seeded(23);
  const spot = (x: readonly [number, number], y: readonly [number, number]): Point => [
    r(x[0] + random() * (x[1] - x[0])),
    r(y[0] + random() * (y[1] - y[0])),
  ];
  return [
    ...Array.from({ length: 7 }, () => spot([PRE.to + 46, FINE.from + 24], [MID - 7, MID + 7])),
    ...Array.from({ length: 52 }, () => spot([DRUM.from + 16, DRUM.to - 6], [DRUM.top + 7, DRUM.bottom - 7])),
    ...Array.from({ length: 6 }, () => spot([station(3) - 4, station(3) + 4], [FINE.bottom + 10, 300])),
  ];
}

const vars = (values: Record<string, string>) => values as CSSProperties;

/**
 * Loose fly becoming compact waste: the Pneumafil nozzles on a ring frame take the broken ends as
 * they break, and the air carries them, with the fly, along the waste line and through the
 * transport fan to the pre-filter, whose turning disc catches the coarse waste for its suction
 * nozzle. The fine filter's drum takes out the dust, and the fibre line carries the caught waste
 * to the compactor, which packs it down for collection. Purely illustrative.
 */
export function WasteFly() {
  const waste = duct(
    [
      [FRAME.from, MID],
      [STEP, MID],
      [STEP, FAN.y],
      [FAN.x - 50, FAN.y],
    ],
    23,
    BORE,
  );
  const fibreLine = duct(FIBRE_LINE, 16, FIBRE_BORE);
  const air = duct(
    [
      [FRAME.from + 6, MID],
      [STEP, MID],
      [STEP, FAN.y],
      [FAN.x, FAN.y],
      [FAN.x, MID],
      [FINE.to + 30, MID],
    ],
    23,
    0,
  ).centre;
  const fibreAir = duct(FIBRE_LINE, 16, 0).centre;

  // The fan's scroll, from the tongue round to the outlet, which leaves along the top.
  const scroll: Point[] = [];
  for (let a = 300; a <= 630; a += 6) {
    scroll.push(polar(FAN.x, FAN.y, FAN.inner + ((FAN.outer - FAN.inner) * (a - 300)) / 330, deg(a)));
  }
  const tongue = scroll[0];
  const volute = `${line(scroll)} H${FAN.outlet} V${MID + BORE} H${r(tongue[0])} Z`;
  const blades = Array.from({ length: 10 }, (_, k) => {
    const a = (TAU * k) / 10;
    return smooth([polar(FAN.x, FAN.y, 15, a), polar(FAN.x, FAN.y, 25, a - 0.18), polar(FAN.x, FAN.y, 34, a - 0.5)]);
  });
  const motor = { x: 585, y: 252 };
  const [gx, gy] = unit([FAN.x, FAN.y], [motor.x, motor.y]);
  const guard = `M${r(FAN.x - gy * 8)} ${r(FAN.y + gx * 8)} L${r(motor.x - gy * 8)} ${r(motor.y + gx * 8)} A8 8 0 0 0 ${r(motor.x + gy * 8)} ${r(motor.y - gx * 8)} L${r(FAN.x + gy * 8)} ${r(FAN.y - gx * 8)} Z`;

  const spokes = Array.from({ length: 20 }, (_, k) =>
    line([polar(PRE.x, MID, 13, (TAU * k) / 20), polar(PRE.x, MID, PRE.radius - 6, (TAU * k) / 20)]),
  ).join(" ");

  const { head, barrel } = COMPACTOR;
  const random = seeded(31);
  const loose = Array.from({ length: 16 }, () =>
    wisp(COMPACTOR.x - head.half + 8 + random() * (head.half * 2 - 20), head.top + 10 + random() * (head.bottom - head.top - 22), random),
  );
  // Packed tighter the further down the barrel it goes.
  const packed: string[] = [];
  for (let y = barrel.top + 6, k = 0; y < barrel.bottom - 2; k++) {
    const swing = Math.max(0.4, 3.2 - k * 0.22);
    const points: Point[] = [];
    for (let x = COMPACTOR.x - barrel.half + 4; x <= COMPACTOR.x + barrel.half - 4; x += 4) {
      points.push([x, y + Math.sin(x / 5 + k) * swing]);
    }
    packed.push(line(points));
    y += Math.max(3, 7.5 - k * 0.3);
  }

  return (
    <svg aria-hidden viewBox={`0 0 ${LENGTH} ${HEIGHT}`} className="thread-art block h-auto w-full overflow-visible">
      {/* The stages' bounds, as on a process chart. */}
      <path
        d={Array.from({ length: STAGES - 1 }, (_, k) => `M${((k + 1) * LENGTH) / STAGES} 8 V${HEIGHT - 6}`).join(" ")}
        className="thread-bounds"
      />

      {/* The air carrying the waste: along the frame and the waste line, through the fan and the filters. */}
      <path d={air} className="thread-air" />
      <path d={air} className="thread-air-flow" style={vars({ "--flow": "8s" })} />
      <path d={fibreAir} className="thread-air" />
      <path d={fibreAir} className="thread-air-flow" style={vars({ "--flow": "6s" })} />

      {/* What drops out of the air: dust from the fine filter's nozzle, compacted waste from the compactor. */}
      {[
        { x: station(3), from: FINE.bottom + 8, to: 318 },
        { x: COMPACTOR.x, from: OUTLET.bottom + 4, to: BLOCK.top - 4 },
      ].map(({ x, from, to }) => {
        const d = `M${x} ${from} V${to}`;
        return (
          <g key={x}>
            <path d={d} className="thread-air" />
            <path d={d} className="thread-air-flow" style={vars({ "--flow": "5s" })} />
            <path d={`M${x - 6} ${to - 6} l6 7 l6 -7`} className="thread-arrow" />
          </g>
        );
      })}

      {/* The ring frame: creel, drafting rollers, the Pneumafil tube under them, lappets, ring rail, cops. */}
      <g className="thread-frame">
        <path d={`M${FRAME.from} 24 V318 M${FRAME.to} 24 V318 M${FRAME.from} 24 H${FRAME.to}`} />
        <path d={POSITIONS.map((x) => `M${x} 24 V30 M${x} 84 V112`).join(" ")} />
        <path d={`M${FRAME.from} ${LAPPET} H${FRAME.to}`} />
      </g>
      {POSITIONS.map((x) => (
        <rect key={x} x={x - 9} y={30} width={18} height={54} rx={4} className="thread-machine" />
      ))}
      <g className="thread-winds">
        <path d={POSITIONS.flatMap((x) => [40, 50, 60, 70].map((y) => `M${x - 7} ${y} H${x + 7}`)).join(" ")} />
      </g>
      {POSITIONS.map((x) => (
        <rect key={x} x={x - 11} y={104} width={22} height={9} rx={3} className="thread-machine" />
      ))}
      <rect x={FRAME.from} y={112} width={FRAME.to - FRAME.from} height={NIP - 112} rx={3} className="thread-machine" />

      <g className="thread-frame">
        <path d={`M${FRAME.from} ${MID - BORE} V${MID + BORE} ${waste.walls}`} />
        <path d={fibreLine.walls} />
      </g>
      {POSITIONS.map((x) => (
        <path key={x} d={`M${x - 7} ${MID - BORE} L${x - 3} ${NIP + 2} H${x + 3} L${x + 7} ${MID - BORE} Z`} className="thread-machine" />
      ))}

      {POSITIONS.map((x) => (
        <g key={x}>
          <rect x={x - 3} y={200} width={6} height={104} rx={1.5} className="thread-machine" />
          <path d={`M${x - 10} ${RING_RAIL.top} L${x - 4} 212 H${x + 4} L${x + 10} ${RING_RAIL.top} Z`} className="thread-machine" />
          <rect x={x - 10} y={RING_RAIL.bottom} width={20} height={54} rx={4} className="thread-machine" />
        </g>
      ))}
      <rect x={FRAME.from} y={RING_RAIL.top} width={FRAME.to - FRAME.from} height={RING_RAIL.bottom - RING_RAIL.top} rx={2} className="thread-machine" />
      <rect x={FRAME.from} y={304} width={FRAME.to - FRAME.from} height={8} rx={2} className="thread-machine" />
      <g className="thread-winds">
        <path d={POSITIONS.flatMap((x) => [248, 258, 268, 278].map((y) => `M${x - 8} ${y} H${x + 8}`)).join(" ")} />
      </g>

      {/* Yarn down from the rollers through the lappet to the ring; a broken end hangs from its cop. */}
      <g className="thread-twist">
        {POSITIONS.map((x) =>
          BROKEN.includes(x) ? (
            <path key={x} d={smooth([[x + 10, RING_RAIL.top], [x + 15, 219], [x + 11, 211], [x + 16, 202]])} />
          ) : (
            <path key={x} d={`M${x} ${NIP} V${LAPPET} Q${x + 16} 206 ${x + 10} ${RING_RAIL.top}`} />
          ),
        )}
      </g>
      {POSITIONS.map((x) => (
        <circle key={x} cx={x} cy={LAPPET} r={2} className="thread-machine" />
      ))}

      {/* The waste: fly and broken ends at the frame, then riding the line in tufts. */}
      <g className="thread-fibre">
        {fly().map((d) => (
          <path key={d} d={d} className="thread-waste" />
        ))}
        {carried([FRAME.from + 4, MID], [STEP - 24, MID], BORE, 22, seeded(5), 1.2).map((d) => (
          <path key={d} d={d} className="thread-waste" />
        ))}
        {tufts().map((d) => (
          <path key={d} d={d} className="thread-tuft" />
        ))}
      </g>

      {/* The transport fan: belt drive from its motor, the scroll, the wheel; the waste goes through it. */}
      <g className="thread-frame">
        <path d={`M476 238 V268 M524 236 V268 M${FAN.outlet} ${MID - BORE - 4} V${MID + BORE + 4}`} />
        <path d={`M${FAN.outlet} ${MID - BORE} H${PRE.from - 42} M${FAN.outlet} ${MID + BORE} H${PRE.from - 42}`} />
      </g>
      <path d={guard} className="thread-machine" />
      <rect x={562} y={236} width={46} height={32} rx={5} className="thread-machine" />
      <rect x={448} y={268} width={166} height={7} rx={2} className="thread-machine" />
      <path d={volute} className="thread-machine" />
      <g className="thread-frame">
        <path d={blades.join(" ")} />
        <path d={`M${FAN.x - 15} ${FAN.y} a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0`} />
      </g>
      <circle cx={FAN.x} cy={FAN.y} r={5} className="thread-machine" />

      {/* The pre-filter: the waste matted on its turning disc, the nozzle across the top lifting it off. */}
      <g className="thread-frame">
        <path
          d={`M${PRE.from - 42} ${MID - BORE} L${PRE.from} ${PRE.top + 12} M${PRE.from - 42} ${MID + BORE} L${PRE.from} ${PRE.bottom - 12} M${PRE.to} ${PRE.top + 12} L${PRE.to + 42} ${MID - BORE} M${PRE.to} ${PRE.bottom - 12} L${PRE.to + 42} ${MID + BORE}`}
        />
        <rect x={PRE.from} y={PRE.top} width={PRE.to - PRE.from} height={PRE.bottom - PRE.top} rx={3} />
        <rect x={PRE.from + 8} y={PRE.top + 8} width={PRE.to - PRE.from - 16} height={PRE.bottom - PRE.top - 16} rx={2} />
      </g>
      <circle cx={PRE.x} cy={MID} r={PRE.radius} className="thread-machine" />
      <g className="thread-frame">
        <path d={spokes} />
        <path d={`M${PRE.x - PRE.radius + 6} ${MID} a${PRE.radius - 6} ${PRE.radius - 6} 0 1 0 ${2 * (PRE.radius - 6)} 0 a${PRE.radius - 6} ${PRE.radius - 6} 0 1 0 ${-2 * (PRE.radius - 6)} 0`} />
      </g>
      <g className="thread-fibre">
        {mat().map((d) => (
          <path key={d} d={d} className="thread-tuft" />
        ))}
      </g>
      <path d={`M${PRE.x} ${MID - 11} L${PRE.x + 34} ${MID - 7} M${PRE.x} ${MID + 11} L${PRE.x + 34} ${MID + 7}`} className="thread-frame" />
      <circle cx={PRE.x} cy={MID} r={11} className="thread-machine" />
      <circle cx={PRE.x + 34} cy={MID} r={7} className="thread-machine" />
      <rect x={PRE.x - FIBRE_BORE} y={60} width={FIBRE_BORE * 2} height={MID - 13 - 60} rx={2} className="thread-machine" />

      {/* The fine filter: the drum the dust settles on, the nozzle under it, the clean air leaving. */}
      <g className="thread-frame">
        <path d={`M${PRE.to + 42} ${MID - BORE} H${FINE.from} M${PRE.to + 42} ${MID + BORE} H${FINE.from}`} />
        <rect x={FINE.from} y={FINE.top} width={FINE.to - FINE.from} height={FINE.bottom - FINE.top} rx={3} />
        <path d={`M${DRUM.to} ${FINE.top} V${DRUM.top} M${DRUM.to} ${DRUM.bottom} V${FINE.bottom}`} />
        <path d={`M${FINE.to} ${MID - BORE} H${FINE.to + 26} M${FINE.to} ${MID + BORE} H${FINE.to + 26}`} />
        <path d={`M${station(3) - 6} 214 V${FINE.bottom + 4} M${station(3) + 6} 214 V${FINE.bottom + 4}`} />
      </g>
      <rect x={DRUM.from} y={DRUM.top} width={DRUM.to - DRUM.from} height={DRUM.bottom - DRUM.top} className="thread-machine" />
      <path d={`M${DRUM.from + 4} ${DRUM.top + 4} H${DRUM.to - 2} M${DRUM.from + 4} ${DRUM.bottom - 4} H${DRUM.to - 2}`} className="thread-screen" />
      {/* Its rings, curving round it; its closed end toward the incoming air. */}
      <g className="thread-frame">
        <path
          d={[1066, 1102, 1138, 1174]
            .map((x) => `M${x} ${DRUM.top} a10 ${(DRUM.bottom - DRUM.top) / 2} 0 0 1 0 ${DRUM.bottom - DRUM.top}`)
            .join(" ")}
        />
      </g>
      <ellipse cx={DRUM.from} cy={MID} rx={10} ry={(DRUM.bottom - DRUM.top) / 2} className="thread-machine" />
      <ellipse cx={DRUM.from} cy={MID} rx={6} ry={(DRUM.bottom - DRUM.top) / 2 - 6} className="thread-screen" />
      <rect x={DRUM.from + 6} y={DRUM.bottom + 3} width={DRUM.to - DRUM.from - 12} height={7} rx={2} className="thread-machine" />
      {dust().map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} className="thread-speck" />
      ))}
      <path d={`M${FINE.to + 24} ${MID - 7} l7 7 l-7 7`} className="thread-arrow" />

      {/* The fibre line: the waste lifted off the disc, carried over to the compactor. */}
      <g className="thread-fibre">
        {[
          ...carried([PRE.x, 58], [PRE.x, 34], FIBRE_BORE, 3, seeded(37)),
          ...carried([PRE.x + 18, 24], [1352, 24], FIBRE_BORE, 26, seeded(41)),
          ...carried([1372, 44], [1372, 80], FIBRE_BORE, 3, seeded(43)),
        ].map((d) => (
          <path key={d} d={d} className="thread-tuft" />
        ))}
      </g>

      {/* The compactor: drive on top, the inlet head, the barrel its screw packs the waste down. */}
      <rect x={COMPACTOR.x - 12} y={36} width={24} height={24} rx={3} className="thread-machine" />
      <rect x={COMPACTOR.x - 18} y={60} width={36} height={head.top - 60} rx={2} className="thread-machine" />
      <path
        d={`M${COMPACTOR.x - head.half} ${head.top} H${COMPACTOR.x + head.half} V${head.bottom} L${COMPACTOR.x + barrel.half} ${barrel.top} V${barrel.bottom} L${COMPACTOR.x + OUTLET.half} ${OUTLET.top} V${OUTLET.bottom} H${COMPACTOR.x - OUTLET.half} V${OUTLET.top} L${COMPACTOR.x - barrel.half} ${barrel.bottom} V${barrel.top} L${COMPACTOR.x - head.half} ${head.bottom} Z`}
        className="thread-machine"
      />
      <g className="thread-fibre">
        {loose.map((d) => (
          <path key={d} d={d} className="thread-tuft" />
        ))}
      </g>
      <g className="thread-winds">
        {packed.map((d) => (
          <path key={d} d={d} />
        ))}
        <path d={Array.from({ length: 4 }, (_, k) => `M${COMPACTOR.x - OUTLET.half + 3} ${OUTLET.top + 2 + k * 3} H${COMPACTOR.x + OUTLET.half - 3}`).join(" ")} />
      </g>
      <g className="thread-frame">
        <path d={`M${COMPACTOR.x} ${head.top} V${barrel.bottom - 2}`} />
        <path
          d={Array.from({ length: 6 }, (_, k) => {
            const y = barrel.top + 6 + k * 14;
            return `M${COMPACTOR.x - barrel.half + 2} ${y + 7} L${COMPACTOR.x + barrel.half - 2} ${y}`;
          }).join(" ")}
        />
        <path d={`M${COMPACTOR.x - head.half} ${head.bottom} H${COMPACTOR.x + head.half}`} />
      </g>

      {/* The waste, compacted for collection. */}
      <rect x={BLOCK.from} y={BLOCK.top} width={BLOCK.to - BLOCK.from} height={BLOCK.bottom - BLOCK.top} rx={2} className="thread-machine" />
      <g className="thread-winds">
        <path
          d={Array.from({ length: 6 }, (_, k) => `M${BLOCK.from + 5} ${BLOCK.top + 5 + k * 5} H${BLOCK.to - 5}`).join(" ")}
        />
      </g>
      <g className="thread-frame">
        <path d={[1418, 1440, 1462].map((x) => `M${x} ${BLOCK.top} V${BLOCK.bottom}`).join(" ")} />
      </g>
    </svg>
  );
}
