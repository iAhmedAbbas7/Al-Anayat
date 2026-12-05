import { ring, seeded } from "./drawing";
import { tagOrder, type MillBox, type MillDrawing } from "./mill";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 404 };

/** Areas along the floor (x ranges in drawing units). */
const DEPARTMENTS = [
  { label: "Plant room", from: 20, to: 660 },
  { label: "Mill floor", from: 660, to: 1180 },
] as const;

/** The air runs through the washer and the supply fan along y = MID. */
const MID = 232;
/** Spray headers, rising from the manifold under the tank, and their nozzles' heights. */
const HEADERS = [136, 196, 256];
const NOZZLES = [172, 196, 220, 244, 268, 292];
const r = (value: number) => Math.round(value * 10) / 10;

/** Each nozzle's spray: droplets thrown into the oncoming air, spreading and thinning as they go. */
const DROPLETS = (() => {
  const random = seeded(41);
  return HEADERS.flatMap((x) =>
    NOZZLES.flatMap((y) =>
      Array.from({ length: 9 }, () => {
        const distance = 3 + random() * 15;
        const angle = (random() - 0.5) * 2 * (12 + distance * 1.8) * (Math.PI / 180);
        return ring(x - 10 - Math.cos(angle) * distance, y + Math.sin(angle) * distance, r(1.1 - distance * 0.03));
      }),
    ),
  ).join(" ");
})();
/** The eliminator's zigzag plates. */
const ELIMINATOR = [340, 351, 362];
/** Ring frames on the mill floor, each under a diffuser; RH and temperature sensors in the aisles. */
const FRAMES = [760, 900, 1040];
const SENSORS = [830, 970];
/** Exhaust fans in the hall's far wall. */
const EXHAUSTS = [200, 284];

/** A slice of the mill, full height, starting at `x`: what a phone frames at a time. */
const slice = (x: number, width = 340): MillBox => ({ x, y: VIEW.y, width, height: VIEW.height });

/**
 * The humidification plant as the film sees it: the whole section, the camera's framing for each
 * beat, and the labels pinned to each job's equipment.
 */
export const humidificationMill: MillDrawing = {
  view: VIEW,
  wide: {
    opening: VIEW,
    condition: { x: 0, y: 90, width: 520, height: 310 },
    water: { x: 0, y: 100, width: 640, height: 340 },
    distribute: { x: 380, y: 90, width: 820, height: 310 },
    control: VIEW,
  },
  narrow: {
    // A fly-over, plant room to the mill floor, with everything running.
    opening: [slice(0, 400), slice(800, 400)],
    // In through the louvres, through the sprays and the eliminator.
    condition: [slice(0), slice(160)],
    // From the pump, along the manifold and up the headers.
    water: [slice(220), slice(0)],
    // Through the fan, up the riser, along the duct to the diffusers, out through the exhaust fans.
    distribute: [slice(380), slice(620), slice(860)],
    // In the caption's order: the sensors on the floor, then the panel and AURA 5.0.
    control: [slice(800), slice(440)],
  },
  tags: [
    { zone: "condition", label: "Air washer", at: [64, 152], to: [52, 124] },
    { zone: "condition", label: "Spray nozzles", at: [188, 172], to: [208, 124] },
    { zone: "condition", label: "Eliminator", at: [351, 156], to: [366, 124] },
    { zone: "water", label: "Spray headers", at: [256, 162], to: [272, 124] },
    { zone: "water", label: "Washer tank", at: [88, 360], to: [100, 410] },
    { zone: "water", label: "Water supply pump", at: [454, 380], to: [470, 410] },
    { zone: "distribute", label: "Supply fan", at: [526, 180], to: [500, 124], align: "end" },
    { zone: "distribute", label: "Diffusers", at: [760, 148], to: [786, 178] },
    { zone: "distribute", label: "Exhaust fans", at: [1171, 209], to: [1150, 244], align: "end" },
    { zone: "control", label: "RH & temperature", at: [970, 296], to: [986, 262] },
    { zone: "control", label: "AURA 5.0", at: [644, 292], to: [672, 258] },
    { zone: "control", label: "Panel & HMI", at: [654, 344], to: [672, 312] },
  ],
};

/** A fan's impeller, as on a flow diagram. */
const blades = (x: number, y: number) =>
  `M${x} ${y} q6 -9 0 -12 M${x} ${y} q9 6 12 0 M${x} ${y} q-6 9 0 12 M${x} ${y} q-9 -6 -12 0`;

/** A column of the eliminator's zigzag plates. */
const zigzag = (x: number) => {
  let d = `M${x} 156`;
  for (let y = 164, k = 1; y <= 308; y += 8, k++) d += ` L${x + (k % 2 ? 4 : 0)} ${y}`;
  return d;
};

/**
 * A section through a humidification plant and the mill it serves: outside air comes in through
 * louvres in the plant room's wall, through the air washer's sprays and eliminator, and the supply
 * fan sends it up the riser and along the duct to the diffusers over the mill floor, where exhaust
 * fans draw the used air out. Each job's equipment is a zone (`data-z`) that the film lights up;
 * flows (`mill-flow`) show where the air and the water go. Not to scale.
 */
export function HumidificationMill() {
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
        {/* Plant room: flat roof, louvres in its outer wall, an opening for the duct into the hall. */}
        <path d="M20 380 V312 M20 152 V104 H660 V116 M660 144 V380" />
        {/* Mill hall under a monitor roof, with openings for the exhaust fans. */}
        <path d="M660 104 H820 V80 H1000 V104 H1180 V186 M1180 214 V270 M1180 298 V380" />
        <path d="M823 84 V100 M997 84 V100" className="mill-glass" />
        <path d="M820 104 H1000" className="mill-ceiling" />
      </g>

      {/* ---------- Ring frames on the mill floor ---------- */}
      <g className="mill-machine">
        {FRAMES.map((x) => (
          <g key={x}>
            <rect x={x - 56} y={344} width={112} height={36} rx={3} />
            <path d={Array.from({ length: 14 }, (_, k) => `M${x - 52 + k * 8} 344 V336`).join(" ")} />
          </g>
        ))}
      </g>

      {/* ---------- 01 Wash: louvres, the washer's casing and its distribution plate ---------- */}
      <g data-z="condition">
        <path
          d={Array.from({ length: 13 }, (_, k) => `M13 ${158 + k * 12} L27 ${164 + k * 12}`).join(" ")}
          className="mill-part-line"
        />
        <rect x={44} y={152} width={376} height={160} rx={4} className="mill-part" />
        <path d="M72 160 V304" strokeDasharray="4 3" className="mill-part-line" />
      </g>

      {/* ---------- 02 Pump: tank, pump, manifold and spray headers ---------- */}
      <g data-z="water">
        <path d="M52 360 V380 M412 360 V380" className="mill-part-line" />
        <rect x={44} y={312} width={376} height={48} rx={2} className="mill-part" />
        <path
          d={`M50 324 q6 -4 12 0${" t12 0".repeat(29)}`}
          className="mill-part-line"
        />
        {/* Suction from the tank to the pump; the manifold carries its water under the tank to the headers. */}
        <path d="M420 341 H457 V360 M420 347 H451 V360" className="mill-part-line" />
        <rect x={128} y={366} width={316} height={8} rx={3} className="mill-part" />
        {HEADERS.map((x) => (
          <rect key={x} x={x - 3} y={160} width={6} height={206} rx={2} className="mill-part" />
        ))}
        <circle cx={454} cy={370} r={10} className="mill-part" />
        <path d="M464 369 H468" className="mill-part-line" />
        <rect x={468} y={362} width={28} height={14} rx={3} className="mill-part" />
        <path
          d={`M424 344 H454 V358 M444 370 H136 V166 ${HEADERS.slice(1)
            .map((x) => `M${x} 370 V166`)
            .join(" ")} M166 298 V320 M226 298 V320 M286 298 V320`}
          className="mill-flow"
        />
      </g>

      {/* ---------- 01 Wash: nozzles and their sprays, the eliminator, the air through them ---------- */}
      <g data-z="condition">
        <path d={HEADERS.flatMap((x) => NOZZLES.map((y) => `M${x - 3} ${y} H${x - 7}`)).join(" ")} className="mill-part-line" />
        <path d={DROPLETS} className="mill-dot" />
        {HEADERS.flatMap((x) =>
          NOZZLES.map((y) => <circle key={`${x}-${y}`} cx={x - 8} cy={y} r={1.6} className="mill-dot" />),
        )}
        <path d={ELIMINATOR.map(zigzag).join(" ")} className="mill-part-line" />
        <path d={`M0 ${MID} H420`} className="mill-flow" />
      </g>

      {/* ---------- 03 Supply: supply fan, riser and duct, diffusers, exhaust fans ---------- */}
      <g data-z="distribute">
        {/* The transition from the washer to the fan, and the fan's stand. */}
        <path d="M508 284 V380 M568 284 V380" className="mill-part-line" />
        <path d="M420 152 L496 180 V284 L420 312 Z" className="mill-part" />
        {/* Axial fan: casing, the impeller's hub and blades, the motor on its struts. */}
        <rect x={496} y={180} width={84} height={104} rx={4} className="mill-part" />
        <path d="M532 232 H546 M560 219 V180 M560 245 V284" className="mill-part-line" />
        <path
          d="M520 220 L525 186 L533 186 L532 220 Z M520 244 L514 278 L522 278 L532 244 Z"
          className="mill-part"
        />
        <path d="M524 220 H532 V244 H524 Q512 244 512 232 Q512 220 524 220 Z" className="mill-part" />
        <rect x={546} y={219} width={28} height={26} rx={4} className="mill-part" />
        {/* Up the riser and along the duct, with a diffuser over each frame. */}
        <path d="M580 284 V120 H1150 V140 H614 V284 Z" className="mill-part" />
        {FRAMES.map((x) => (
          <path key={x} d={`M${x - 11} 140 H${x + 11} L${x + 7} 148 H${x - 7} Z`} className="mill-part" />
        ))}
        {EXHAUSTS.map((y) => (
          <g key={y}>
            <circle cx={1180} cy={y} r={13} className="mill-part" />
            <path d={blades(1180, y)} className="mill-part-line" />
          </g>
        ))}
        <path d={`M420 ${MID} H597 V130 H1144`} className="mill-flow" />
        {FRAMES.map((x) => (
          <path
            key={x}
            d={`M${x} 150 V214 M${x - 4} 150 L${x - 22} 210 M${x + 4} 150 L${x + 22} 210`}
            className="mill-flow"
          />
        ))}
        <path d={EXHAUSTS.map((y) => `M1140 ${y} H1198`).join(" ")} className="mill-flow" />
      </g>

      {/* ---------- 04 Control: sensors on the floor, panel and HMI, AURA 5.0 ---------- */}
      <g data-z="control">
        {SENSORS.map((x) => (
          <g key={x}>
            <path d={`M${x} 140 V290`} className="mill-part-line" />
            <circle cx={x} cy={296} r={9} className="mill-pulse" />
            <circle cx={x} cy={296} r={4.5} className="mill-part" />
            <circle cx={x} cy={296} r={1.5} className="mill-dot" />
          </g>
        ))}
        <rect x={626} y={316} width={28} height={64} rx={1.5} className="mill-part" />
        <rect x={630} y={322} width={20} height={13} rx={1} className="mill-part-line" />
        <circle cx={634} cy={344} r={1.6} className="mill-dot" />
        <circle cx={640} cy={344} r={1.6} className="mill-dot" />
        <path d="M640 352 V374 M640 316 V299" className="mill-part-line" />
        <circle cx={640} cy={296} r={3} className="mill-part" />
        <path d="M632 290 a10 10 0 0 1 16 0 M627 284 a17 17 0 0 1 26 0" className="mill-part-line" />
        <path d="M640 316 V302" className="mill-flow mill-signal" />
      </g>

      {/* ---------- Leaders from each label to its equipment ---------- */}
      {humidificationMill.tags.map((tag) => (
        <g key={tag.label} data-z={tag.zone} className="mill-leader" style={tagOrder(humidificationMill.tags, tag)}>
          <path d={`M${tag.at[0]} ${tag.at[1]} L${tag.to[0]} ${tag.to[1]}`} />
          <path d={`M${tag.at[0]} ${tag.at[1]} h0.01`} className="mill-pin" />
        </g>
      ))}

      {/*
        ---------- Areas, as a dimension line under the section ----------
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
