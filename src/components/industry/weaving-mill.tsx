import { tagOrder, type MillBox, type MillDrawing } from "./mill";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 404 };

/** Departments along the hall floor (x ranges in drawing units). */
const DEPARTMENTS = [
  { label: "Plant room", from: 20, to: 320 },
  { label: "Air-jet looms", from: 320, to: 731 },
  { label: "Terry looms", from: 731, to: 1180 },
] as const;

const TOOTH = 86;
const TEETH = Array.from({ length: 10 }, (_, index) => 320 + index * TOOTH);
/** Loom centres: air-jet looms, a wide aisle, then terry looms (which carry a second, pile beam). */
const AIR_JET = [376, 464, 552, 640];
const TERRY = [824, 916, 1008, 1100];
const LOOMS = [...AIR_JET, ...TERRY];
/** Floor grills in the aisles, between the looms. */
const GRILLS = [420, 508, 596, 731, 870, 962, 1054, 1150];
/** RH and temperature sensors, at working height in the aisles. */
const SENSORS = [508, 731, 962];
const NOZZLE_ROWS = [272, 284, 296, 308, 320, 332];
const DUCT_END = 1160;

/** A slice of the mill, full height, starting at `x`: what a phone frames at a time. */
const slice = (x: number, width = 340): MillBox => ({ x, y: VIEW.y, width, height: VIEW.height });

/**
 * The weaving mill as the film sees it: the whole section, the camera's framing for each beat, and
 * the labels pinned to each job's equipment.
 */
export const weavingMill: MillDrawing = {
  view: VIEW,
  wide: {
    opening: VIEW,
    condition: { x: 0, y: 100, width: 460, height: 316 },
    distribute: { x: 270, y: 84, width: 930, height: 300 },
    filter: VIEW,
    control: VIEW,
  },
  narrow: {
    // A fly-over, plant room to the terry looms, with everything running.
    opening: [slice(0, 400), slice(800, 400)],
    // Fresh and return air through the dampers, into the washer and out through the supply fan.
    condition: [slice(0), slice(130)],
    // Up the riser, along the duct, out of the diffusers over the looms.
    distribute: [slice(200), slice(520), slice(860)],
    // Down through the grills, back along the trench to the drum filter.
    filter: [slice(860), slice(420), slice(0)],
    // In the caption's order: the sensors in the hall, then back to the panel and AURA 5.0.
    control: [slice(540), slice(60)],
  },
  tags: [
    { zone: "condition", label: "Air dampers", at: [46, 150], to: [70, 128] },
    { zone: "condition", label: "Air washer", at: [218, 252], to: [206, 232], align: "end" },
    { zone: "condition", label: "Rotary water filter", at: [122, 374], to: [104, 396], align: "end" },
    { zone: "condition", label: "Air-tight steel door", at: [321, 372], to: [338, 396] },
    { zone: "distribute", label: "Diffusers", at: [652, 142], to: [678, 172] },
    { zone: "distribute", label: "Baffle plates", at: [654, 157], to: [682, 214] },
    { zone: "filter", label: "Rotary air filter", at: [74, 284], to: [100, 236] },
    { zone: "filter", label: "Floor suction grills", at: [1150, 378], to: [1144, 300], align: "end" },
    { zone: "control", label: "RH & temperature", at: [731, 296], to: [746, 262] },
    { zone: "control", label: "Panel & HMI", at: [180, 175], to: [200, 175] },
    { zone: "control", label: "AURA 5.0", at: [166, 70], to: [184, 64] },
  ],
};

/** A fan's impeller, as on a flow diagram. */
const blades = (x: number, y: number) =>
  `M${x} ${y} q6 -9 0 -12 M${x} ${y} q9 6 12 0 M${x} ${y} q-6 9 0 12 M${x} ${y} q-9 -6 -12 0`;

/**
 * A loom from the side, its back to the left: the warp comes off its beam, is opened into a shed at
 * the heddles and closed at the fell, and the cloth runs over the breast beam down to its roll.
 * Terry looms rise at the back, where a second warp, the pile, comes off its own beam above.
 */
function Loom({ x, terry = false }: { x: number; terry?: boolean }) {
  const back = x - 30;
  const front = x + 30;
  // The back rest, where the warp turns towards the heddles: on a post, or on the terry loom's stand.
  const rest = terry ? back + 16 : back + 5;
  return (
    <g>
      {terry && <rect x={back} y={318} width={16} height={30} rx={2} />}
      <rect x={back} y={348} width={60} height={32} rx={3} />
      <path d={`M${front - 5} 348 V336${terry ? "" : ` M${back + 5} 348 V336`}`} />
      <circle cx={back + 11} cy={362} r={8} />
      <circle cx={front - 11} cy={367} r={5} />
      {terry && <circle cx={back + 8} cy={328} r={6} />}
      <path
        fill="none"
        d={`M${back + 11} 354 L${rest} ${terry ? 341 : 336}${terry ? ` M${back + 14} 325` : ""} L${x - 4} 331 L${x + 9} 336 L${x - 4} 341${terry ? ` L${rest} 341` : ` L${rest} 336`} M${x + 9} 336 H${front - 5} L${front - 11} 362`}
      />
      <rect x={x - 6} y={325} width={4} height={22} rx={1} />
      <path d={`M${x + 5} 329 V343`} />
    </g>
  );
}

/**
 * A section through a weaving mill: the plant room on the left, then the loom shed under its
 * sawtooth roof, air-jet looms first, then terry looms. Each job's equipment is a zone (`data-z`)
 * that the film lights up; flows (`mill-flow`) show where the air goes. Not to scale.
 */
export function WeavingMill() {
  return (
    <svg
      aria-hidden
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid meet"
      className="mill-svg"
    >
      {/* ---------- Building ---------- */}
      <g className="mill-shell">
        {/* Floor, broken where the return plenum rises, and the return trench under the looms. */}
        <path d="M8 380 H60 M88 380 H1192" className="mill-ground" />
        <path d="M60 384 H40 V408 H1166 V384 H88" />
        {/* Plant room: flat roof, fresh-air opening in its outer wall, duct opening into the hall. */}
        <path d="M20 380 V202 M20 148 V104 H320 V116 M320 138 V322" />
        {/* Loom shed: sawtooth north-light roof. */}
        <path d={`M320 104 ${TEETH.map((x) => `L${x} 66 L${x + TOOTH} 104`).join(" ")} V380`} />
        {TEETH.map((x) => (
          <path key={x} d={`M${x + 3} 71 V101`} className="mill-glass" />
        ))}
        <path d="M320 104 H1180" className="mill-ceiling" />
      </g>

      {/* ---------- Looms ---------- */}
      <g className="mill-machine">
        {LOOMS.map((x) => (
          <Loom key={x} x={x} terry={TERRY.includes(x)} />
        ))}
      </g>

      {/* ---------- 01 Condition: dampers, washer, water filter, supply fan, steel door ---------- */}
      <g data-z="condition">
        {/* Fresh air through louvres and a low-leakage damper. */}
        <path d="M13 154 L27 160 M13 166 L27 172 M13 178 L27 184 M13 190 L27 196" className="mill-part-line" />
        <rect x={34} y={150} width={24} height={50} rx={2} className="mill-part" />
        <path d="M38 162 H54 M38 175 H54 M38 188 H54" className="mill-part-line" />
        <path d="M0 175 H62 C96 175 112 232 148 268" className="mill-flow" />
        {/* Return-air damper, between the drum filter and the washer: clean return air joins the fresh. */}
        <rect x={112} y={288} width={24} height={26} rx={2} className="mill-part" />
        <path d="M116 296 H132 M116 306 H132" className="mill-part-line" />
        <path d="M104 301 H148" className="mill-flow" />
        {/* Air washer: spray headers, eliminator, water tank. */}
        <rect x={150} y={252} width={136} height={100} rx={4} className="mill-part" />
        <path d="M176 266 V338 M198 266 V338 M220 266 V338" className="mill-part-line" />
        {[176, 198, 220].flatMap((x) =>
          NOZZLE_ROWS.map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} className="mill-dot" />),
        )}
        <path
          d="M246 262 L256 270 L246 278 L256 286 L246 294 L256 302 L246 310 L256 318 L246 326 L256 334 L246 342"
          className="mill-part-line"
        />
        <rect x={150} y={352} width={136} height={22} rx={2} className="mill-part" />
        <path d="M156 362 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" className="mill-part-line" />
        {/* Rotary water filter on the tank's water. */}
        <rect x={118} y={352} width={18} height={22} rx={3} className="mill-part" />
        <path d="M136 363 H150 M127 356 V370" className="mill-part-line" />
        {/* Supply fan. */}
        <circle cx={300} cy={300} r={14} className="mill-part" />
        <path d={blades(300, 300)} className="mill-part-line" />
        <path d="M286 300 H272" className="mill-part-line" />
        <path d="M262 300 H286" className="mill-flow" />
        {/* Air-tight steel door between the plant room and the hall. */}
        <rect x={314} y={322} width={13} height={58} rx={1.5} className="mill-part" />
        <path d="M317 326 V376 M323 350 V354" className="mill-part-line" />
      </g>

      {/* ---------- 02 Distribute: riser, duct, weaving diffusers and baffle plates ---------- */}
      <g data-z="distribute">
        <path d="M293 286 V136 M307 286 V136" className="mill-part-line" />
        <rect x={293} y={118} width={DUCT_END - 293} height={18} rx={4} className="mill-part" />
        {LOOMS.map((x) => (
          <g key={x}>
            {/* The diffuser, with its louvres, and the baffle plate that spreads its air. */}
            <rect x={x - 12} y={136} width={24} height={10} rx={1.5} className="mill-part" />
            <path d={`M${x - 8} 141 H${x + 8}`} className="mill-part-line" />
            <rect x={x - 15} y={155} width={30} height={3} rx={1} className="mill-part" />
          </g>
        ))}
        <path d={`M300 300 V127 H${DUCT_END - 6}`} className="mill-flow" />
        {LOOMS.map((x) => (
          <path
            key={x}
            d={`M${x} 148 V152 M${x - 15} 161 C${x - 21} 172 ${x - 24} 184 ${x - 26} 204 M${x + 15} 161 C${x + 21} 172 ${x + 24} 184 ${x + 26} 204`}
            className="mill-flow"
          />
        ))}
      </g>

      {/* ---------- 03 Filter: floor grills, return trench, rotary drum filter ---------- */}
      <g data-z="filter">
        {GRILLS.map((x) => (
          <rect key={x} x={x - 8} y={378} width={16} height={4} rx={1} className="mill-part" />
        ))}
        {/* Return plenum up into the rotary drum filter, which feeds the washer. */}
        <path d="M60 384 V346 M88 384 V346" className="mill-part-line" />
        <circle cx={74} cy={314} r={30} className="mill-part" />
        <circle cx={74} cy={314} r={21} className="mill-part-line" />
        <path d="M74 293 V335 M53 314 H95 M59 299 L89 329 M89 299 L59 329" className="mill-part-line" />
        {GRILLS.map((x) => (
          <path key={x} d={`M${x} 366 V394`} className="mill-flow" />
        ))}
        <path d="M1158 396 H74 V346" className="mill-flow" />
      </g>

      {/* ---------- 04 Control: sensors, panel and HMI, AURA 5.0 ---------- */}
      <g data-z="control">
        {SENSORS.map((x) => (
          <g key={x}>
            <path d={`M${x} 136 V290`} className="mill-part-line" />
            <circle cx={x} cy={296} r={9} className="mill-pulse" />
            <circle cx={x} cy={296} r={4.5} className="mill-part" />
            <circle cx={x} cy={296} r={1.5} className="mill-dot" />
          </g>
        ))}
        <rect x={136} y={146} width={44} height={58} rx={2} className="mill-part" />
        <rect x={142} y={152} width={32} height={20} rx={1.5} className="mill-part-line" />
        <path d="M158 178 V200" className="mill-part-line" />
        <circle cx={146} cy={188} r={1.6} className="mill-dot" />
        <circle cx={152} cy={188} r={1.6} className="mill-dot" />
        <path d="M158 146 V82" className="mill-part-line" />
        <circle cx={158} cy={78} r={3} className="mill-part" />
        <path d="M150 72 a10 10 0 0 1 16 0 M145 66 a17 17 0 0 1 26 0" className="mill-part-line" />
        <path d="M158 146 V108" className="mill-flow mill-signal" />
      </g>

      {/* ---------- Leaders from each label to its equipment ---------- */}
      {weavingMill.tags.map((tag) => (
        <g key={tag.label} data-z={tag.zone} className="mill-leader" style={tagOrder(weavingMill.tags, tag)}>
          <path d={`M${tag.at[0]} ${tag.at[1]} L${tag.to[0]} ${tag.to[1]}`} />
          <path d={`M${tag.at[0]} ${tag.at[1]} h0.01`} className="mill-pin" />
        </g>
      ))}

      {/*
        ---------- Departments, as a dimension line under the section ----------
        Names over the line, so a framing that cuts the drawing short of the line still shows them.
      */}
      <g className="mill-dims">
        <path d="M20 446 H1180" />
        {[...new Set(DEPARTMENTS.flatMap((department) => [department.from, department.to]))].map((x) => (
          <path key={x} d={`M${x} 440 V452`} />
        ))}
        {DEPARTMENTS.map((department) => (
          <text key={department.label} x={(department.from + department.to) / 2} y={439} textAnchor="middle">
            {department.label}
          </text>
        ))}
      </g>
    </svg>
  );
}
