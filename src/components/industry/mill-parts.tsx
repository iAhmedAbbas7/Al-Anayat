import { fanBlades, zigzag } from "./mill";

const NOZZLE_COLUMNS = [176, 198, 220] as const;
const NOZZLE_ROWS = [272, 284, 296, 308, 320, 332] as const;

export function WasherIntake() {
  return (
    <>
      <path
        d="M13 154 L27 160 M13 166 L27 172 M13 178 L27 184 M13 190 L27 196"
        className="mill-part-line"
      />
      <rect x={34} y={150} width={24} height={50} rx={2} className="mill-part" />
      <path d="M38 162 H54 M38 175 H54 M38 188 H54" className="mill-part-line" />
      <path d="M0 175 H62 C96 175 112 232 148 268" className="mill-flow" />
    </>
  );
}

export function WasherChamber() {
  return (
    <>
      <rect x={150} y={252} width={136} height={100} rx={4} className="mill-part" />
      <path d={NOZZLE_COLUMNS.map((x) => `M${x} 266 V338`).join(" ")} className="mill-part-line" />
      {NOZZLE_COLUMNS.flatMap((x) =>
        NOZZLE_ROWS.map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} className="mill-dot" />
        )),
      )}
      <path d={zigzag(246, 262, 342, 10)} className="mill-part-line" />
      <rect x={150} y={352} width={136} height={22} rx={2} className="mill-part" />
      <path
        d="M156 362 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0"
        className="mill-part-line"
      />
    </>
  );
}

export function MillFan({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={radius} className="mill-part" />
      <path d={fanBlades(x, y)} className="mill-part-line" />
    </>
  );
}

export function ReturnAirFilter({
  grills,
  flowTop,
  ductEnd,
}: {
  grills: readonly number[];
  flowTop: number;
  ductEnd: number;
}) {
  return (
    <>
      {grills.map((x) => (
        <rect key={x} x={x - 8} y={378} width={16} height={4} rx={1} className="mill-part" />
      ))}
      <path d="M60 384 V346 M88 384 V346" className="mill-part-line" />
      <circle cx={74} cy={314} r={30} className="mill-part" />
      <circle cx={74} cy={314} r={21} className="mill-part-line" />
      <path
        d="M74 293 V335 M53 314 H95 M59 299 L89 329 M89 299 L59 329"
        className="mill-part-line"
      />
      {grills.map((x) => (
        <path key={x} d={`M${x} ${flowTop} V394`} className="mill-flow" />
      ))}
      <path d={`M${ductEnd} 396 H74 V346`} className="mill-flow" />
    </>
  );
}

export function MillSensor({ x, y }: { x: number; y: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={9} className="mill-pulse" />
      <circle cx={x} cy={y} r={4.5} className="mill-part" />
      <circle cx={x} cy={y} r={1.5} className="mill-dot" />
    </>
  );
}

export function ControlCabinet() {
  return (
    <>
      <rect x={136} y={146} width={44} height={58} rx={2} className="mill-part" />
      <rect x={142} y={152} width={32} height={20} rx={1.5} className="mill-part-line" />
      <path d="M158 178 V200" className="mill-part-line" />
      <circle cx={146} cy={188} r={1.6} className="mill-dot" />
      <circle cx={152} cy={188} r={1.6} className="mill-dot" />
      <path d="M158 146 V82" className="mill-part-line" />
      <circle cx={158} cy={78} r={3} className="mill-part" />
      <path d="M150 72 a10 10 0 0 1 16 0 M145 66 a17 17 0 0 1 26 0" className="mill-part-line" />
      <path d="M158 146 V108" className="mill-flow mill-signal" />
    </>
  );
}
