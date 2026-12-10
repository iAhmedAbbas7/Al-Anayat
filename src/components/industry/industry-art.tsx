"use client";

import { lazy, Suspense, useRef, type ComponentType } from "react";

import type { IndustrySlug } from "@/content/types";
import { useDeferredRender } from "@/hooks/use-deferred-render";
import { NEAR_VIEWPORT, useInView } from "@/hooks/use-in-view";

import { PROCESS_HEIGHT, PROCESS_LENGTH } from "./drawing";
import { tagOrder, type MillDrawing } from "./mill";

interface DeferredArt {
  readonly load: () => Promise<ComponentType>;
  readonly Parts: ComponentType;
}

function deferredArt(load: () => Promise<ComponentType>): DeferredArt {
  return { load, Parts: lazy(() => load().then((Parts) => ({ default: Parts }))) };
}

const processArt: Record<IndustrySlug, DeferredArt> = {
  spinning: deferredArt(() => import("./spinning-thread").then((module) => module.SpinningThread)),
  weaving: deferredArt(() => import("./weaving-cloth").then((module) => module.WeavingCloth)),
  ginning: deferredArt(() => import("./ginning-cotton").then((module) => module.GinningCotton)),
  "air-humidification": deferredArt(() =>
    import("./humidification-air").then((module) => module.HumidificationAir),
  ),
  "waste-collection": deferredArt(() => import("./waste-fly").then((module) => module.WasteFly)),
};

const millArt: Record<IndustrySlug, DeferredArt> = {
  spinning: deferredArt(() => import("./spinning-mill").then((module) => module.SpinningMill)),
  weaving: deferredArt(() => import("./weaving-mill").then((module) => module.WeavingMill)),
  ginning: deferredArt(() => import("./ginning-mill").then((module) => module.GinningMill)),
  "air-humidification": deferredArt(() =>
    import("./humidification-mill").then((module) => module.HumidificationMill),
  ),
  "waste-collection": deferredArt(() => import("./waste-mill").then((module) => module.WasteMill)),
};

function DeferredParts({ art, wanted }: { art: DeferredArt; wanted: boolean }) {
  const ready = useDeferredRender(wanted, art.load);
  const { Parts } = art;

  return ready ? (
    <Suspense>
      <Parts />
    </Suspense>
  ) : null;
}

export function ProcessArt({ industry, near }: { industry: IndustrySlug; near?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const approaching = useInView(svg, {
    rootMargin: NEAR_VIEWPORT,
    once: true,
    enabled: near === undefined,
  });

  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox={`0 0 ${PROCESS_LENGTH} ${PROCESS_HEIGHT}`}
      className="thread-art block h-auto w-full overflow-visible"
    >
      <DeferredParts art={processArt[industry]} wanted={near ?? approaching} />
    </svg>
  );
}

export function MillArt({ industry, drawing }: { industry: IndustrySlug; drawing: MillDrawing }) {
  const svg = useRef<SVGSVGElement>(null);
  const approaching = useInView(svg, { rootMargin: NEAR_VIEWPORT, once: true });
  const { view, tags, departments, dimension } = drawing;
  const ticks = [...new Set(departments.flatMap((department) => [department.from, department.to]))];

  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
      preserveAspectRatio="xMidYMid meet"
      className="mill-svg"
    >
      <DeferredParts art={millArt[industry]} wanted={approaching} />
      {tags.map((tag) => (
        <g key={tag.label} data-z={tag.zone} className="mill-leader" style={tagOrder(tags, tag)}>
          <path d={`M${tag.at[0]} ${tag.at[1]} L${tag.to[0]} ${tag.to[1]}`} />
          <path d={`M${tag.at[0]} ${tag.at[1]} h0.01`} className="mill-pin" />
        </g>
      ))}
      <g className="mill-dims">
        <path d={`M20 ${dimension.line} H1180`} />
        {ticks.map((x) => (
          <path key={x} d={`M${x} ${dimension.line - 6} V${dimension.line + 6}`} />
        ))}
        {departments.map((department) => (
          <text
            key={department.label}
            x={(department.from + department.to) / 2}
            y={dimension.label}
            textAnchor="middle"
          >
            {department.label}
          </text>
        ))}
      </g>
    </svg>
  );
}
