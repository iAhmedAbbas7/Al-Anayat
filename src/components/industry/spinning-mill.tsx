import { millSlice, type MillBox, type MillDrawing } from "./mill";
import {
  ControlCabinet,
  MillFan,
  MillSensor,
  ReturnAirFilter,
  WasherChamber,
  WasherIntake,
} from "./mill-parts";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 412 };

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
const HOODS = [
  { x: 436, top: 326 },
  { x: 484, top: 326 },
  { x: 533, top: 332 },
  { x: 575, top: 332 },
];
const GRILLS = [412, 512, 602, 652, 702, 886];
const SENSORS = [364, 553, 790, 922];
const SPINDLES = Array.from({ length: 28 }, (_, index) => 713 + index * 5.8);

const slice = millSlice(VIEW);

export const spinningMill: MillDrawing = {
  view: VIEW,
  departments: DEPARTMENTS,
  dimension: { line: 440, label: 458 },
  wide: {
    opening: VIEW,
    condition: { x: 0, y: 56, width: 780, height: 412 },
    extract: { x: 380, y: 150, width: 700, height: 318 },
    filter: VIEW,
    bale: { x: 900, y: 140, width: 300, height: 328 },
    control: VIEW,
  },
  narrow: {
    opening: [slice(0, 400), slice(800, 400)],
    condition: [slice(0), slice(250), slice(560)],
    extract: [slice(400), slice(630), slice(860)],
    filter: [slice(860), slice(420), slice(0)],
    bale: [{ x: 930, y: 120, width: 270, height: 300 }],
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

export function SpinningMill() {
  return (
    <>
      <g className="mill-shell">
        <path d="M8 380 H60 M88 380 H1192" className="mill-ground" />
        <path d="M60 384 H40 V408 H960 V384 H88" />
        <path d="M20 380 V202 M20 148 V104 H320 V116 M320 138 V380" />
        <path
          d={`M320 104 ${TEETH.map((x) => `L${x} 66 L${x + 80} 104`).join(" ")} V230 M960 248 V380`}
        />
        {TEETH.map((x) => (
          <path key={x} d={`M${x + 3} 71 V101`} className="mill-glass" />
        ))}
        <path d="M320 104 H960" className="mill-ceiling" />
        <path d="M960 170 H1124 M1140 170 H1180 V380" />
      </g>

      <g className="mill-machine">
        <rect x={332} y={348} width={66} height={32} rx={2} />
        <path d="M338 348 L346 330 H392 L398 348" />
        <rect x={416} y={346} width={40} height={34} rx={3} />
        <circle cx={436} cy={363} r={11} />
        <rect x={464} y={346} width={40} height={34} rx={3} />
        <circle cx={484} cy={363} r={11} />
        <rect x={516} y={352} width={34} height={28} rx={2} />
        <circle cx={528} cy={366} r={6} />
        <rect x={558} y={352} width={34} height={28} rx={2} />
        <circle cx={570} cy={366} r={6} />
        <rect x={604} y={354} width={40} height={26} rx={2} />
        <path d="M612 380 V368 H624 V380 M628 380 V368 H640 V380" />
        <rect x={654} y={338} width={40} height={42} rx={2} />
        <path d="M659 338 V330 M667 338 V330 M675 338 V330 M683 338 V330 M689 338 V330" />
        <rect x={706} y={344} width={170} height={36} rx={3} />
        <path d={SPINDLES.map((x) => `M${x.toFixed(1)} 344 V336`).join(" ")} />
        <rect x={890} y={350} width={64} height={30} rx={2} />
        <path d="M893 350 L896 340 H902 L905 350 M907 350 L910 340 H916 L919 350 M921 350 L924 340 H930 L933 350 M935 350 L938 340 H944 L947 350" />
      </g>

      <g data-z="condition">
        <WasherIntake />
        <WasherChamber />
        <rect x={296} y={352} width={16} height={22} rx={3} className="mill-part" />
        <path d="M286 363 H296" className="mill-part-line" />
        <path d="M293 286 V136 M307 286 V136" className="mill-part-line" />
        <MillFan x={300} y={300} radius={14} />
        <rect x={293} y={118} width={652} height={18} rx={4} className="mill-part" />
        {DIFFUSERS.map((x) => (
          <path
            key={x}
            d={`M${x - 11} 136 H${x + 11} L${x + 7} 144 H${x - 7} Z`}
            className="mill-part"
          />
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

      <g data-z="extract">
        {HOODS.map(({ x, top }) => (
          <path
            key={x}
            d={`M${x - 12} ${top + 10} H${x + 12} L${x + 6} ${top} H${x - 6} Z`}
            className="mill-part"
          />
        ))}
        {HOODS.map(({ x, top }) => (
          <path
            key={x}
            d={`M${x - 3} ${top} V246 M${x + 3} ${top} V246`}
            className="mill-part-line"
          />
        ))}
        <rect x={426} y={232} width={553} height={14} rx={3} className="mill-part" />
        <circle cx={994} cy={239} r={15} className="mill-part" />
        <path
          d="M994 239 q6 -9 0 -12 M994 239 q9 6 12 0 M994 239 q-6 9 0 12 M994 239 q-9 -6 -12 0"
          className="mill-part-line"
        />
        {HOODS.map(({ x, top }) => (
          <path key={x} d={`M${x} ${top - 2} V242`} className="mill-flow" />
        ))}
        <path d="M436 239 H979" className="mill-flow" />
      </g>

      <g data-z="filter">
        <ReturnAirFilter grills={GRILLS} flowTop={368} ductEnd={956} />
        <path d="M104 300 H148" className="mill-flow" />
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

      <g data-z="bale">
        <path d="M1052 259 V292 M1068 259 V292" className="mill-part-line" />
        <rect x={1036} y={292} width={50} height={46} rx={3} className="mill-part" />
        <path d="M1044 315 H1078 M1044 315 l5 -5 M1044 315 l5 5" className="mill-part-line" />
        <path d="M1086 330 H1104" className="mill-part-line" />
        <path d="M1104 380 V296 H1164 V380" className="mill-part-line" />
        <rect x={1104} y={296} width={60} height={10} rx={2} className="mill-part" />
        <rect x={1126} y={306} width={16} height={18} rx={2} className="mill-part" />
        <rect x={1110} y={324} width={48} height={6} rx={1} className="mill-part" />
        <rect x={1112} y={344} width={44} height={36} rx={2} className="mill-part" />
        <path d="M1112 356 H1156 M1112 368 H1156" className="mill-part-line" />
        <path d="M1060 261 V300 M1086 334 H1102" className="mill-flow" />
      </g>

      <g data-z="control">
        {SENSORS.map((x) => (
          <g key={x}>
            <MillSensor x={x} y={214} />
          </g>
        ))}
        <ControlCabinet />
      </g>
    </>
  );
}
