import { tagOrder, type MillBox, type MillDrawing } from "./mill";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 412 };

/** Departments along the hall floor, in process order (x ranges in drawing units). */
const DEPARTMENTS = [
  { label: "Plant room", from: 20, to: 320 },
  { label: "Blow room", from: 320, to: 408 },
  { label: "Carding", from: 408, to: 508 },
  { label: "Combing", from: 508, to: 598 },
  { label: "Drawing", from: 598, to: 648 },
  { label: "Roving", from: 648, to: 698 },
  { label: "Ring spinning", from: 698, to: 884 },
  { label: "Winding", from: 884, to: 960 },
  { label: "Waste room", from: 960, to: 1180 },
] as const;

const TEETH = Array.from({ length: 8 }, (_, index) => 320 + index * 80);
const DIFFUSERS = [364, 458, 553, 623, 673, 790, 922];
/** Hoods over the two cards and the two combers, and the height each one sits at. */
const HOODS = [
  { x: 436, top: 326 },
  { x: 484, top: 326 },
  { x: 533, top: 332 },
  { x: 575, top: 332 },
];
const GRILLS = [412, 512, 602, 652, 702, 886];
const SENSORS = [364, 553, 790, 922];
const SPINDLES = Array.from({ length: 28 }, (_, index) => 713 + index * 5.8);
const NOZZLE_ROWS = [272, 284, 296, 308, 320, 332];

/** A slice of the mill, full height, starting at `x`: what a phone frames at a time. */
const slice = (x: number, width = 340): MillBox => ({ x, y: VIEW.y, width, height: VIEW.height });

/**
 * The spinning mill as the film sees it: the whole section, the camera's framing for each beat, and
 * the labels pinned to each job's equipment.
 */
export const spinningMill: MillDrawing = {
  view: VIEW,
  wide: {
    opening: VIEW,
    condition: { x: 0, y: 56, width: 780, height: 412 },
    extract: { x: 380, y: 150, width: 700, height: 318 },
    filter: VIEW,
    bale: { x: 900, y: 140, width: 300, height: 328 },
    control: VIEW,
  },
  narrow: {
    // A fly-over, plant room to waste room, with everything running.
    opening: [slice(0, 400), slice(800, 400)],
    // Fresh air in, through the washer, up the riser and along the duct to the diffusers.
    condition: [slice(0), slice(250), slice(560)],
    // From the hoods over the cards and combers along the waste duct to the comber fan.
    extract: [slice(400), slice(630), slice(860)],
    // From the waste-air filters back along the return trench to the drum filter.
    filter: [slice(860), slice(420), slice(0)],
    bale: [{ x: 930, y: 120, width: 270, height: 300 }],
    // In the caption's order: the sensors in the hall, then back to the panel and AURA 5.0.
    control: [slice(400), slice(60)],
  },
  tags: [
    { zone: "condition", label: "Air damper", at: [46, 150], to: [70, 128] },
    { zone: "condition", label: "Air washer", at: [218, 252], to: [206, 232], align: "end" },
    { zone: "condition", label: "FRP spinning duct", at: [520, 118], to: [500, 92], align: "end" },
    { zone: "condition", label: "Diffusers", at: [673, 144], to: [700, 170] },
    { zone: "extract", label: "Card & comber hoods", at: [575, 332], to: [600, 300] },
    { zone: "extract", label: "Waste duct", at: [800, 246], to: [822, 272] },
    { zone: "extract", label: "Comber fan", at: [994, 224], to: [980, 198], align: "end" },
    { zone: "filter", label: "Rotary air filter", at: [74, 284], to: [100, 236] },
    { zone: "filter", label: "Floor suction grills", at: [512, 382], to: [532, 420] },
    { zone: "filter", label: "Fibre separator", at: [1060, 219], to: [1040, 196], align: "end" },
    { zone: "filter", label: "Package filter", at: [1100, 186], to: [1088, 150], align: "end" },
    { zone: "bale", label: "Fibre compactor", at: [1036, 315], to: [1012, 315], align: "end" },
    { zone: "bale", label: "Bale press", at: [1134, 296], to: [1120, 282], align: "end" },
    { zone: "control", label: "RH & temperature", at: [553, 205], to: [575, 186] },
    { zone: "control", label: "Panel & HMI", at: [180, 175], to: [200, 175] },
    { zone: "control", label: "AURA 5.0", at: [166, 70], to: [184, 64] },
  ],
};

/**
 * A section through a spinning mill: the plant room on the left, the production hall under its
 * sawtooth roof, the waste room on the right. Each job's equipment is a zone (`data-z`) that the
 * film lights up; flows (`mill-flow`) show where the air goes. Not to scale.
 */
export function SpinningMill() {
  return (
    <svg
      aria-hidden
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid meet"
      className="mill-svg"
    >
      {/* ---------- Building ---------- */}
      <g className="mill-shell">
        {/* Floor, broken where the return plenum rises, and the return trench under it. */}
        <path d="M8 380 H60 M88 380 H1192" className="mill-ground" />
        <path d="M60 384 H40 V408 H960 V384 H88" />
        {/* Plant room: flat roof, fresh-air opening in its outer wall, duct opening into the hall. */}
        <path d="M20 380 V202 M20 148 V104 H320 V116 M320 138 V380" />
        {/* Hall: sawtooth north-light roof, with an opening for the waste duct. */}
        <path d={`M320 104 ${TEETH.map((x) => `L${x} 66 L${x + 80} 104`).join(" ")} V230 M960 248 V380`} />
        {TEETH.map((x) => (
          <path key={x} d={`M${x + 3} 71 V101`} className="mill-glass" />
        ))}
        <path d="M320 104 H960" className="mill-ceiling" />
        {/* Waste room, with an opening for the filter's exhaust. */}
        <path d="M960 170 H1124 M1140 170 H1180 V380" />
      </g>

      {/* ---------- Machines, in process order ---------- */}
      <g className="mill-machine">
        {/* Blow room: bale opener with its hopper. */}
        <rect x={332} y={348} width={66} height={32} rx={2} />
        <path d="M338 348 L346 330 H392 L398 348" />
        {/* Carding: two cards, each around its main cylinder. */}
        <rect x={416} y={346} width={40} height={34} rx={3} />
        <circle cx={436} cy={363} r={11} />
        <rect x={464} y={346} width={40} height={34} rx={3} />
        <circle cx={484} cy={363} r={11} />
        {/* Combing: two combers. */}
        <rect x={516} y={352} width={34} height={28} rx={2} />
        <circle cx={528} cy={366} r={6} />
        <rect x={558} y={352} width={34} height={28} rx={2} />
        <circle cx={570} cy={366} r={6} />
        {/* Drawing frame, and the roving frame with its bobbins. */}
        <rect x={604} y={354} width={40} height={26} rx={2} />
        <path d="M612 380 V368 H624 V380 M628 380 V368 H640 V380" />
        <rect x={654} y={338} width={40} height={42} rx={2} />
        <path d="M659 338 V330 M667 338 V330 M675 338 V330 M683 338 V330 M689 338 V330" />
        {/* Ring frame: a long row of spindles. */}
        <rect x={706} y={344} width={170} height={36} rx={3} />
        <path d={SPINDLES.map((x) => `M${x.toFixed(1)} 344 V336`).join(" ")} />
        {/* Winding: autoconer with its cones. */}
        <rect x={890} y={350} width={64} height={30} rx={2} />
        <path d="M893 350 L896 340 H902 L905 350 M907 350 L910 340 H916 L919 350 M921 350 L924 340 H930 L933 350 M935 350 L938 340 H944 L947 350" />
      </g>

      {/* ---------- 01 Condition: damper, washer, supply fan, FRP duct, diffusers ---------- */}
      <g data-z="condition">
        {/* Fresh air through louvres and a low-leakage damper. */}
        <path d="M13 154 L27 160 M13 166 L27 172 M13 178 L27 184 M13 190 L27 196" className="mill-part-line" />
        <rect x={34} y={150} width={24} height={50} rx={2} className="mill-part" />
        <path d="M38 162 H54 M38 175 H54 M38 188 H54" className="mill-part-line" />
        <path d="M0 175 H62 C96 175 112 232 148 268" className="mill-flow" />
        {/* Air washer: spray headers, eliminator, water tank and its rotary water filter. */}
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
        <rect x={296} y={352} width={16} height={22} rx={3} className="mill-part" />
        <path d="M286 363 H296" className="mill-part-line" />
        {/* Supply fan and the riser up to the duct. */}
        <path d="M293 286 V136 M307 286 V136" className="mill-part-line" />
        <circle cx={300} cy={300} r={14} className="mill-part" />
        <path d="M300 300 q6 -9 0 -12 M300 300 q9 6 12 0 M300 300 q-6 9 0 12 M300 300 q-9 -6 -12 0" className="mill-part-line" />
        {/* FRP spinning duct along the hall, with its diffusers. */}
        <rect x={293} y={118} width={652} height={18} rx={4} className="mill-part" />
        {DIFFUSERS.map((x) => (
          <path key={x} d={`M${x - 11} 136 H${x + 11} L${x + 7} 144 H${x - 7} Z`} className="mill-part" />
        ))}
        <path d="M300 300 V127 H940" className="mill-flow" />
        {DIFFUSERS.map((x) => (
          <path
            key={x}
            d={`M${x} 148 V198 M${x - 4} 148 L${x - 18} 192 M${x + 4} 148 L${x + 18} 192`}
            className="mill-flow"
          />
        ))}
      </g>

      {/* ---------- 02 Extract: hoods at the cards and combers, waste duct, comber fan ---------- */}
      <g data-z="extract">
        {HOODS.map(({ x, top }) => (
          <path key={x} d={`M${x - 12} ${top + 10} H${x + 12} L${x + 6} ${top} H${x - 6} Z`} className="mill-part" />
        ))}
        {HOODS.map(({ x, top }) => (
          <path key={x} d={`M${x - 3} ${top} V246 M${x + 3} ${top} V246`} className="mill-part-line" />
        ))}
        <rect x={426} y={232} width={553} height={14} rx={3} className="mill-part" />
        <circle cx={994} cy={239} r={15} className="mill-part" />
        <path d="M994 239 q6 -9 0 -12 M994 239 q9 6 12 0 M994 239 q-6 9 0 12 M994 239 q-9 -6 -12 0" className="mill-part-line" />
        {HOODS.map(({ x, top }) => (
          <path key={x} d={`M${x} ${top - 2} V242`} className="mill-flow" />
        ))}
        <path d="M436 239 H979" className="mill-flow" />
      </g>

      {/* ---------- 03 Filter: floor grills, return trench, rotary drum; waste-air filters ---------- */}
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
          <path key={x} d={`M${x} 368 V394`} className="mill-flow" />
        ))}
        <path d="M956 396 H74 V346" className="mill-flow" />
        <path d="M104 300 H148" className="mill-flow" />
        {/* Waste air: fibre separator, package filter, exhaust. */}
        <path d="M1009 233 H1040 M1009 245 H1040" className="mill-part-line" />
        <circle cx={1060} cy={239} r={20} className="mill-part" />
        <circle cx={1060} cy={239} r={13} className="mill-part-line" />
        <path d="M1080 233 H1100 M1080 245 H1100" className="mill-part-line" />
        <rect x={1100} y={186} width={64} height={84} rx={3} className="mill-part" />
        <path
          d="M1110 196 L1118 204 L1110 212 L1118 220 L1110 228 L1118 236 L1110 244 L1118 252 L1110 260 M1146 196 L1154 204 L1146 212 L1154 220 L1146 228 L1154 236 L1146 244 L1154 252 L1146 260"
          className="mill-part-line"
        />
        <rect x={1124} y={150} width={16} height={36} rx={2} className="mill-part" />
        <path d="M1009 239 H1100 M1132 230 V140" className="mill-flow" />
      </g>

      {/* ---------- 04 Bale: fibre compactor and hydraulic bale press ---------- */}
      <g data-z="bale">
        <path d="M1052 259 V292 M1068 259 V292" className="mill-part-line" />
        <rect x={1036} y={292} width={50} height={46} rx={3} className="mill-part" />
        <path d="M1044 315 H1078 M1044 315 l5 -5 M1044 315 l5 5" className="mill-part-line" />
        <path d="M1086 330 H1104" className="mill-part-line" />
        {/* Press: frame, cylinder, platen and a finished bale. */}
        <path d="M1104 380 V296 H1164 V380" className="mill-part-line" />
        <rect x={1104} y={296} width={60} height={10} rx={2} className="mill-part" />
        <rect x={1126} y={306} width={16} height={18} rx={2} className="mill-part" />
        <rect x={1110} y={324} width={48} height={6} rx={1} className="mill-part" />
        <rect x={1112} y={344} width={44} height={36} rx={2} className="mill-part" />
        <path d="M1112 356 H1156 M1112 368 H1156" className="mill-part-line" />
        <path d="M1060 261 V300 M1086 334 H1102" className="mill-flow" />
      </g>

      {/* ---------- 05 Control: sensors, panel and HMI, AURA 5.0 ---------- */}
      <g data-z="control">
        {SENSORS.map((x) => (
          <g key={x}>
            <circle cx={x} cy={214} r={9} className="mill-pulse" />
            <circle cx={x} cy={214} r={4.5} className="mill-part" />
            <circle cx={x} cy={214} r={1.5} className="mill-dot" />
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
      {spinningMill.tags.map((tag) => (
        <g key={tag.label} data-z={tag.zone} className="mill-leader" style={tagOrder(spinningMill.tags, tag)}>
          <path d={`M${tag.at[0]} ${tag.at[1]} L${tag.to[0]} ${tag.to[1]}`} />
          <path d={`M${tag.at[0]} ${tag.at[1]} h0.01`} className="mill-pin" />
        </g>
      ))}

      {/* ---------- Departments, as a dimension line under the section ---------- */}
      <g className="mill-dims">
        <path d="M20 440 H1180" />
        {[...new Set(DEPARTMENTS.flatMap((department) => [department.from, department.to]))].map((x) => (
          <path key={x} d={`M${x} 434 V446`} />
        ))}
        {DEPARTMENTS.map((department) => (
          <text key={department.label} x={(department.from + department.to) / 2} y={458} textAnchor="middle">
            {department.label}
          </text>
        ))}
      </g>
    </svg>
  );
}
