import type { CSSProperties, ReactNode } from "react";

import { scopeLabels } from "@/content/projects";
import type { RegisterEntry } from "@/content/register";
import type { ProjectScope } from "@/content/types";

/**
 * One plan of a mill, the same for every project, with the parts a project covered picked out: its
 * humidification plants (as many as it had) and the air they send over the looms (as many as it
 * served), PLC control, the return air to the filtration plant, the power house, the A/C plant and
 * energy-saving fans. The rest stays dashed. Plan view, not to scale; `data-scope` drives it (see
 * globals.css).
 */

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const VIEW = { width: 800, height: 500 } as const;

const AC: Box = { x: 32, y: 36, w: 188, h: 68 };
const PLANT: Box = { x: 32, y: 124, w: 188, h: 272 };
const CONTROL: Box = { x: 32, y: 412, w: 188, h: 52 };
const HALL: Box = { x: 244, y: 36, w: 352, h: 428 };
const FILTER: Box = { x: 628, y: 36, w: 140, h: 188 };
const POWER: Box = { x: 628, y: 276, w: 140, h: 188 };
/** Where the looms stand: clear of the supply header, the return trench and the sensor line. */
const FLOOR: Box = { x: 274, y: 74, w: 290, h: 334 };

/** Supply air: a header along the hall's west wall, and ducts across the hall under the roof. */
const HEADER_X = 260;
const DUCTS = [112, 196, 280, 364];
const DUCT_END = 566;
const DIFFUSERS = [284, 324, 364, 404, 444, 484, 524, 564];
/** Return air: a trench along the east wall, out to the filtration plant. */
const TRENCH_X = 582;
const RETURN_Y = 128;
const GRILLS = [400, 348, 296, 244, 192];
/** Humidity and temperature sensors along the south wall, wired to the PLC. */
const SENSOR_Y = 436;
const SENSORS = [330, 426, 522];

const round = (value: number) => Math.round(value * 10) / 10;
const at = (x: number, y: number) =>
  ({ left: `${(x / VIEW.width) * 100}%`, top: `${(y / VIEW.height) * 100}%` }) as CSSProperties;

/** The plant room's washers, stacked: as many as the project had, each the depth a washer takes. */
function bays(count: number) {
  const gap = count > 4 ? 7 : 12;
  const height = Math.min(84, (PLANT.h - 40 - gap * (count - 1)) / count);
  const stack = count * height + gap * (count - 1);
  const top = PLANT.y + (PLANT.h - stack) / 2;
  return Array.from({ length: count }, (_, index) => {
    const y = round(top + index * (height + gap));
    return { y, h: round(height), cy: round(y + height / 2) };
  });
}

/** The looms in rows, west to east; the fewer there are, the more floor each has. */
function looms(count: number) {
  const columns = Math.ceil(Math.sqrt((count * FLOOR.w) / FLOOR.h / 1.25));
  const rows = Math.ceil(count / columns);
  const cellW = FLOOR.w / columns;
  const cellH = FLOOR.h / rows;
  const w = Math.min(cellW * 0.72, 30);
  const h = Math.min(cellH * 0.42, 12);
  return Array.from({ length: count }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    return {
      x: round(FLOOR.x + column * cellW + (cellW - w) / 2),
      y: round(FLOOR.y + row * cellH + (cellH - h) / 2),
      w: round(w),
      h: round(h),
      column,
    };
  });
}

function Room({ box, className = "plan-room" }: { box: Box; className?: string }) {
  return <rect className={className} x={box.x} y={box.y} width={box.w} height={box.h} rx={6} />;
}

/** A fan's casing and impeller; the impeller turns while the fan runs. */
function Fan({ x, y, r }: { x: number; y: number; r: number }) {
  const blades = [0, 1, 2, 3]
    .map((blade) => {
      const angle = (blade * Math.PI) / 2;
      const bend = angle + 0.75;
      return `M${x} ${y}Q${round(x + Math.cos(bend) * r * 0.62)} ${round(y + Math.sin(bend) * r * 0.62)} ${round(x + Math.cos(angle) * r * 0.82)} ${round(y + Math.sin(angle) * r * 0.82)}`;
    })
    .join("");
  return (
    <g className="plan-fan">
      <circle cx={x} cy={y} r={round(r)} />
      <path d={blades} style={{ transformOrigin: `${x}px ${y}px` }} />
    </g>
  );
}

/** An air washer in plan, air from west to east: louvre, two spray banks, eliminator, fan. */
const WASHER = { x: 44, w: 164 } as const;

function Washer({ y, h, cy }: { y: number; h: number; cy: number }) {
  const nozzles = Math.max(2, Math.floor((h - 10) / 8));
  const reach = ((nozzles - 1) * 8) / 2;
  const louvre = round(Math.min(h * 0.3, 26));
  const folds = Math.max(2, Math.floor((h * 0.62) / 8));
  let eliminator = `M130 ${round(cy - folds * 4)}`;
  for (let fold = 0; fold < folds; fold++) eliminator += "l5 4l-5 4";
  return (
    <g>
      <rect className="plan-unit" x={WASHER.x} y={y} width={WASHER.w} height={h} rx={3} />
      <path
        className="plan-kit"
        d={[52, 57, 62].map((x) => `M${x} ${round(cy - louvre)}V${round(cy + louvre)}`).join("")}
      />
      {[92, 108].flatMap((x) =>
        Array.from({ length: nozzles }, (_, index) => (
          <circle
            key={`${x}-${index}`}
            className="plan-dot"
            cx={x}
            cy={round(cy - reach + index * 8)}
            r={1.5}
          />
        )),
      )}
      <path className="plan-kit" d={eliminator} />
      <Fan x={182} y={cy} r={Math.min(13, h * 0.32)} />
    </g>
  );
}

function Tag({
  x,
  y,
  scope,
  tone,
  children,
}: {
  x: number;
  y: number;
  scope?: ProjectScope;
  tone?: "plain";
  children: ReactNode;
}) {
  return (
    <span data-s={scope} data-tone={tone} className="plan-tag" style={at(x, y)}>
      <span>{children}</span>
    </span>
  );
}

/** What the hall holds, as far as the project says. */
function hallLabel(entry: RegisterEntry) {
  const platform = entry.loomPlatform ? `${entry.loomPlatform} looms` : null;
  if (entry.looms) return platform ? `${entry.looms} ${platform}` : `${entry.looms} looms`;
  return platform ?? "Mill floor";
}

export function MillPlan({ entry, hatchId }: { entry: RegisterEntry; hatchId: string }) {
  const humidification = entry.scopes.includes("humidification");
  const plants = humidification ? (entry.plants ?? 1) : 1;
  const washers = bays(plants);
  const first = washers[0];
  const last = washers[washers.length - 1];
  const headerTop = Math.min(DUCTS[0], first.cy);
  const headerBottom = Math.max(DUCTS[DUCTS.length - 1], last.cy);
  const supply = [
    ...washers.map(({ cy }) => `M${WASHER.x + WASHER.w} ${cy}H${HEADER_X}`),
    `M${HEADER_X} ${headerTop}V${headerBottom}`,
    ...DUCTS.map((y) => `M${HEADER_X} ${y}H${DUCT_END}`),
  ].join("");
  const trench = `M${TRENCH_X} 424V${RETURN_Y}H664`;

  return (
    <div className="plan relative aspect-8/5" data-scope={entry.scopes.join(" ")}>
      <svg
        aria-hidden
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="plan-svg absolute inset-0 size-full"
      >
        <defs>
          <pattern id={hatchId} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10L10 0" className="plan-hatch" />
          </pattern>
        </defs>

        {/* ---------- The hall: the looms, or its floor where the project gives no count ---------- */}
        <rect className="plan-hall" x={HALL.x} y={HALL.y} width={HALL.w} height={HALL.h} rx={6} />
        {entry.looms ? (
          <g key={entry.number}>
            {looms(entry.looms).map((loom, index) => (
              <rect
                key={index}
                className="plan-loom"
                x={loom.x}
                y={loom.y}
                width={loom.w}
                height={loom.h}
                rx={1.5}
                style={{ ["--c" as string]: loom.column } as CSSProperties}
              />
            ))}
          </g>
        ) : (
          <rect
            key={entry.number}
            className="plan-swap"
            x={FLOOR.x}
            y={FLOOR.y}
            width={FLOOR.w}
            height={FLOOR.h}
            rx={3}
            fill={`url(#${hatchId})`}
          />
        )}

        {/* ---------- A/C plant: two chillers, chilled water down to the washers ---------- */}
        <g data-s="ac-upgrade">
          <Room box={AC} />
          {[46, 130].map((x) => (
            <g key={x}>
              <rect className="plan-unit" x={x} y={54} width={76} height={40} rx={3} />
              <circle className="plan-kit" cx={x + 20} cy={74} r={10} />
              <circle className="plan-kit" cx={x + 56} cy={74} r={10} />
            </g>
          ))}
          <path className="plan-kit" d="M108 104V140M120 104V140" />
          <path className="plan-flow" d="M108 104V140M120 140V104" />
        </g>

        {/* ---------- Humidification: the washers, and the air they send over the looms ---------- */}
        <g data-s="humidification">
          <Room box={PLANT} />
          <g key={plants} className="plan-swap">
            {washers.map((washer) => (
              <Washer key={washer.y} {...washer} />
            ))}
          </g>
          <path className="plan-duct" d={supply} />
          {DUCTS.flatMap((y) =>
            DIFFUSERS.map((x) => (
              <circle key={`${x}-${y}`} className="plan-dot" cx={x} cy={y} r={2.6} />
            )),
          )}
          <path className="plan-flow" d={supply} />
        </g>

        {/* ---------- PLC control: the panel, wired to each washer and to the hall's sensors ---------- */}
        <g data-s="automation">
          <Room box={CONTROL} />
          <rect className="plan-unit" x={46} y={422} width={54} height={28} rx={3} />
          <rect className="plan-kit" x={52} y={428} width={26} height={12} rx={1.5} />
          <circle className="plan-dot" cx={89} cy={430} r={2} />
          <circle className="plan-dot" cx={89} cy={442} r={2} />
          <path
            className="plan-signal"
            d={`M46 ${SENSOR_Y}H38V${first.cy}${washers.map(({ cy }) => `M38 ${cy}H44`).join("")}M100 ${SENSOR_Y}H${SENSORS[SENSORS.length - 1]}`}
          />
          {SENSORS.map((x) => (
            <g key={x}>
              <circle className="plan-unit" cx={x} cy={SENSOR_Y} r={5.5} />
              <path
                className="plan-kit"
                d={`M${x - 3} ${SENSOR_Y}H${x + 3}M${x} ${SENSOR_Y - 3}V${SENSOR_Y + 3}`}
              />
            </g>
          ))}
        </g>

        {/* ---------- Filtration: return air down the trench to the drum filter, out by its fan ---------- */}
        <g data-s="filtration">
          <Room box={FILTER} />
          <path className="plan-duct" d={trench} />
          {GRILLS.map((y) => (
            <rect
              key={y}
              className="plan-unit"
              x={TRENCH_X - 5}
              y={y - 5}
              width={10}
              height={10}
              rx={1}
            />
          ))}
          <circle className="plan-unit" cx={688} cy={110} r={30} />
          <path
            className="plan-kit"
            d={[-18, -6, 6, 18]
              .map((dy) => {
                const half = round(Math.sqrt(30 ** 2 - dy ** 2));
                return `M${688 - half} ${110 + dy}H${688 + half}`;
              })
              .join("")}
          />
          <path className="plan-kit" d="M688 140V178H720" />
          <Fan x={734} y={178} r={14} />
          <path className="plan-flow" d={`${trench}M748 178H796`} />
        </g>

        {/* ---------- Power house: two gensets, fresh air in, exhaust fans out ---------- */}
        <g data-s="power-house">
          <Room box={POWER} />
          {[312, 392].map((y) => (
            <g key={y}>
              <rect className="plan-unit" x={648} y={y} width={74} height={40} rx={3} />
              <circle className="plan-kit" cx={668} cy={y + 20} r={9} />
              <path
                className="plan-kit"
                d={`M704 ${y + 8}V${y + 32}M710 ${y + 8}V${y + 32}M716 ${y + 8}V${y + 32}`}
              />
            </g>
          ))}
          <Fan x={748} y={332} r={12} />
          <Fan x={748} y={412} r={12} />
          <path className="plan-flow" d="M685 496V444M760 332H796M760 412H796" />
        </g>
      </svg>

      {/* Tags, in HTML so they stay crisp and legible at any size. */}
      <Tag x={HALL.x + 12} y={HALL.y} tone="plain">
        <span key={entry.number} className="block animate-rise-in motion-reduce:animate-none">
          {hallLabel(entry)}
        </span>
      </Tag>
      {/* On a room's edge: the top, or the bottom where the top is taken. */}
      {(
        [
          ["ac-upgrade", 44, AC.y],
          ["humidification", 44, PLANT.y],
          ["energy-saving-fans", 44, PLANT.y + PLANT.h],
          ["automation", 44, CONTROL.y + CONTROL.h],
          ["filtration", 640, FILTER.y],
          ["power-house", 640, POWER.y],
        ] as const
      ).map(([scope, x, y]) => (
        <Tag key={scope} x={x} y={y} scope={scope}>
          {scopeLabels[scope]}
        </Tag>
      ))}
    </div>
  );
}
