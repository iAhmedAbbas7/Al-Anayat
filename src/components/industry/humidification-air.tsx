import { deg, round1 as r, smoothstep, TAU } from "@/lib/math";
import { line, polar, smooth, type Point } from "@/lib/path";
import { seeded } from "@/lib/random";

import { stations } from "./drawing";
import { AirStream, StageBounds } from "./drawing-parts";

const STAGES = 5;
const station = stations(STAGES);

const MID = 136;
const CASING = { from: 160, to: 1000, top: 56, bottom: 216 };
const TANK = { from: 330, to: 950, water: 246, floor: 280 };
const HEADERS = [430, 550];
const NOZZLES = [74, 96, 118, 140, 162, 184];
const MANIFOLD = 292;
const PUMP = { x: 480, y: 314, radius: 10 };
const SUCTION = 620;
const ELIMINATOR = { from: 782, to: 818 };
const FAN = { from: 1050, to: 1190, top: 84, bottom: 188, hub: 1100 };
const DUCT = { left: 1210, right: 1250, top: 24, bottom: 48, end: 1592 };
const OUTLETS = [1360, 1440, 1520];
const SPRAYS = HEADERS[0] - 20;

function streams() {
  const random = seeded(19);
  const lanes = 7;
  return Array.from({ length: lanes }, (_, k) => {
    const v = (k - (lanes - 1) / 2) * 21;
    const wave = 64 + random() * 40;
    const phase = random() * TAU;
    const at = (u: number): Point => {
      const rough =
        u < CASING.from
          ? 1
          : u < HEADERS[0]
            ? 1 - (0.8 * (u - CASING.from)) / (HEADERS[0] - CASING.from)
            : u < ELIMINATOR.from
              ? 0.2 * (1 - (u - HEADERS[0]) / (ELIMINATOR.from - HEADERS[0]))
              : 0;
      const squeeze = 1 - 0.34 * smoothstep((u - CASING.to) / (FAN.from - CASING.to));
      return [u, MID + v * squeeze + rough * 6 * Math.sin((u / wave) * TAU + phase)];
    };
    const span = (from: number, to: number) => {
      const points: Point[] = [];
      for (let u = from; u < to; u += 6) points.push(at(u));
      points.push(at(to));
      return line(points);
    };
    return {
      dry: span(4, SPRAYS),
      mist: span(SPRAYS, ELIMINATOR.from - 2),
      washed: span(ELIMINATOR.to + 2, FAN.hub - 8),
    };
  });
}

function dust() {
  const random = seeded(29);
  const air = Array.from({ length: 30 }, (): Point => [
    r(6 + Math.pow(random(), 1.6) * (SPRAYS - 10)),
    r(MID - 70 + random() * 140),
  ]);
  const settled = Array.from({ length: 12 }, (): Point => [
    r(TANK.from + 14 + random() * (TANK.to - TANK.from - 28)),
    r(TANK.floor - 4 - random() * 9),
  ]);
  return { air, settled };
}

function sprays() {
  const random = seeded(37);
  const jets: string[] = [];
  const drops: Point[] = [];
  for (const x of HEADERS) {
    for (const y of NOZZLES) {
      const [tx, ty]: Point = [x - 8, y];
      for (const angle of [-32, -16, 0, 16, 32]) {
        jets.push(
          line([
            polar(tx, ty, 2, deg(180 + angle)),
            polar(tx, ty, 12 + random() * 8, deg(180 + angle)),
          ]),
        );
      }
      for (let k = 0; k < 4; k++)
        drops.push(polar(tx, ty, 12 + random() * 16, deg(180 + (random() - 0.5) * 72)));
    }
  }
  for (let k = 0; k < 18; k++) drops.push([SPRAYS - 18 + random() * 210, 198 + random() * 42]);
  for (let k = 0; k < 6; k++) drops.push([ELIMINATOR.from - 5 + random() * 3, 70 + random() * 136]);
  for (let k = 0; k < 5; k++)
    drops.push([ELIMINATOR.from + 4 + random() * 28, 222 + random() * 18]);
  return { jets: jets.join(" "), drops: drops.map(([x, y]): Point => [r(x), r(y)]) };
}

export function HumidificationAir() {
  const lanes = streams();
  const { air: specks, settled } = dust();
  const { jets, drops } = sprays();
  const louvres = Array.from(
    { length: 10 },
    (_, k) => `M${CASING.from - 6} ${CASING.top + 6 + k * 15} l12 8`,
  ).join(" ");
  const eliminator = [4, 13, 22, 31]
    .map((offset) =>
      line(
        Array.from(
          { length: Math.floor((CASING.bottom - CASING.top - 4) / 8) + 1 },
          (_, k): Point => [ELIMINATOR.from + offset + (k % 2 ? 4 : 0), CASING.top + 2 + k * 8],
        ),
      ),
    )
    .join(" ");
  const surface = `M${TANK.from + 4} ${TANK.water} ${Array.from({ length: Math.floor((TANK.to - TANK.from - 8) / 12) }, () => "q3 -2.4 6 0 q3 2.4 6 0").join(" ")}`;
  const riser = (DUCT.left + DUCT.right) / 2;
  const air = `M0 ${MID} H${riser} V${(DUCT.top + DUCT.bottom) / 2} H${DUCT.end - 6}`;
  const spreads = OUTLETS.flatMap((x) =>
    [-1, 1].flatMap((side) => [
      smooth([
        [x + side * 6, DUCT.bottom + 9],
        [x + side * 12, 120],
        [x + side * 26, 196],
        [x + side * 34, 248],
      ]),
      smooth([
        [x + side * 3, DUCT.bottom + 9],
        [x + side * 6, 130],
        [x + side * 12, 200],
        [x + side * 16, 248],
      ]),
    ]),
  );

  return (
    <>
      <StageBounds stages={STAGES} />

      <AirStream d={air} flow="9s" />

      {lanes.map(({ dry, mist, washed }) => (
        <g key={dry}>
          <path d={dry} className="thread-stream" />
          <path d={mist} className="thread-mist" />
          <path d={washed} className="thread-washed" />
        </g>
      ))}
      {specks.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} className="thread-speck" />
      ))}

      <g className="thread-frame">
        <path
          d={`M${CASING.from} 30 V${CASING.top} H${CASING.to} M${CASING.from} 290 V${CASING.bottom} H${TANK.from} M${TANK.to} ${CASING.bottom} H${CASING.to} ${louvres}`}
        />
      </g>
      <path d={`M290 ${CASING.top + 6} V${CASING.bottom - 6}`} className="thread-screen" />

      <path
        d={`M${TANK.from} ${CASING.bottom} V${TANK.floor} H${TANK.to} V${CASING.bottom}`}
        className="thread-machine"
      />
      <rect
        x={TANK.from + 1}
        y={TANK.water}
        width={TANK.to - TANK.from - 2}
        height={TANK.floor - TANK.water - 1}
        className="thread-light"
      />
      <path d={surface} className="thread-water" />
      {settled.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} className="thread-speck" />
      ))}

      <path d={jets} strokeDasharray="1 2.6" strokeLinecap="round" className="thread-water" />
      {drops.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} className="thread-drop" />
      ))}

      <g className="thread-frame">
        <path
          d={`M${SUCTION + 3} ${TANK.floor} V${PUMP.y + 3} H${PUMP.x + PUMP.radius - 1} M${SUCTION - 3} ${TANK.floor} V${PUMP.y - 3} H${PUMP.x + PUMP.radius - 1}`}
        />
        <path d={`M${PUMP.x - 44} ${PUMP.y + 14} H${PUMP.x + 14}`} />
        <path
          d={HEADERS.flatMap((x) => NOZZLES.map((y) => `M${x - 3} ${y} H${x - 8}`)).join(" ")}
        />
      </g>
      {HEADERS.map((x) => (
        <rect
          key={x}
          x={x - 3}
          y={CASING.top + 10}
          width={6}
          height={MANIFOLD - CASING.top - 8}
          rx={2}
          className="thread-machine"
        />
      ))}
      <rect
        x={HEADERS[0] - 6}
        y={MANIFOLD - 4}
        width={HEADERS[1] - HEADERS[0] + 12}
        height={8}
        rx={4}
        className="thread-machine"
      />
      <rect
        x={PUMP.x - 3}
        y={MANIFOLD + 4}
        width={6}
        height={PUMP.y - PUMP.radius - MANIFOLD - 3}
        className="thread-machine"
      />
      <circle cx={PUMP.x} cy={PUMP.y} r={PUMP.radius} className="thread-machine" />
      <rect
        x={PUMP.x - 42}
        y={PUMP.y - 7}
        width={28}
        height={14}
        rx={3}
        className="thread-machine"
      />
      <path d={`M${PUMP.x - 14} ${PUMP.y} H${PUMP.x - PUMP.radius}`} className="thread-frame" />

      <rect
        x={ELIMINATOR.from}
        y={CASING.top}
        width={ELIMINATOR.to - ELIMINATOR.from}
        height={CASING.bottom - CASING.top}
        className="thread-machine"
      />
      <g className="thread-frame">
        <path d={eliminator} />
      </g>

      <g className="thread-frame">
        <path
          d={`M${CASING.to} ${CASING.top} L${FAN.from} ${FAN.top} H${FAN.to} M${CASING.to} ${CASING.bottom} L${FAN.from} ${FAN.bottom} H${FAN.to}`}
        />
        <path
          d={`M${FAN.hub + 16} ${MID} H1128 M1146 ${MID - 13} V${FAN.top} M1146 ${MID + 13} V${FAN.bottom}`}
        />
        <path d={`M1072 ${FAN.bottom} V204 M1168 ${FAN.bottom} V204 M1062 204 H1178`} />
        <path
          d={`M${FAN.to} ${FAN.top} H${DUCT.left} V${DUCT.top} H${DUCT.end} V${DUCT.bottom} H${DUCT.right} V${FAN.bottom} H${FAN.to}`}
        />
      </g>
      <path
        d={`M${FAN.hub + 4} ${MID - 12} H${FAN.hub + 16} V${MID + 12} H${FAN.hub + 4} Q${FAN.hub - 8} ${MID + 12} ${FAN.hub - 8} ${MID} Q${FAN.hub - 8} ${MID - 12} ${FAN.hub + 4} ${MID - 12} Z`}
        className="thread-machine"
      />
      <path
        d={`M${FAN.hub} ${MID - 12} L${FAN.hub + 5} ${FAN.top + 6} L${FAN.hub + 13} ${FAN.top + 6} L${FAN.hub + 12} ${MID - 12} Z M${FAN.hub} ${MID + 12} L${FAN.hub - 6} ${FAN.bottom - 6} L${FAN.hub + 2} ${FAN.bottom - 6} L${FAN.hub + 12} ${MID + 12} Z`}
        className="thread-machine"
      />
      <rect x={1128} y={MID - 13} width={36} height={26} rx={4} className="thread-machine" />

      {OUTLETS.map((x) => (
        <path
          key={x}
          d={`M${x - 11} ${DUCT.bottom} H${x + 11} L${x + 7} ${DUCT.bottom + 8} H${x - 7} Z`}
          className="thread-machine"
        />
      ))}
      {spreads.map((d) => (
        <path key={d} d={d} className="thread-washed" />
      ))}
      {OUTLETS.map((x) => {
        const d = `M${x} ${DUCT.bottom + 10} V250`;
        return (
          <g key={x}>
            <AirStream d={d} flow="5s" />
          </g>
        );
      })}
      {OUTLETS.map((x) => (
        <g key={x}>
          <rect x={x - 32} y={262} width={64} height={38} rx={3} className="thread-machine" />
          <g className="thread-frame">
            <path
              d={Array.from({ length: 9 }, (_, k) => `M${r(x - 26 + k * 6.5)} 262 V255`).join(" ")}
            />
          </g>
        </g>
      ))}

      {[
        { x: station(1), from: 200 },
        { x: station(2), from: CASING.bottom + 4 },
      ].map(({ x, from }) => {
        const d = `M${x} ${from} V${TANK.water - 4}`;
        return (
          <g key={x}>
            <AirStream d={d} flow="4s" />
            <path d={`M${x - 6} ${TANK.water - 10} l6 7 l6 -7`} className="thread-arrow" />
          </g>
        );
      })}
    </>
  );
}
