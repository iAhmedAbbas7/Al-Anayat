import { deg, round1 as r, TAU } from "@/lib/math";
import { arc, line, polar, scallop, smooth, type Point } from "@/lib/path";
import { seeded } from "@/lib/random";

import { stations } from "./drawing";
import { AirStream, BoxRect, StageBounds } from "./drawing-parts";

const MID = 150;
const STAGES = 5;
const station = stations(STAGES);

const BORE = 11;
const TELESCOPE = { u: 130, mouth: 216, bend: 20 };
const CLEANER = { from: 400, to: 560 };
const CYLINDERS = [424, 452, 480, 508, 536];
const CYLINDER_Y = 154;
const GIN = { from: 720, to: 880, top: 92, bottom: 232 };
const ROLL = { u: 772, radius: 21 };
const SAW = { u: 822, v: 160, radius: 30 };
const LINT_CLEANER = { from: 1060, to: 1180 };
const LINT_SAW = { u: 1124, v: 160, radius: 22 };
const CONDENSER = { from: 1370, to: 1440, top: 104, bottom: 186 };
const DRUM = { u: 1405, v: 145, radius: 24 };
const EXHAUST = 34;
const PRESS = { from: 1458, to: 1538, top: 226, bottom: 312 };
const BALE = { from: 1550, to: 1596, top: 262, bottom: 312 };

interface Lock {
  readonly d: string;
  readonly seeds: readonly { x: number; y: number; turn: number }[];
}

function lock(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  random: () => number,
  seeds = 2,
): Lock {
  const lobes = 6 + Math.floor(random() * 2);
  const start = random() * TAU;
  const points = Array.from({ length: lobes }, (_, k): Point => {
    const reach = 0.84 + random() * 0.16;
    const [x, y] = polar(0, 0, reach, start + (TAU * k) / lobes);
    return [cx + x * rx, cy + y * ry];
  });
  return {
    d: scallop(points, true),
    seeds: Array.from({ length: seeds }, () => {
      const [x, y] = polar(0, 0, random() * 0.45, random() * TAU);
      return { x: r(cx + x * rx), y: r(cy + y * ry), turn: Math.round(random() * 180) };
    }),
  };
}

function trash(
  random: () => number,
  u: readonly [number, number],
  y: readonly [number, number],
  specks: number,
  sticks: number,
) {
  const spot = (): Point => [u[0] + random() * (u[1] - u[0]), y[0] + random() * (y[1] - y[0])];
  return {
    specks: Array.from({ length: specks }, spot),
    sticks: Array.from({ length: sticks }, () => {
      const [x, yy] = spot();
      const half = 2.5 + random() * 2;
      const angle = random() * Math.PI;
      return line([polar(x, yy, half, angle + Math.PI), polar(x, yy, half, angle)]);
    }),
  };
}

function seedCotton() {
  const random = seeded(23);
  const heap = [
    { y: 286, us: [36, 66, 96, 126, 156, 186, 216] },
    { y: 265, us: [51, 81, 111, 141, 171, 201] },
    { y: 245, us: [82, 112, 142, 172] },
  ].flatMap(({ y, us }) =>
    us.map((u) => lock(u + (random() - 0.5) * 5, y + (random() - 0.5) * 4, 16, 12.5, random)),
  );
  const riding = [
    lock(TELESCOPE.u, 196, 7, 6.5, random),
    ...[192, 252, 316, 372].map((u) => lock(u, MID + (random() - 0.5) * 3, 7.5, 6.5, random)),
  ];
  const cleaning = [lock(438, 137, 9, 7, random), lock(496, 135, 9, 7, random)];
  const cleaned = [604, 664].map((u) => lock(u, MID + (random() - 0.5) * 3, 7.5, 6.5, random));
  const dirt = [
    trash(random, [30, 222], [238, 296], 9, 3),
    trash(random, [168, 390], [MID - 6, MID + 6], 5, 2),
    trash(random, [446, 514], [176, 202], 6, 2),
  ];
  return {
    locks: [...heap, ...riding, ...cleaning, ...cleaned],
    specks: dirt.flatMap(({ specks }) => specks),
    sticks: dirt.flatMap(({ sticks }) => sticks),
  };
}

function saw(cx: number, cy: number, radius: number, teeth: number) {
  const points: Point[] = [];
  for (let k = 0; k < teeth; k++) {
    points.push(
      polar(cx, cy, radius, (TAU * k) / teeth),
      polar(cx, cy, radius + 3.5, (TAU * (k + 1)) / teeth),
    );
  }
  return `${line(points)} Z`;
}

function lint(from: number, to: number, seed: number, wave: number) {
  const random = seeded(seed);
  const lanes = 7;
  const fibres: string[] = [];
  for (let j = 0; j < lanes; j++) {
    const lane = MID - BORE + 3 + ((2 * BORE - 6) * j) / (lanes - 1);
    let u = from + random() * 16;
    while (u < to - 12) {
      const end = Math.min(to - 2, u + 30 + random() * 46);
      const phase = random() * TAU;
      const drift = (random() - 0.5) * 2;
      const points: Point[] = [];
      for (let x = u; x <= end; x += 4) {
        points.push([x, lane + (drift * (x - u)) / (end - u) + Math.sin(x / 6 + phase) * wave]);
      }
      fibres.push(line(points));
      u = end + 6 + random() * 14;
    }
  }
  return fibres;
}

function motes() {
  const random = seeded(31);
  const pieces = Array.from({ length: 2 }, (_, k) => {
    let [x, y] = [1104 + k * 22 + random() * 8, 188 + random() * 6];
    let heading = random() * TAU;
    const points: Point[] = [[x, y]];
    for (let step = 0; step < 4; step++) {
      heading += (random() - 0.5) * 2;
      x += Math.cos(heading) * 4;
      y += Math.sin(heading) * 4;
      points.push([x, y]);
    }
    return smooth(points);
  });
  return { pieces, specks: trash(random, [1100, 1146], [190, 204], 5, 0).specks };
}

export function GinningCotton() {
  const { u: tu, mouth, bend } = TELESCOPE;
  const { locks, specks, sticks } = seedCotton();
  const lintMotes = motes();
  const roll = lock(ROLL.u, MID, ROLL.radius, ROLL.radius, seeded(41), 5);
  const air = `M${tu} ${mouth + 10} V${MID + bend} A${bend} ${bend} 0 0 1 ${tu + bend} ${MID} H${DRUM.u} V${EXHAUST - 4}`;
  const pipes = [
    `M${tu - BORE} ${mouth} V${MID + bend} A${bend + BORE} ${bend + BORE} 0 0 1 ${tu + bend} ${MID - BORE} H${CLEANER.from}`,
    `M${tu + BORE} ${mouth} V${MID + bend} A${bend - BORE} ${bend - BORE} 0 0 1 ${tu + bend} ${MID + BORE} H${CLEANER.from}`,
    `M${tu - BORE} ${mouth} l-6 10 M${tu + BORE} ${mouth} l6 10`,
    ...[
      [CLEANER.to, GIN.from],
      [GIN.to, LINT_CLEANER.from],
      [LINT_CLEANER.to, CONDENSER.from],
    ].map(([a, b]) => `M${a} ${MID - BORE} H${b} M${a} ${MID + BORE} H${b}`),
    `M${DRUM.u - BORE} ${CONDENSER.top} V${EXHAUST} M${DRUM.u + BORE} ${CONDENSER.top} V${EXHAUST}`,
  ].join(" ");
  const spikes = CYLINDERS.flatMap((u) =>
    Array.from({ length: 8 }, (_, k) => {
      const angle = (TAU * (k + 0.5)) / 8;
      return line([polar(u, CYLINDER_Y, 9, angle), polar(u, CYLINDER_Y, 13, angle)]);
    }),
  ).join(" ");
  const doffed = [-50, -38, -26, -14, -2, 10].map((angle, k) => {
    const [x, y] = polar(SAW.u, SAW.v, SAW.radius + 4, deg(angle));
    return smooth([
      [x, y],
      [(x + GIN.to) / 2, (y + MID - 8 + k * 3.2) / 2 + Math.sin(k) * 2],
      [GIN.to, MID - 8 + k * 3.2],
    ]);
  });
  const fallingSeeds = [
    { x: 766, y: 240, turn: 20 },
    { x: 781, y: 246, turn: 110 },
    { x: 771, y: 253, turn: 60 },
    { x: 786, y: 238, turn: 150 },
  ];
  const chute = (offset: number) =>
    line([
      [1398 + offset, CONDENSER.bottom],
      [1458 + offset, PRESS.top],
    ]);

  return (
    <>
      <StageBounds stages={STAGES} />

      <AirStream d={air} flow="5s" />

      {[station(1), station(3)].map((x) => {
        const d = `M${x} 210 V328`;
        return (
          <g key={x}>
            <AirStream d={d} flow="6s" />
            <path d={`M${x - 6} 322 l6 7 l6 -7`} className="thread-arrow" />
          </g>
        );
      })}

      <g className="thread-frame">
        <path d={pipes} />
      </g>

      <path
        d={`M${CLEANER.from} 108 H${CLEANER.to} V186 L506 206 H454 L${CLEANER.from} 186 Z`}
        className="thread-machine"
      />
      <BoxRect box={GIN} rx={8} className="thread-machine" />
      <path
        d={`M${LINT_CLEANER.from} 112 H${LINT_CLEANER.to} V186 L1146 206 H1094 L${LINT_CLEANER.from} 186 Z`}
        className="thread-machine"
      />
      <BoxRect box={CONDENSER} rx={8} className="thread-machine" />

      {CYLINDERS.map((u) => (
        <circle key={u} cx={u} cy={CYLINDER_Y} r={9} className="thread-machine" />
      ))}
      <g className="thread-frame">
        <path d={spikes} />
      </g>
      {CYLINDERS.map((u) => (
        <path key={u} d={arc(u, CYLINDER_Y, 16, deg(25), deg(155))} className="thread-screen" />
      ))}

      {[...locks, roll].map(({ d, seeds }) => (
        <g key={d}>
          <path d={d} className="thread-lock" />
          {seeds.map(({ x, y, turn }) => (
            <ellipse
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              rx={2.3}
              ry={1.4}
              transform={`rotate(${turn} ${x} ${y})`}
              className="thread-seed"
            />
          ))}
        </g>
      ))}
      <g className="thread-fibre">
        {sticks.map((d) => (
          <path key={d} d={d} className="thread-waste" />
        ))}
        {lintMotes.pieces.map((d) => (
          <path key={d} d={d} className="thread-waste" />
        ))}
      </g>
      {[...specks, ...lintMotes.specks].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} className="thread-speck" />
      ))}

      <path d={saw(SAW.u, SAW.v, SAW.radius, 44)} className="thread-machine" />
      <g className="thread-frame">
        <path d={arc(SAW.u, SAW.v, 36, deg(150), deg(235))} />
      </g>
      <rect x={736} y={262} width={128} height={16} rx={3} className="thread-machine" />
      <g className="thread-frame">
        <path d={Array.from({ length: 11 }, (_, k) => `M${742 + k * 11} 264 l6 12`).join(" ")} />
      </g>
      {fallingSeeds.map(({ x, y, turn }) => (
        <ellipse
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          rx={2.6}
          ry={1.6}
          transform={`rotate(${turn} ${x} ${y})`}
          className="thread-seed"
        />
      ))}

      <circle cx={1084} cy={143} r={6} className="thread-machine" />
      <circle cx={1084} cy={157} r={6} className="thread-machine" />
      <path d={saw(LINT_SAW.u, LINT_SAW.v, LINT_SAW.radius, 34)} className="thread-machine" />
      <g className="thread-frame">
        <path
          d={[40, 62, 84, 106, 128]
            .map((angle) =>
              line([
                polar(LINT_SAW.u, LINT_SAW.v, 27, deg(angle)),
                polar(LINT_SAW.u, LINT_SAW.v, 32, deg(angle)),
              ]),
            )
            .join(" ")}
        />
      </g>

      <circle cx={DRUM.u} cy={DRUM.v} r={DRUM.radius} className="thread-machine" />
      <circle cx={DRUM.u} cy={DRUM.v} r={DRUM.radius - 4} className="thread-screen" />
      <g className="thread-frame">
        <path d={`${chute(0)} ${chute(28)}`} />
      </g>

      <g className="thread-fibre">
        {[
          ...doffed,
          ...lint(GIN.to, LINT_CLEANER.from, 5, 1.4),
          ...lint(LINT_CLEANER.to, CONDENSER.from, 9, 0.5),
        ].map((d) => (
          <path key={d} d={d} />
        ))}
        {[-4, -2, 0, 2, 4].map((offset) => (
          <path
            key={offset}
            d={smooth([
              [LINT_CLEANER.from, MID + offset * 1.2],
              [1072, MID + offset * 0.6],
              [1084, MID],
            ])}
          />
        ))}
        {[26, 27.5].map((radius) => (
          <path key={radius} d={arc(LINT_SAW.u, LINT_SAW.v, radius, deg(200), deg(330))} />
        ))}
        {[-3, 0, 3].map((offset) => (
          <path
            key={offset}
            d={line([
              [1147, MID - 3 + offset],
              [LINT_CLEANER.to, MID + offset * 1.6],
            ])}
          />
        ))}
        {[25.5, 27, 28.5].map((radius) => (
          <path key={radius} d={arc(DRUM.u, DRUM.v, radius, deg(95), deg(205))} />
        ))}
        {[6, 13, 20].map((offset) => (
          <path key={offset} d={chute(offset)} />
        ))}
      </g>

      <g className="thread-frame">
        <path d={`M1532 ${PRESS.top} V156`} />
      </g>
      <BoxRect box={PRESS} rx={3} className="thread-machine" />
      <rect x={1478} y={148} width={60} height={8} rx={2} className="thread-machine" />
      <rect x={1486} y={156} width={24} height={30} rx={2} className="thread-machine" />
      <g className="thread-frame">
        <path d="M1498 186 V234" />
      </g>
      <rect x={1466} y={234} width={64} height={7} rx={1.5} className="thread-machine" />
      <BoxRect box={BALE} rx={2} className="thread-machine" />
      <g className="thread-winds">
        <path
          d={Array.from(
            { length: 9 },
            (_, k) => `M${PRESS.from + 6} ${250 + k * 7} H${PRESS.to - 6}`,
          ).join(" ")}
        />
      </g>
      <g className="thread-frame">
        <path d={[1559, 1573, 1587].map((x) => `M${x} ${BALE.top} V${BALE.bottom}`).join(" ")} />
      </g>

      <path d={`M${DRUM.u - 6} ${EXHAUST + 4} l6 -7 l6 7`} className="thread-arrow" />
    </>
  );
}
