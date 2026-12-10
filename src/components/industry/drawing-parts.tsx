import { TAU } from "@/lib/math";
import { line, type Point } from "@/lib/path";

import { offsetFrom, PROCESS_HEIGHT, PROCESS_LENGTH } from "./drawing";

interface Box {
  readonly from: number;
  readonly to: number;
  readonly top: number;
  readonly bottom: number;
}

const OVERHEAD_AIR = [
  { v: -112, wave: 420, speed: "13s" },
  { v: -128, wave: 520, speed: "17s" },
] as const;

export function BoxRect({ box, rx, className }: { box: Box; rx: number; className?: string }) {
  return (
    <rect
      x={box.from}
      y={box.top}
      width={box.to - box.from}
      height={box.bottom - box.top}
      rx={rx}
      className={className}
    />
  );
}

export function StageBounds({ stages }: { stages: number }) {
  return (
    <path
      d={Array.from(
        { length: stages - 1 },
        (_, k) => `M${((k + 1) * PROCESS_LENGTH) / stages} 8 V${PROCESS_HEIGHT - 6}`,
      ).join(" ")}
      className="thread-bounds"
    />
  );
}

export function AirStream({ d, flow }: { d: string; flow: string }) {
  return (
    <>
      <path d={d} className="thread-air" />
      <path d={d} className="thread-air-flow" style={{ "--flow": flow }} />
    </>
  );
}

export function OverheadAir({ mid }: { mid: number }) {
  const at = offsetFrom(mid);
  return OVERHEAD_AIR.map(({ v, wave, speed }) => {
    const points: Point[] = [];
    for (let u = 12; u <= PROCESS_LENGTH - 12; u += 20)
      points.push(at(u, v + Math.sin((u / wave) * TAU) * 4));
    return (
      <g key={v}>
        <AirStream d={line(points)} flow={speed} />
      </g>
    );
  });
}
