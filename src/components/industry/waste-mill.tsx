import { tagOrder, type MillBox, type MillDrawing } from "./mill";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 404 };

/** Areas along the floor (x ranges in drawing units). */
const DEPARTMENTS = [
  { label: "Ring spinning", from: 20, to: 360 },
  { label: "Waste room", from: 360, to: 1180 },
] as const;

/** The hall's sawtooth roof, and its ring frames, seen end on. */
const TEETH = [20, 105, 190, 275];
const FRAMES = [80, 180, 280];
/** Under the floor: the waste line, from the frames to the transport fan. */
const LINE = { from: 64, to: 410, y: 393 };
/** The waste air runs along the waste room's floor at y = MID: fan, pre-filter, package filter, main fan. */
const MID = 322;
const TRANSPORT_FAN = { x: 450, y: 344 };
const PRE_FILTER = { from: 522, to: 628, top: 268, bottom: 376, x: 575, radius: 44 };
const PACKAGE = { from: 660, to: 900, top: 214, bottom: 380 };
/** The package filter's drum, lying along the housing, open at its far end to the clean-air side. */
const DRUM = { from: 690, to: 850, radius: 46 };
const MAIN_FAN = { x: 934, y: MID };
/** The fibre line, from the pre-filter's top suction under the roof to the fibre separator. */
const FIBRE = 126;
const SEPARATOR = { from: 1020, to: 1130, top: 146, bottom: 200, x: 1075 };
const COMPACTOR = 1075;

const r = (value: number) => Math.round(value * 10) / 10;
const deg = (value: number) => (value * Math.PI) / 180;

/** A slice of the mill, full height, starting at `x`: what a phone frames at a time. */
const slice = (x: number, width = 340): MillBox => ({ x, y: VIEW.y, width, height: VIEW.height });

/**
 * The waste collection system as the film sees it: the whole section, the camera's framing for each
 * beat, and the labels pinned to each job's equipment.
 */
export const wasteMill: MillDrawing = {
  view: VIEW,
  wide: {
    opening: VIEW,
    extract: { x: 0, y: 200, width: 1000, height: 260 },
    filter: { x: 400, y: 150, width: 600, height: 300 },
    convey: { x: 500, y: 100, width: 700, height: 260 },
    compact: { x: 940, y: 196, width: 260, height: 190 },
  },
  narrow: {
    // A fly-over, spinning hall to waste room, with everything running.
    opening: [slice(0, 400), slice(800, 400)],
    // Down from the frames' Pneumafil, along the waste line to the transport fan; the main fan.
    extract: [slice(20), slice(300), slice(760)],
    // Through the pre-filter and the package filter.
    filter: [slice(440), slice(640)],
    // Up from the pre-filter's top suction, along the fibre line to the fibre separator.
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

/** A fan's impeller, as on a flow diagram. */
const blades = (x: number, y: number) =>
  `M${x} ${y} q6 -9 0 -12 M${x} ${y} q9 6 12 0 M${x} ${y} q-6 9 0 12 M${x} ${y} q-9 -6 -12 0`;

/**
 * A centrifugal fan's casing: its scroll, turning clockwise from the tongue and growing from `inner`
 * to `outer`, ends at the angle `end` (degrees), where the outlet leaves along the scroll.
 */
function volute(cx: number, cy: number, inner: number, outer: number, end: number, width: number, length: number) {
  const [ux, uy] = [Math.cos(deg(end)), Math.sin(deg(end))];
  const [dx, dy] = [-uy, ux];
  const t = Math.sqrt(inner ** 2 - (outer - width) ** 2);
  const tongue = [cx + (outer - width) * ux + t * dx, cy + (outer - width) * uy + t * dy];
  // Once round, clockwise from the tongue to where the outlet leaves.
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

/** Pleated filter media, as a zigzag across a panel. */
const pleats = (from: number, to: number, top: number, bottom: number) => {
  let d = `M${from} ${bottom}`;
  for (let x = from + 6, k = 1; x <= to; x += 6, k++) d += ` L${x} ${k % 2 ? top : bottom}`;
  return d;
};

/**
 * A section through a waste collection system and the spinning hall it serves: Pneumafil suction on
 * every ring frame, the waste line under the floor to the transport fan in the waste room, the
 * pre-filter and the package filter, the main fan; the pre-filter's top suction lifts the caught
 * waste along the fibre line to the fibre separator, which drops it into the compactor. Each job's
 * equipment is a zone (`data-z`) that the film lights up; flows (`mill-flow`) show where the air and
 * the waste go. Not to scale.
 */
export function WasteMill() {
  const spokes = Array.from({ length: 16 }, (_, k) => {
    const a = (2 * Math.PI * k) / 16;
    const { x, radius } = PRE_FILTER;
    return `M${r(x + Math.cos(a) * 9)} ${r(MID + Math.sin(a) * 9)} L${r(x + Math.cos(a) * (radius - 5))} ${r(MID + Math.sin(a) * (radius - 5))}`;
  }).join(" ");
  const drum = { top: MID - DRUM.radius, bottom: MID + DRUM.radius };

  return (
    <svg
      aria-hidden
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid meet"
      className="mill-svg"
    >
      {/* ---------- Building ---------- */}
      <g className="mill-shell">
        <path d="M8 380 H1192" className="mill-ground" />
        {/* Spinning hall under a sawtooth roof; the waste line's trench under its floor. */}
        <path d={`M20 380 V104 ${TEETH.map((x) => `L${x} 66 L${x + 85} 104`).join(" ")} V380`} />
        {TEETH.map((x) => (
          <path key={x} d={`M${x + 3} 71 V101`} className="mill-glass" />
        ))}
        <path d="M20 104 H360" className="mill-ceiling" />
        <path d={`M${LINE.from - 8} 384 V404 H${LINE.to + 12} V384`} />
        {/* Waste room, flat-roofed, with the main fan's return trench under its floor. */}
        <path d="M360 104 H1180 V380" />
        <path d={`M${MAIN_FAN.x + 4} 384 V404 H1192`} />
      </g>

      {/* ---------- Ring frames, end on: creel on top, drafting and spindles down both sides ---------- */}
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

      {/* ---------- 01 Extract: Pneumafil at every frame, the waste line, the transport fan, the main fan ---------- */}
      <g data-z="extract">
        {FRAMES.map((x) => (
          <path key={x} d={`M${x - 4} 380 V388 M${x + 4} 380 V388`} className="mill-part-line" />
        ))}
        <rect x={LINE.from} y={LINE.y - 5} width={LINE.to - LINE.from} height={10} rx={3} className="mill-part" />
        <path d={`M${LINE.to - 6} 388 V338 H428 M${LINE.to + 6} 398 V350 H428`} className="mill-part-line" />
        {FRAMES.map((x) => (
          <g key={x}>
            <circle cx={x - 30} cy={307} r={4} className="mill-part" />
            <circle cx={x + 30} cy={307} r={4} className="mill-part" />
          </g>
        ))}
        {/* Transport fan: belt drive from its motor, the scroll, the wheel. */}
        <path d={`M${TRANSPORT_FAN.x} ${TRANSPORT_FAN.y} L492 362`} strokeWidth={9} strokeLinecap="round" className="mill-part-line" />
        <rect x={478} y={352} width={28} height={20} rx={3} className="mill-part" />
        <rect x={420} y={372} width={92} height={8} rx={1.5} className="mill-part" />
        <path d={volute(TRANSPORT_FAN.x, TRANSPORT_FAN.y, 20, 27, 270, 11, PRE_FILTER.from - TRANSPORT_FAN.x)} className="mill-part" />
        <path d={blades(TRANSPORT_FAN.x, TRANSPORT_FAN.y)} className="mill-part-line" />
        {/* Main fan: from the package filter, down into the return trench. */}
        <path d={`M${PACKAGE.to} ${MID - 6} H${MAIN_FAN.x - 18} M${PACKAGE.to} ${MID + 6} H${MAIN_FAN.x - 18}`} className="mill-part-line" />
        <rect x={MAIN_FAN.x + 12} y={388} width={1192 - MAIN_FAN.x - 12} height={10} rx={3} className="mill-part" />
        <path d={volute(MAIN_FAN.x, MAIN_FAN.y, 18, 24, 0, 12, 388 - MAIN_FAN.y)} className="mill-part" />
        <path d={blades(MAIN_FAN.x, MAIN_FAN.y)} className="mill-part-line" />
        {FRAMES.map((x) => (
          <path
            key={x}
            d={`M${x - 30} 311 Q${x - 30} 324 ${x} 326 M${x + 30} 311 Q${x + 30} 324 ${x} 326 M${x} 326 V${LINE.y}`}
            className="mill-flow"
          />
        ))}
        <path d={`M${LINE.from + 8} ${LINE.y} H${LINE.to} V${TRANSPORT_FAN.y} H${TRANSPORT_FAN.x} V${MID} H${PRE_FILTER.from}`} className="mill-flow" />
        <path d={`M${MAIN_FAN.x} ${MID} H${MAIN_FAN.x + 18} V${LINE.y} H1192`} className="mill-flow" />
      </g>

      {/* ---------- 02 Filter: the pre-filter's turning disc, the package filter's drum ---------- */}
      <g data-z="filter">
        <path d={`M${PRE_FILTER.from + 8} ${PRE_FILTER.bottom} V380 M${PRE_FILTER.to - 8} ${PRE_FILTER.bottom} V380`} className="mill-part-line" />
        <rect
          x={PRE_FILTER.from}
          y={PRE_FILTER.top}
          width={PRE_FILTER.to - PRE_FILTER.from}
          height={PRE_FILTER.bottom - PRE_FILTER.top}
          rx={3}
          className="mill-part"
        />
        <circle cx={PRE_FILTER.x} cy={MID} r={PRE_FILTER.radius} className="mill-part-line" />
        <path d={spokes} className="mill-part-line" />
        <circle cx={PRE_FILTER.x} cy={MID} r={7} className="mill-part" />
        <path d={`M${PRE_FILTER.to} ${MID - 30} L${PACKAGE.from} ${MID - 44} M${PRE_FILTER.to} ${MID + 30} L${PACKAGE.from} ${MID + 44}`} className="mill-part-line" />
        <rect x={PACKAGE.from} y={PACKAGE.top} width={PACKAGE.to - PACKAGE.from} height={PACKAGE.bottom - PACKAGE.top} rx={4} className="mill-part" />
        {/* Fine filter media across the top; the drum, its closed end to the incoming air. */}
        <path d={pleats(PACKAGE.from + 14, PACKAGE.to - 14, 230, 246)} className="mill-part-line" />
        <path d={`M${DRUM.from} ${drum.top} H${DRUM.to} M${DRUM.from} ${drum.bottom} H${DRUM.to}`} className="mill-part-line" />
        <ellipse cx={DRUM.to} cy={MID} rx={9} ry={DRUM.radius} className="mill-part-line" />
        <ellipse cx={DRUM.from} cy={MID} rx={9} ry={DRUM.radius} className="mill-part" />
        <path
          d={[722, 754, 786, 818].map((x) => `M${x} ${drum.top} a9 ${DRUM.radius} 0 0 1 0 ${2 * DRUM.radius}`).join(" ")}
          strokeDasharray="2 3"
          className="mill-part-line"
        />
        <path d={`M${PRE_FILTER.from} ${MID} H${PACKAGE.to}`} className="mill-flow" />
      </g>

      {/* ---------- 03 Convey: top suction, the fibre line, the fibre separator over the compactor ---------- */}
      <g data-z="convey">
        <path
          d={`M${PRE_FILTER.x - 5} ${PRE_FILTER.top} V${FIBRE + 16} Q${PRE_FILTER.x - 5} ${FIBRE - 6} ${PRE_FILTER.x + 16} ${FIBRE - 6} H${SEPARATOR.x - 16} Q${SEPARATOR.x + 5} ${FIBRE - 6} ${SEPARATOR.x + 5} ${FIBRE + 16} V${SEPARATOR.top} M${PRE_FILTER.x + 5} ${PRE_FILTER.top} V${FIBRE + 16} Q${PRE_FILTER.x + 5} ${FIBRE + 6} ${PRE_FILTER.x + 16} ${FIBRE + 6} H${SEPARATOR.x - 16} Q${SEPARATOR.x - 5} ${FIBRE + 6} ${SEPARATOR.x - 5} ${FIBRE + 16} V${SEPARATOR.top}`}
          className="mill-part-line"
        />
        <rect x={PRE_FILTER.x - 4} y={PRE_FILTER.top + 6} width={8} height={MID - 9 - PRE_FILTER.top - 6} rx={2} className="mill-part" />
        <rect x={SEPARATOR.from} y={SEPARATOR.top} width={SEPARATOR.to - SEPARATOR.from} height={SEPARATOR.bottom - SEPARATOR.top} rx={4} className="mill-part" />
        <circle cx={SEPARATOR.x} cy={173} r={18} className="mill-part-line" />
        <circle cx={SEPARATOR.x} cy={173} r={12} strokeDasharray="2 2.5" className="mill-part-line" />
        <path d={`M${COMPACTOR - 21} ${SEPARATOR.bottom} V226 M${COMPACTOR - 9} ${SEPARATOR.bottom} V226`} className="mill-part-line" />
        <path
          d={`M${PRE_FILTER.x} ${MID - 12} V${FIBRE + 10} Q${PRE_FILTER.x} ${FIBRE} ${PRE_FILTER.x + 10} ${FIBRE} H${SEPARATOR.x - 10} Q${SEPARATOR.x} ${FIBRE} ${SEPARATOR.x} ${FIBRE + 10} V158 M${COMPACTOR - 15} ${SEPARATOR.bottom - 6} V230`}
          className="mill-flow"
        />
      </g>

      {/* ---------- 04 Compact: the fibre compactor and its compacted waste ---------- */}
      <g data-z="compact">
        <rect x={COMPACTOR + 6} y={208} width={16} height={18} rx={2} className="mill-part" />
        <path
          d={`M${COMPACTOR - 30} 226 H${COMPACTOR + 30} V258 L${COMPACTOR + 24} 266 V330 L${COMPACTOR + 10} 340 V346 H${COMPACTOR - 10} V340 L${COMPACTOR - 24} 330 V266 L${COMPACTOR - 30} 258 Z`}
          className="mill-part"
        />
        <path d={`M${COMPACTOR - 30} 258 H${COMPACTOR + 30} M${COMPACTOR} 226 V326`} className="mill-part-line" />
        <path
          d={Array.from({ length: 5 }, (_, k) => `M${COMPACTOR - 22} ${280 + k * 10} L${COMPACTOR + 22} ${274 + k * 10}`).join(" ")}
          className="mill-part-line"
        />
        <rect x={COMPACTOR - 26} y={352} width={52} height={28} rx={2} className="mill-part" />
        <path d={`M${COMPACTOR - 22} 360 H${COMPACTOR + 22} M${COMPACTOR - 22} 366 H${COMPACTOR + 22} M${COMPACTOR - 22} 372 H${COMPACTOR + 22}`} className="mill-part-line" />
        <path d={`M${COMPACTOR} 236 V356`} className="mill-flow" />
      </g>

      {/* ---------- Leaders from each label to its equipment ---------- */}
      {wasteMill.tags.map((tag) => (
        <g key={tag.label} data-z={tag.zone} className="mill-leader" style={tagOrder(wasteMill.tags, tag)}>
          <path d={`M${tag.at[0]} ${tag.at[1]} L${tag.to[0]} ${tag.to[1]}`} />
          <path d={`M${tag.at[0]} ${tag.at[1]} h0.01`} className="mill-pin" />
        </g>
      ))}

      {/*
        ---------- Areas, as a dimension line under the section ----------
        Names over the line, so a framing that cuts the drawing short of the line still shows them; the
        line sits low enough for the waste line's label to fit above the names.
      */}
      <g className="mill-dims">
        <path d="M20 452 H1180" />
        {[...new Set(DEPARTMENTS.flatMap((department) => [department.from, department.to]))].map((x) => (
          <path key={x} d={`M${x} 446 V458`} />
        ))}
        {DEPARTMENTS.map((department) => (
          <text key={department.label} x={(department.from + department.to) / 2} y={445} textAnchor="middle">
            {department.label}
          </text>
        ))}
      </g>
    </svg>
  );
}
