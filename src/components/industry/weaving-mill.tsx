import { millSlice, type MillBox, type MillDrawing } from "./mill";
import {
  ControlCabinet,
  MillFan,
  MillSensor,
  ReturnAirFilter,
  WasherChamber,
  WasherIntake,
} from "./mill-parts";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 404 };

const DEPARTMENTS = [
  { label: "Plant room", from: 20, to: 320 },
  { label: "Air-jet looms", from: 320, to: 731 },
  { label: "Terry looms", from: 731, to: 1180 },
] as const;

const TOOTH = 86;
const TEETH = Array.from({ length: 10 }, (_, index) => 320 + index * TOOTH);
const AIR_JET = [376, 464, 552, 640];
const TERRY = [824, 916, 1008, 1100];
const LOOMS = [...AIR_JET, ...TERRY];
const GRILLS = [420, 508, 596, 731, 870, 962, 1054, 1150];
const SENSORS = [508, 731, 962];
const DUCT_END = 1160;

const slice = millSlice(VIEW);

export const weavingMill: MillDrawing = {
  view: VIEW,
  departments: DEPARTMENTS,
  dimension: { line: 446, label: 439 },
  wide: {
    opening: VIEW,
    condition: { x: 0, y: 100, width: 460, height: 316 },
    distribute: { x: 270, y: 84, width: 930, height: 300 },
    filter: VIEW,
    control: VIEW,
  },
  narrow: {
    opening: [slice(0, 400), slice(800, 400)],
    condition: [slice(0), slice(130)],
    distribute: [slice(200), slice(520), slice(860)],
    filter: [slice(860), slice(420), slice(0)],
    control: [slice(540), slice(60)],
  },
  tags: [
    { zone: "condition", label: "Air dampers", at: [46, 150], to: [70, 128] },
    { zone: "condition", label: "Air washer", at: [218, 252], to: [206, 232], align: "end" },
    {
      zone: "condition",
      label: "Rotary water filter",
      at: [122, 374],
      to: [104, 396],
      align: "end",
    },
    { zone: "condition", label: "Air-tight steel door", at: [321, 372], to: [338, 396] },
    { zone: "distribute", label: "Diffusers", at: [652, 142], to: [678, 172] },
    { zone: "distribute", label: "Baffle plates", at: [654, 157], to: [682, 214] },
    { zone: "filter", label: "Rotary air filter", at: [74, 284], to: [100, 236] },
    {
      zone: "filter",
      label: "Floor suction grills",
      at: [1150, 378],
      to: [1144, 300],
      align: "end",
    },
    { zone: "control", label: "RH & temperature", at: [731, 296], to: [746, 262] },
    { zone: "control", label: "Panel & HMI", at: [180, 175], to: [200, 175] },
    { zone: "control", label: "AURA 5.0", at: [166, 70], to: [184, 64] },
  ],
};

function Loom({ x, terry = false }: { x: number; terry?: boolean }) {
  const back = x - 30;
  const front = x + 30;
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

export function WeavingMill() {
  return (
    <>
      <g className="mill-shell">
        <path d="M8 380 H60 M88 380 H1192" className="mill-ground" />
        <path d="M60 384 H40 V408 H1166 V384 H88" />
        <path d="M20 380 V202 M20 148 V104 H320 V116 M320 138 V322" />
        <path d={`M320 104 ${TEETH.map((x) => `L${x} 66 L${x + TOOTH} 104`).join(" ")} V380`} />
        {TEETH.map((x) => (
          <path key={x} d={`M${x + 3} 71 V101`} className="mill-glass" />
        ))}
        <path d="M320 104 H1180" className="mill-ceiling" />
      </g>

      <g className="mill-machine">
        {LOOMS.map((x) => (
          <Loom key={x} x={x} terry={TERRY.includes(x)} />
        ))}
      </g>

      <g data-z="condition">
        <WasherIntake />
        <rect x={112} y={288} width={24} height={26} rx={2} className="mill-part" />
        <path d="M116 296 H132 M116 306 H132" className="mill-part-line" />
        <path d="M104 301 H148" className="mill-flow" />
        <WasherChamber />
        <rect x={118} y={352} width={18} height={22} rx={3} className="mill-part" />
        <path d="M136 363 H150 M127 356 V370" className="mill-part-line" />
        <MillFan x={300} y={300} radius={14} />
        <path d="M286 300 H272" className="mill-part-line" />
        <path d="M262 300 H286" className="mill-flow" />
        <rect x={314} y={322} width={13} height={58} rx={1.5} className="mill-part" />
        <path d="M317 326 V376 M323 350 V354" className="mill-part-line" />
      </g>

      <g data-z="distribute">
        <path d="M293 286 V136 M307 286 V136" className="mill-part-line" />
        <rect x={293} y={118} width={DUCT_END - 293} height={18} rx={4} className="mill-part" />
        {LOOMS.map((x) => (
          <g key={x}>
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

      <g data-z="filter">
        <ReturnAirFilter grills={GRILLS} flowTop={366} ductEnd={1158} />
      </g>

      <g data-z="control">
        {SENSORS.map((x) => (
          <g key={x}>
            <path d={`M${x} 136 V290`} className="mill-part-line" />
            <MillSensor x={x} y={296} />
          </g>
        ))}
        <ControlCabinet />
      </g>
    </>
  );
}
