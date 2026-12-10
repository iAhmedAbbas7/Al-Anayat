import { deg, round1 as r } from "@/lib/math";

import { fanBlades, millSlice, type MillBox, type MillDrawing } from "./mill";
import { BoxRect } from "./drawing-parts";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 404 };

const DEPARTMENTS = [
  { label: "Ring spinning", from: 20, to: 360 },
  { label: "Waste room", from: 360, to: 1180 },
] as const;

const TEETH = [20, 105, 190, 275];
const FRAMES = [80, 180, 280];
const LINE = { from: 64, to: 410, y: 393 };
const MID = 322;
const TRANSPORT_FAN = { x: 450, y: 344 };
const PRE_FILTER = { from: 522, to: 628, top: 268, bottom: 376, x: 575, radius: 44 };
const PACKAGE = { from: 660, to: 900, top: 214, bottom: 380 };
const DRUM = { from: 690, to: 850, radius: 46 };
const MAIN_FAN = { x: 934, y: MID };
const FIBRE = 126;
const SEPARATOR = { from: 1020, to: 1130, top: 146, bottom: 200, x: 1075 };
const COMPACTOR = 1075;

const slice = millSlice(VIEW);

export const wasteMill: MillDrawing = {
  view: VIEW,
  departments: DEPARTMENTS,
  dimension: { line: 452, label: 445 },
  wide: {
    opening: VIEW,
    extract: { x: 0, y: 200, width: 1000, height: 260 },
    filter: { x: 400, y: 150, width: 600, height: 300 },
    convey: { x: 500, y: 100, width: 700, height: 260 },
    compact: { x: 940, y: 196, width: 260, height: 190 },
  },
  narrow: {
    opening: [slice(0, 400), slice(800, 400)],
    extract: [slice(20), slice(300), slice(760)],
    filter: [slice(440), slice(640)],
    convey: [slice(480), slice(860)],
    compact: [{ x: 960, y: 180, width: 240, height: 220 }],
  },
  tags: [
    { zone: "extract", label: "Pneumafil suction", at: [110, 307], to: [124, 212] },
    { zone: "extract", label: "Waste line", at: [240, 398], to: [262, 420] },
    { zone: "extract", label: "Transport fan", at: [432, 326], to: [412, 236], align: "end" },
    { zone: "extract", label: "Radial fan", at: [934, 298], to: [950, 252] },
    { zone: "filter", label: "Pre-filter", at: [548, 290], to: [528, 250], align: "end" },
    { zone: "filter", label: "Package filter", at: [800, 240], to: [820, 190] },
    { zone: "convey", label: "Top suction", at: [575, 236], to: [598, 196] },
    { zone: "convey", label: "Fibre line", at: [720, 126], to: [744, 162] },
    { zone: "convey", label: "Fibre separator", at: [1024, 160], to: [1000, 150], align: "end" },
    { zone: "compact", label: "Fibre compactor", at: [1105, 240], to: [1124, 218] },
    { zone: "compact", label: "Compacted waste", at: [1095, 366], to: [1112, 340] },
  ],
};

function volute(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  end: number,
  width: number,
  length: number,
) {
  const [ux, uy] = [Math.cos(deg(end)), Math.sin(deg(end))];
  const [dx, dy] = [-uy, ux];
  const t = Math.sqrt(inner ** 2 - (outer - width) ** 2);
  const tongue = [cx + (outer - width) * ux + t * dx, cy + (outer - width) * uy + t * dy];
  let from = (Math.atan2(tongue[1] - cy, tongue[0] - cx) * 180) / Math.PI;
  while (from < end) from += 360;
  while (from > end + 360) from -= 360;
  const to = end + 360;
  const points: string[] = [];
  for (let a = from; a <= to; a += 8) {
    const radius = inner + ((outer - inner) * (a - from)) / (to - from);
    points.push(`${r(cx + Math.cos(deg(a)) * radius)} ${r(cy + Math.sin(deg(a)) * radius)}`);
  }
  const [ex, ey] = [cx + outer * ux, cy + outer * uy];
  return `M${points.join(" L")} L${r(ex)} ${r(ey)} L${r(ex + length * dx)} ${r(ey + length * dy)} L${r(ex + length * dx - width * ux)} ${r(ey + length * dy - width * uy)} L${r(tongue[0])} ${r(tongue[1])} Z`;
}

const pleats = (from: number, to: number, top: number, bottom: number) => {
  let d = `M${from} ${bottom}`;
  for (let x = from + 6, k = 1; x <= to; x += 6, k++) d += ` L${x} ${k % 2 ? top : bottom}`;
  return d;
};

export function WasteMill() {
  const spokes = Array.from({ length: 16 }, (_, k) => {
    const a = (2 * Math.PI * k) / 16;
    const { x, radius } = PRE_FILTER;
    return `M${r(x + Math.cos(a) * 9)} ${r(MID + Math.sin(a) * 9)} L${r(x + Math.cos(a) * (radius - 5))} ${r(MID + Math.sin(a) * (radius - 5))}`;
  }).join(" ");
  const drum = { top: MID - DRUM.radius, bottom: MID + DRUM.radius };

  return (
    <>
      <g className="mill-shell">
        <path d="M8 380 H1192" className="mill-ground" />
        <path d={`M20 380 V104 ${TEETH.map((x) => `L${x} 66 L${x + 85} 104`).join(" ")} V380`} />
        {TEETH.map((x) => (
          <path key={x} d={`M${x + 3} 71 V101`} className="mill-glass" />
        ))}
        <path d="M20 104 H360" className="mill-ceiling" />
        <path d={`M${LINE.from - 8} 384 V404 H${LINE.to + 12} V384`} />
        <path d="M360 104 H1180 V380" />
        <path d={`M${MAIN_FAN.x + 4} 384 V404 H1192`} />
      </g>

      <g className="mill-machine">
        {FRAMES.map((x) => (
          <g key={x}>
            <path d={`M${x - 20} 380 L${x - 14} 302 H${x + 14} L${x + 20} 380 Z`} />
            <path
              d={`M${x} 302 V250 M${x - 32} 254 H${x + 32} M${x - 14} 310 L${x - 36} 297 M${x + 14} 310 L${x + 36} 297 M${x - 19} 352 H${x - 36} M${x + 19} 352 H${x + 36}`}
            />
            {[-30, -18, 10, 22].map((dx) => (
              <rect key={dx} x={x + dx} y={258} width={8} height={22} rx={2} />
            ))}
            <rect x={x - 31} y={333} width={7} height={19} rx={2} />
            <rect x={x + 24} y={333} width={7} height={19} rx={2} />
          </g>
        ))}
      </g>

      <g data-z="extract">
        {FRAMES.map((x) => (
          <path key={x} d={`M${x - 4} 380 V388 M${x + 4} 380 V388`} className="mill-part-line" />
        ))}
        <rect
          x={LINE.from}
          y={LINE.y - 5}
          width={LINE.to - LINE.from}
          height={10}
          rx={3}
          className="mill-part"
        />
        <path
          d={`M${LINE.to - 6} 388 V338 H428 M${LINE.to + 6} 398 V350 H428`}
          className="mill-part-line"
        />
        {FRAMES.map((x) => (
          <g key={x}>
            <circle cx={x - 30} cy={307} r={4} className="mill-part" />
            <circle cx={x + 30} cy={307} r={4} className="mill-part" />
          </g>
        ))}
        <path
          d={`M${TRANSPORT_FAN.x} ${TRANSPORT_FAN.y} L492 362`}
          strokeWidth={9}
          strokeLinecap="round"
          className="mill-part-line"
        />
        <rect x={478} y={352} width={28} height={20} rx={3} className="mill-part" />
        <rect x={420} y={372} width={92} height={8} rx={1.5} className="mill-part" />
        <path
          d={volute(
            TRANSPORT_FAN.x,
            TRANSPORT_FAN.y,
            20,
            27,
            270,
            11,
            PRE_FILTER.from - TRANSPORT_FAN.x,
          )}
          className="mill-part"
        />
        <path d={fanBlades(TRANSPORT_FAN.x, TRANSPORT_FAN.y)} className="mill-part-line" />
        <path
          d={`M${PACKAGE.to} ${MID - 6} H${MAIN_FAN.x - 18} M${PACKAGE.to} ${MID + 6} H${MAIN_FAN.x - 18}`}
          className="mill-part-line"
        />
        <rect
          x={MAIN_FAN.x + 12}
          y={388}
          width={1192 - MAIN_FAN.x - 12}
          height={10}
          rx={3}
          className="mill-part"
        />
        <path
          d={volute(MAIN_FAN.x, MAIN_FAN.y, 18, 24, 0, 12, 388 - MAIN_FAN.y)}
          className="mill-part"
        />
        <path d={fanBlades(MAIN_FAN.x, MAIN_FAN.y)} className="mill-part-line" />
        {FRAMES.map((x) => (
          <path
            key={x}
            d={`M${x - 30} 311 Q${x - 30} 324 ${x} 326 M${x + 30} 311 Q${x + 30} 324 ${x} 326 M${x} 326 V${LINE.y}`}
            className="mill-flow"
          />
        ))}
        <path
          d={`M${LINE.from + 8} ${LINE.y} H${LINE.to} V${TRANSPORT_FAN.y} H${TRANSPORT_FAN.x} V${MID} H${PRE_FILTER.from}`}
          className="mill-flow"
        />
        <path
          d={`M${MAIN_FAN.x} ${MID} H${MAIN_FAN.x + 18} V${LINE.y} H1192`}
          className="mill-flow"
        />
      </g>

      <g data-z="filter">
        <path
          d={`M${PRE_FILTER.from + 8} ${PRE_FILTER.bottom} V380 M${PRE_FILTER.to - 8} ${PRE_FILTER.bottom} V380`}
          className="mill-part-line"
        />
        <BoxRect box={PRE_FILTER} rx={3} className="mill-part" />
        <circle cx={PRE_FILTER.x} cy={MID} r={PRE_FILTER.radius} className="mill-part-line" />
        <path d={spokes} className="mill-part-line" />
        <circle cx={PRE_FILTER.x} cy={MID} r={7} className="mill-part" />
        <path
          d={`M${PRE_FILTER.to} ${MID - 30} L${PACKAGE.from} ${MID - 44} M${PRE_FILTER.to} ${MID + 30} L${PACKAGE.from} ${MID + 44}`}
          className="mill-part-line"
        />
        <BoxRect box={PACKAGE} rx={4} className="mill-part" />
        <path d={pleats(PACKAGE.from + 14, PACKAGE.to - 14, 230, 246)} className="mill-part-line" />
        <path
          d={`M${DRUM.from} ${drum.top} H${DRUM.to} M${DRUM.from} ${drum.bottom} H${DRUM.to}`}
          className="mill-part-line"
        />
        <ellipse cx={DRUM.to} cy={MID} rx={9} ry={DRUM.radius} className="mill-part-line" />
        <ellipse cx={DRUM.from} cy={MID} rx={9} ry={DRUM.radius} className="mill-part" />
        <path
          d={[722, 754, 786, 818]
            .map((x) => `M${x} ${drum.top} a9 ${DRUM.radius} 0 0 1 0 ${2 * DRUM.radius}`)
            .join(" ")}
          strokeDasharray="2 3"
          className="mill-part-line"
        />
        <path d={`M${PRE_FILTER.from} ${MID} H${PACKAGE.to}`} className="mill-flow" />
      </g>

      <g data-z="convey">
        <path
          d={`M${PRE_FILTER.x - 5} ${PRE_FILTER.top} V${FIBRE + 16} Q${PRE_FILTER.x - 5} ${FIBRE - 6} ${PRE_FILTER.x + 16} ${FIBRE - 6} H${SEPARATOR.x - 16} Q${SEPARATOR.x + 5} ${FIBRE - 6} ${SEPARATOR.x + 5} ${FIBRE + 16} V${SEPARATOR.top} M${PRE_FILTER.x + 5} ${PRE_FILTER.top} V${FIBRE + 16} Q${PRE_FILTER.x + 5} ${FIBRE + 6} ${PRE_FILTER.x + 16} ${FIBRE + 6} H${SEPARATOR.x - 16} Q${SEPARATOR.x - 5} ${FIBRE + 6} ${SEPARATOR.x - 5} ${FIBRE + 16} V${SEPARATOR.top}`}
          className="mill-part-line"
        />
        <rect
          x={PRE_FILTER.x - 4}
          y={PRE_FILTER.top + 6}
          width={8}
          height={MID - 9 - PRE_FILTER.top - 6}
          rx={2}
          className="mill-part"
        />
        <BoxRect box={SEPARATOR} rx={4} className="mill-part" />
        <circle cx={SEPARATOR.x} cy={173} r={18} className="mill-part-line" />
        <circle
          cx={SEPARATOR.x}
          cy={173}
          r={12}
          strokeDasharray="2 2.5"
          className="mill-part-line"
        />
        <path
          d={`M${COMPACTOR - 21} ${SEPARATOR.bottom} V226 M${COMPACTOR - 9} ${SEPARATOR.bottom} V226`}
          className="mill-part-line"
        />
        <path
          d={`M${PRE_FILTER.x} ${MID - 12} V${FIBRE + 10} Q${PRE_FILTER.x} ${FIBRE} ${PRE_FILTER.x + 10} ${FIBRE} H${SEPARATOR.x - 10} Q${SEPARATOR.x} ${FIBRE} ${SEPARATOR.x} ${FIBRE + 10} V158 M${COMPACTOR - 15} ${SEPARATOR.bottom - 6} V230`}
          className="mill-flow"
        />
      </g>

      <g data-z="compact">
        <rect x={COMPACTOR + 6} y={208} width={16} height={18} rx={2} className="mill-part" />
        <path
          d={`M${COMPACTOR - 30} 226 H${COMPACTOR + 30} V258 L${COMPACTOR + 24} 266 V330 L${COMPACTOR + 10} 340 V346 H${COMPACTOR - 10} V340 L${COMPACTOR - 24} 330 V266 L${COMPACTOR - 30} 258 Z`}
          className="mill-part"
        />
        <path
          d={`M${COMPACTOR - 30} 258 H${COMPACTOR + 30} M${COMPACTOR} 226 V326`}
          className="mill-part-line"
        />
        <path
          d={Array.from(
            { length: 5 },
            (_, k) => `M${COMPACTOR - 22} ${280 + k * 10} L${COMPACTOR + 22} ${274 + k * 10}`,
          ).join(" ")}
          className="mill-part-line"
        />
        <rect x={COMPACTOR - 26} y={352} width={52} height={28} rx={2} className="mill-part" />
        <path
          d={`M${COMPACTOR - 22} 360 H${COMPACTOR + 22} M${COMPACTOR - 22} 366 H${COMPACTOR + 22} M${COMPACTOR - 22} 372 H${COMPACTOR + 22}`}
          className="mill-part-line"
        />
        <path d={`M${COMPACTOR} 236 V356`} className="mill-flow" />
      </g>
    </>
  );
}
