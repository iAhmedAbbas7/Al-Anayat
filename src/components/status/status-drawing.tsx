import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";

/**
 * What the duct run on a status screen shows:
 * - `missing`: the run stops at an open flange and the air spills out; the length that should
 *   follow is drawn in phantom lines, dimensioned "404" (page not found).
 * - `fault`: the run is complete, but a damper is shut and the air stops at it (an error).
 * - `planned`: only the first length is built; the rest is drawn in phantom lines (a page to come).
 */
export type DrawingState = "missing" | "fault" | "planned";

/**
 * Drawing units. The fan sits low on the left; its riser turns into a duct along y = AXIS. The
 * view frames what every state draws (x 92 to 624) with a margin each side.
 */
const VIEW = { x: 60, width: 600, height: 380 };
const FAN = { x: 150, y: 262, radius: 58 };
/** Duct walls, and the riser's walls up from the fan's casing. */
const DUCT = { top: 96, bottom: 136 };
const AXIS = (DUCT.top + DUCT.bottom) / 2;
const RISER = { left: 130, right: 170 };

const r = (value: number) => Math.round(value * 10) / 10;
/** Where the riser's walls meet the fan's casing. */
const RISER_FOOT = r(FAN.y - Math.sqrt(FAN.radius ** 2 - ((RISER.right - RISER.left) / 2) ** 2));

const CASING = `M${RISER.right} ${RISER_FOOT} A${FAN.radius} ${FAN.radius} 0 1 1 ${RISER.left} ${RISER_FOOT}`;
/** The fan's stand: legs from the casing to a base plate. */
const STAND = (() => {
  const foot = r(FAN.y + Math.sqrt(FAN.radius ** 2 - 30 ** 2));
  return `M${FAN.x - 30} ${foot} L${FAN.x - 38} 338 M${FAN.x + 30} ${foot} L${FAN.x + 38} 338 M${FAN.x - 54} 338 H${FAN.x + 54}`;
})();
/** Backward-curved blades round the hub. */
const BLADES = Array.from({ length: 10 }, (_, k) => {
  const angle = (k / 10) * 2 * Math.PI;
  const [x0, y0] = [FAN.x + 13 * Math.cos(angle), FAN.y + 13 * Math.sin(angle)];
  const [x1, y1] = [FAN.x + 33 * Math.cos(angle + 0.42), FAN.y + 33 * Math.sin(angle + 0.42)];
  return `M${r(x0)} ${r(y0)} L${r(x1)} ${r(y1)}`;
}).join(" ");

/** The riser and the duct's walls, built as far as `end`; its outer corner is rounded. */
const walls = (end: number) =>
  `M${RISER.left} ${RISER_FOOT} V${DUCT.top + 30} Q${RISER.left} ${DUCT.top} ${RISER.left + 30} ${DUCT.top} H${end} ` +
  `M${RISER.right} ${RISER_FOOT} V${DUCT.bottom} H${end}`;
/** A flanged joint across the duct. */
const flange = (x: number) => `M${x} ${DUCT.top - 6} V${DUCT.bottom + 6}`;
/** A blank flange closing the duct at x: two plates. */
const blank = (x: number) => `${flange(x)} M${x + 4} ${DUCT.top - 4} V${DUCT.bottom + 4}`;
/** The air's path: up from the impeller, round the bend and along the duct to `end`. */
const air = (end: number) =>
  `M${FAN.x} ${FAN.y - 36} V${DUCT.bottom} Q${FAN.x} ${AXIS} ${FAN.x + 20} ${AXIS} H${end}`;
/** A diffuser under the duct at x: its neck, its body and a vane. */
const diffuser = (x: number) =>
  `M${x - 10} ${DUCT.bottom} V148 M${x + 10} ${DUCT.bottom} V148 M${x - 22} 148 H${x + 22} L${x + 32} 168 H${x - 32} Z M${x - 27} 158 H${x + 27}`;

const vars = (values: Record<string, string>) => values as CSSProperties;

/** The open end of the `missing` run, and the length that should follow it. */
const OPEN = 380;
const PLANNED_END = 600;
/** Air spilling out of the open end, spreading as it goes. */
const SPILL = [-2, -1, 0, 1, 2].map(
  (k) =>
    `M${OPEN + 6} ${AXIS + k * 7} Q${OPEN + 50} ${AXIS + k * 9} ${OPEN + 90 - Math.abs(k) * 6} ${AXIS + k * 16}`,
);
const DAMPER = 320;

export function StatusDrawing({ state, className }: { state: DrawingState; className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={`${VIEW.x} 0 ${VIEW.width} ${VIEW.height}`}
      className={cn("status-drawing overflow-visible", className)}
    >
      {/* The supply fan: casing, stand, and the impeller turning in it. */}
      <path d={CASING} className="status-line status-body" />
      <path
        d={`M${RISER.left - 6} ${RISER_FOOT - 6} H${RISER.right + 6} ${STAND}`}
        className="status-fine"
      />
      <g className="status-impeller">
        <circle cx={FAN.x} cy={FAN.y} r={36} className="status-fine" />
        <path d={BLADES} className="status-fine" />
        <circle cx={FAN.x} cy={FAN.y} r={9} className="status-line" />
      </g>
      <text x={FAN.x} y={366} textAnchor="middle" className="status-label max-sm:hidden">
        SUPPLY FAN
      </text>

      {state === "missing" ? (
        <>
          <path d={`${walls(OPEN)} ${flange(260)} ${flange(OPEN)}`} className="status-line" />
          <path d={air(OPEN - 6)} className="status-flow" />
          {SPILL.map((d, index) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="status-spill"
              style={vars({ "--delay": `${index * 0.28}s` })}
            />
          ))}
          {/* The length that should be there. */}
          <path
            d={`M${OPEN} ${DUCT.top} H${PLANNED_END} M${OPEN} ${DUCT.bottom} H${PLANNED_END} ${flange(490)} ${flange(PLANNED_END)}`}
            className="status-phantom"
          />
          {/* Its dimension: 404. */}
          <path
            d={`M${OPEN} ${DUCT.top - 10} V40 M${PLANNED_END} ${DUCT.top - 10} V40 M${OPEN + 8} 50 H${PLANNED_END - 8}`}
            className="status-dim"
          />
          <path
            d={`M${OPEN} 50 l10 -4 v8 z M${PLANNED_END} 50 l-10 -4 v8 z`}
            className="status-arrow"
          />
          <text x={(OPEN + PLANNED_END) / 2} y={38} textAnchor="middle" className="status-code">
            404
          </text>
          <circle cx={OPEN} cy={AXIS} r={9} className="status-ping" />
          <path
            d={`M${OPEN + 10} ${DUCT.bottom + 12} L${OPEN + 46} 206 H${OPEN + 216}`}
            className="status-dim max-sm:hidden"
          />
          <text x={OPEN + 50} y={198} className="status-label max-sm:hidden">
            NO CONNECTION
          </text>
        </>
      ) : null}

      {state === "fault" ? (
        <>
          <path
            d={`${walls(620)} ${flange(260)} ${flange(380)} ${flange(500)} ${blank(620)}`}
            className="status-line"
          />
          <path d={`${diffuser(440)} ${diffuser(560)}`} className="status-fine" />
          <path d={air(DAMPER - 8)} className="status-flow" />
          {/* The damper, shut across the duct, with its actuator above. */}
          <path d={`M${DAMPER} ${DUCT.top} V80`} className="status-line" />
          <path d={`M${DAMPER} ${DUCT.top + 3} V${DUCT.bottom - 3}`} className="status-blade" />
          <circle cx={DAMPER} cy={AXIS} r={3} className="status-line status-body" />
          <rect
            x={DAMPER - 14}
            y={62}
            width={28}
            height={18}
            rx={3}
            className="status-line status-body"
          />
          <circle cx={DAMPER} cy={AXIS} r={9} className="status-ping" />
          <path
            d={`M${DAMPER + 14} 66 L${DAMPER + 50} 34 H${DAMPER + 236}`}
            className="status-dim max-sm:hidden"
          />
          <text x={DAMPER + 54} y={26} className="status-label max-sm:hidden">
            FLOW INTERRUPTED
          </text>
        </>
      ) : null}

      {state === "planned" ? (
        <>
          <path d={`${walls(260)} ${blank(260)}`} className="status-line" />
          <path d={air(252)} className="status-flow" />
          <path
            d={`M264 ${DUCT.top} H620 M264 ${DUCT.bottom} H620 ${flange(380)} ${flange(500)} ${flange(620)} ${diffuser(440)} ${diffuser(560)}`}
            className="status-phantom"
          />
          {/* A revision mark on what is still to be built. */}
          <path d="M430 76 L440 58 L450 76 Z" className="status-dim" />
          <text x={440} y={73} textAnchor="middle" className="status-rev">
            1
          </text>
          <text x={460} y={72} className="status-label max-sm:hidden">
            NEXT PHASE
          </text>
        </>
      ) : null}
    </svg>
  );
}
