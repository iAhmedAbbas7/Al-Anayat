import type { CSSProperties } from "react";

import type { AirSampleKind } from "@/content/about";
import { cn } from "@/lib/cn";

/**
 * What an industry puts into its air, seen through a lens: lint and fibre, heat, dust or rubber
 * particles, carried across by the airflow (heat rises through it). Three layers of particles,
 * far to near, move at their own speeds, each a field drawn twice and slid by one field's length,
 * so it loops without a seam. Only whole layers move (by transform), so the browser composites the
 * motion instead of repainting the drawing.
 */

type Particle =
  | { readonly shape: "path"; readonly d: string; readonly x: number; readonly y: number }
  | { readonly shape: "circle"; readonly r: number; readonly x: number; readonly y: number };

interface Layer {
  readonly particles: readonly Particle[];
  /** Fill for specks and granules, stroke for fibres and heat. */
  readonly colour: string;
  readonly stroke?: number;
  readonly seconds: number;
}

/** How far a particle can reach from its position, so those near an edge also wrap to the other. */
const REACH = 40;

/** A seeded random generator: every render draws the same sample, on the server and in the browser. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A short, curved fibre of lint. */
function fibre(random: () => number, scale: number) {
  const length = (9 + random() * 16) * scale;
  const angle = random() * Math.PI * 2;
  const dx = Math.cos(angle) * length;
  const dy = Math.sin(angle) * length;
  const bend = (random() - 0.5) * length * 0.9;
  const cx = dx / 2 - Math.sin(angle) * bend;
  const cy = dy / 2 + Math.cos(angle) * bend;
  return `M0 0q${round(cx)} ${round(cy)} ${round(dx)} ${round(dy)}`;
}

/** An irregular granule of rubber. */
function granule(random: () => number, radius: number) {
  const corners = 6 + Math.floor(random() * 3);
  let d = "";
  for (let corner = 0; corner < corners; corner++) {
    const angle = (corner / corners) * Math.PI * 2 + random() * 0.45;
    const reach = radius * (0.7 + random() * 0.45);
    d += `${corner ? "L" : "M"}${round(Math.cos(angle) * reach)} ${round(Math.sin(angle) * reach)}`;
  }
  return `${d}Z`;
}

/** A rising, wavering wisp of heat. */
function wisp(random: () => number, height: number) {
  const sway = (2.5 + random() * 3.5) * (random() < 0.5 ? -1 : 1);
  const step = height / 4;
  return `M0 0q${round(sway)} ${round(-step / 2)} 0 ${round(-step)}t0 ${round(-step)}t0 ${round(-step)}t0 ${round(-step)}`;
}

/** Each kind's layers, far to near: how many particles, how big, what colour, how fast. */
function layersOf(kind: AirSampleKind, field: number): readonly Layer[] {
  const random = seeded({ lint: 11, heat: 23, dust: 37, rubber: 41 }[kind] * 1000 + field);
  const area = (field / 400) ** 2;
  const count = (n: number) => Math.max(3, Math.round(n * area));
  const spot = () => ({ x: round(random() * field), y: round(random() * field) });
  const specks = (n: number, min: number, max: number): Particle[] =>
    Array.from({ length: count(n) }, () => ({
      shape: "circle",
      r: round(min + random() * (max - min)),
      ...spot(),
    }));
  const paths = (n: number, draw: () => string): Particle[] =>
    Array.from({ length: count(n) }, () => ({ shape: "path", d: draw(), ...spot() }));

  switch (kind) {
    case "lint":
      return [
        {
          particles: [...specks(28, 0.6, 1.1), ...paths(18, () => fibre(random, 0.75))],
          colour: "#bfc5c8",
          stroke: 1.1,
          seconds: 42,
        },
        {
          particles: [...specks(10, 0.9, 1.5), ...paths(15, () => fibre(random, 1.05))],
          colour: "#879093",
          stroke: 1.5,
          seconds: 27,
        },
        {
          particles: paths(9, () => fibre(random, 1.45)),
          colour: "#26292b",
          stroke: 1.9,
          seconds: 17,
        },
      ];
    case "dust":
      return [
        { particles: specks(110, 0.6, 1.2), colour: "#bfc5c8", seconds: 42 },
        { particles: specks(64, 1, 1.9), colour: "#879093", seconds: 27 },
        { particles: specks(30, 1.6, 2.8), colour: "#3e4346", seconds: 17 },
      ];
    case "rubber":
      return [
        {
          particles: [...specks(30, 0.6, 1.1), ...paths(20, () => granule(random, 2.6))],
          colour: "#a3aaac",
          seconds: 42,
        },
        { particles: paths(14, () => granule(random, 4)), colour: "#3e4346", seconds: 27 },
        { particles: paths(8, () => granule(random, 6.4)), colour: "#142538", seconds: 17 },
      ];
    case "heat":
      return [
        {
          particles: paths(13, () => wisp(random, 46 + random() * 20)),
          colour: "rgb(251 191 36 / 0.4)",
          stroke: 1.1,
          seconds: 19,
        },
        {
          particles: paths(8, () => wisp(random, 66 + random() * 26)),
          colour: "rgb(245 158 11 / 0.55)",
          stroke: 1.5,
          seconds: 13,
        },
        {
          particles: paths(5, () => wisp(random, 96 + random() * 34)),
          colour: "rgb(234 88 12 / 0.55)",
          stroke: 2,
          seconds: 8.5,
        },
      ];
  }
}

/** A particle and, where it reaches over an edge, its twin on the other side (the field tiles). */
function placements(particle: Particle, field: number, vertical: boolean) {
  const along = vertical ? particle.y : particle.x;
  const shifts = [0];
  if (along < REACH) shifts.push(field);
  if (along > field - REACH) shifts.push(-field);
  return shifts.map((shift) =>
    vertical ? { x: particle.x, y: particle.y + shift } : { x: particle.x + shift, y: particle.y },
  );
}

function Field({ layer, field, vertical }: { layer: Layer; field: number; vertical: boolean }) {
  const stroked = layer.stroke !== undefined;
  return (
    <svg
      viewBox={`0 0 ${field} ${field}`}
      className={vertical ? "h-1/2 w-full" : "h-full w-1/2"}
      fill={stroked ? "none" : layer.colour}
      stroke={stroked ? layer.colour : "none"}
      strokeWidth={layer.stroke}
      strokeLinecap="round"
    >
      {layer.particles.flatMap((particle, index) =>
        placements(particle, field, vertical).map(({ x, y }, twin) =>
          particle.shape === "circle" ? (
            <circle
              key={`${index}-${twin}`}
              cx={x}
              cy={y}
              r={particle.r}
              fill={layer.colour}
              stroke="none"
            />
          ) : (
            <path key={`${index}-${twin}`} d={particle.d} transform={`translate(${x} ${y})`} />
          ),
        ),
      )}
    </svg>
  );
}

/** The airflow the particles ride: a few still streamlines across the lens. */
function Streamlines({ field }: { field: number }) {
  const lines = field >= 400 ? [0.22, 0.38, 0.54, 0.7, 0.84] : [0.3, 0.55, 0.78];
  return (
    <svg
      viewBox={`0 0 ${field} ${field}`}
      className="absolute inset-0 size-full"
      fill="none"
      stroke="rgb(24 152 208 / 0.2)"
      strokeWidth={field >= 400 ? 1 : 0.8}
    >
      {lines.map((at, index) => {
        const y = round(field * at);
        const swing = field * 0.035 * (index % 2 ? -1 : 1);
        return (
          <path
            key={at}
            d={`M${-field * 0.05} ${y}C${field * 0.3} ${round(y - swing)} ${field * 0.62} ${round(y + swing)} ${field * 1.05} ${y}`}
          />
        );
      })}
    </svg>
  );
}

export function AirSample({
  kind,
  field = 400,
  paused = false,
  crosshair = false,
  className,
  style,
}: {
  kind: AirSampleKind;
  /** The size of the field seen, in drawing units: a smaller lens sees a smaller field, magnified. */
  field?: number;
  /** Holds the drift (a sample out of sight). */
  paused?: boolean;
  crosshair?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const vertical = kind === "heat";
  return (
    <div
      aria-hidden
      data-kind={kind}
      data-paused={paused || undefined}
      style={style}
      className={cn(
        "air-sample relative isolate overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_34%,#ffffff_0%,#eef4f9_58%,#dfe8f0_100%)]",
        className,
      )}
    >
      <Streamlines field={field} />
      {layersOf(kind, field).map((layer, index) => (
        <div
          key={index}
          style={{ ["--sample-seconds" as string]: `${layer.seconds}s` } as CSSProperties}
          className={cn(
            "air-sample-layer absolute top-0 left-0 flex",
            vertical ? "h-[200%] w-full flex-col" : "h-full w-[200%]",
          )}
        >
          <Field layer={layer} field={field} vertical={vertical} />
          <Field layer={layer} field={field} vertical={vertical} />
        </div>
      ))}
      {crosshair ? (
        <>
          <span className="absolute inset-x-[7%] top-1/2 h-px bg-ink-950/7" />
          <span className="absolute inset-y-[7%] left-1/2 w-px bg-ink-950/7" />
        </>
      ) : null}
      {/* The lens's rim, and the depth of the glass. */}
      <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(5_10_18/0.09),inset_0_14px_34px_rgb(5_10_18/0.07)]" />
    </div>
  );
}
