import type { CSSProperties } from "react";

import { projects } from "@/content/projects";
import { twoDigits } from "@/lib/format";

interface Place {
  id: string;
  city: string;
  lat: number;
  lon: number;
  kind: "office" | "hub";
  role?: string;
  label: { dx: number; dy: number; anchor: "start" | "middle" | "end" };
}

const VIEW = { width: 560, height: 520, pad: 48 };
const BOUNDS = { minLon: 65.4, maxLon: 75.4, minLat: 24.3, maxLat: 31.9 };
const COS_LAT = Math.cos((28 * Math.PI) / 180);
const SCALE = Math.min(
  (VIEW.width - VIEW.pad * 2) / ((BOUNDS.maxLon - BOUNDS.minLon) * COS_LAT),
  (VIEW.height - VIEW.pad * 2) / (BOUNDS.maxLat - BOUNDS.minLat),
);
const KM_PER_DEGREE = 111.32;

function toPoint(lat: number, lon: number) {
  return {
    x: Math.round((VIEW.pad + (lon - BOUNDS.minLon) * COS_LAT * SCALE) * 10) / 10,
    y: Math.round((VIEW.pad + (BOUNDS.maxLat - lat) * SCALE) * 10) / 10,
  };
}

function distanceKm(a: Place, b: Place): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

const PLACES: readonly Place[] = [
  {
    id: "okara",
    city: "Okara",
    lat: 30.8138,
    lon: 73.4534,
    kind: "office",
    role: "Head office",
    label: { dx: 18, dy: 5, anchor: "start" },
  },
  {
    id: "faisalabad",
    city: "Faisalabad",
    lat: 31.4504,
    lon: 73.135,
    kind: "hub",
    label: { dx: -14, dy: -10, anchor: "end" },
  },
  {
    id: "karachi",
    city: "Karachi",
    lat: 24.8607,
    lon: 67.0011,
    kind: "office",
    role: "Office",
    label: { dx: 0, dy: 34, anchor: "middle" },
  },
  {
    id: "nooriabad",
    city: "Nooriabad",
    lat: 25.164,
    lon: 67.812,
    kind: "hub",
    label: { dx: -12, dy: -14, anchor: "end" },
  },
  {
    id: "kotri",
    city: "Kotri",
    lat: 25.3656,
    lon: 68.3083,
    kind: "hub",
    label: { dx: 12, dy: -12, anchor: "start" },
  },
];

const ROUTES: readonly { to: string; bend: number; showDistance?: boolean }[] = [
  { to: "faisalabad", bend: 0.5 },
  { to: "kotri", bend: 0.26 },
  { to: "nooriabad", bend: 0.21 },
  { to: "karachi", bend: 0.16, showDistance: true },
];

const PLACE = new Map(PLACES.map((place) => [place.id, place]));

function projectsIn(city: string): number {
  return projects.filter((entry) => entry.location.includes(city)).length;
}

function route(from: { x: number; y: number }, to: { x: number; y: number }, bend: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cx = (from.x + to.x) / 2 - dy * bend;
  const cy = (from.y + to.y) / 2 + dx * bend;
  return {
    d: `M${from.x} ${from.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x} ${to.y}`,
    mid: { x: 0.25 * from.x + 0.5 * cx + 0.25 * to.x, y: 0.25 * from.y + 0.5 * cy + 0.25 * to.y },
  };
}

const delay = (ms: number): CSSProperties => ({ "--d": `${ms}ms` });

export function NetworkMap() {
  const points = new Map(PLACES.map((place) => [place.id, toPoint(place.lat, place.lon)]));
  const head = PLACE.get("okara")!;
  const origin = points.get("okara")!;
  const scaleBar = Math.round((100 / KM_PER_DEGREE) * SCALE);
  const punjab = toPoint(29.25, 72.1);
  const sindh = toPoint(26.9, 69.1);

  return (
    <div className="reveal relative isolate overflow-hidden rounded-4xl bg-ink-950 p-3 text-white sm:p-5">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute top-[6%] right-[12%] size-96 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.24),transparent_65%)]" />
        <div className="absolute bottom-[6%] left-[8%] size-88 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_65%)]" />
      </div>

      <div className="flex items-center justify-between gap-4 px-2 pt-1 pb-2 font-mono text-[0.62rem] tracking-[0.16em] uppercase">
        <span className="text-brand-300">Al-Anayat network</span>
        <span className="text-steel-500">
          HQ {head.lat.toFixed(2)}°N {head.lon.toFixed(2)}°E
        </span>
      </div>

      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="h-auto w-full"
        role="img"
        aria-labelledby="network-map-title network-map-desc"
      >
        <title id="network-map-title">Where Al-Anayat works</title>
        <desc id="network-map-desc">
          Head office in Okara and an office in Karachi, with reference projects in Karachi, Kotri,
          Nooriabad and Faisalabad.
        </desc>
        <defs>
          <pattern id="network-map-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="rgb(255 255 255 / 0.07)" />
          </pattern>
          <radialGradient id="network-map-glow">
            <stop offset="0" stopColor="#3fb0e2" stopOpacity="0.55" />
            <stop offset="1" stopColor="#3fb0e2" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={VIEW.width} height={VIEW.height} fill="url(#network-map-dots)" />

        <g className="font-mono" letterSpacing="0.08em">
          {[26, 28, 30].map((lat) => {
            const { y } = toPoint(lat, BOUNDS.minLon);
            return (
              <g key={`lat-${lat}`}>
                <line
                  x1={30}
                  x2={VIEW.width - 12}
                  y1={y}
                  y2={y}
                  stroke="rgb(255 255 255 / 0.06)"
                  strokeDasharray="2 6"
                />
                <text x={6} y={y + 3} className="hidden fill-steel-600 text-[8px] sm:inline">
                  {lat}°N
                </text>
              </g>
            );
          })}
          {[66, 68, 70, 72, 74].map((lon) => {
            const { x } = toPoint(BOUNDS.minLat, lon);
            return (
              <g key={`lon-${lon}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={10}
                  y2={VIEW.height - 24}
                  stroke="rgb(255 255 255 / 0.06)"
                  strokeDasharray="2 6"
                />
                <text
                  x={x}
                  y={VIEW.height - 10}
                  textAnchor="middle"
                  className="hidden fill-steel-600 text-[8px] sm:inline"
                >
                  {lon}°E
                </text>
              </g>
            );
          })}
        </g>

        <g className="font-mono" letterSpacing="0.35em">
          <text
            x={punjab.x}
            y={punjab.y}
            textAnchor="middle"
            className="fill-white/15 text-[14px] sm:text-[11px] lg:text-[10px]"
          >
            PUNJAB
          </text>
          <text
            x={sindh.x}
            y={sindh.y}
            textAnchor="middle"
            className="fill-white/15 text-[14px] sm:text-[11px] lg:text-[10px]"
          >
            SINDH
          </text>
        </g>

        <g transform={`translate(${VIEW.width - 34} 30)`} className="font-mono">
          <circle r="13" fill="none" stroke="rgb(255 255 255 / 0.15)" />
          <path d="M0 -8 L3.5 4 L0 2 L-3.5 4 Z" className="fill-brand-300" />
          <text y="-18" textAnchor="middle" className="fill-steel-400 text-[9px]">
            N
          </text>
        </g>

        <g
          transform={`translate(${VIEW.width - VIEW.pad - scaleBar - 62} ${VIEW.height - 44})`}
          className="font-mono"
        >
          <path
            d={`M0 -4 V0 H${scaleBar} V-4`}
            fill="none"
            stroke="rgb(255 255 255 / 0.35)"
            strokeWidth="1"
          />
          <text
            x={scaleBar + 8}
            y={1}
            className="fill-steel-400 text-[12px] sm:text-[9px] lg:text-[8px]"
            letterSpacing="0.12em"
          >
            100 KM
          </text>
        </g>

        {ROUTES.map((entry, index) => {
          const target = PLACE.get(entry.to)!;
          const { d, mid } = route(origin, points.get(entry.to)!, entry.bend);
          return (
            <g key={entry.to} style={delay(250 + index * 180)}>
              <path
                d={d}
                pathLength={1}
                fill="none"
                stroke="rgb(122 200 236 / 0.28)"
                strokeWidth="1.2"
                className="map-arc"
              />
              <path
                d={d}
                pathLength={1}
                fill="none"
                stroke="#7ac8ec"
                strokeWidth="2"
                strokeLinecap="round"
                className="map-flow"
              />
              {entry.showDistance ? (
                <text
                  x={mid.x - 10}
                  y={mid.y}
                  textAnchor="end"
                  className="map-node fill-brand-300 font-mono text-[13px] sm:text-[10px] lg:text-[9px]"
                  letterSpacing="0.12em"
                >
                  ≈ {Math.round(distanceKm(head, target) / 10) * 10} KM
                </text>
              ) : null}
            </g>
          );
        })}

        {PLACES.map((place, index) => {
          const { x, y } = points.get(place.id)!;
          const count = projectsIn(place.city);
          const lx = x + place.label.dx;
          const ly = y + place.label.dy;
          const office = place.kind === "office";
          return (
            <g key={place.id} style={delay(100 + index * 160)}>
              {place.id === "okara" ? (
                <circle
                  cx={x}
                  cy={y}
                  r={10}
                  fill="none"
                  stroke="rgb(63 176 226 / 0.45)"
                  className="map-radar"
                />
              ) : null}
              <circle
                cx={x}
                cy={y}
                r={office ? 22 : 12}
                fill="url(#network-map-glow)"
                className="map-node"
              />
              <circle
                cx={x}
                cy={y}
                r={office ? 8 : 5}
                fill="none"
                stroke={office ? "#3fb0e2" : "rgb(255 255 255 / 0.7)"}
                strokeWidth="1.5"
                className="map-pulse"
              />
              <circle
                cx={x}
                cy={y}
                r={office ? 6 : 4}
                className={office ? "map-node fill-brand-400" : "map-node fill-white"}
                stroke={office ? "#ffffff" : "none"}
                strokeWidth={office ? 2 : 0}
              />
              {office ? (
                <g className="map-node" textAnchor={place.label.anchor}>
                  <text
                    x={lx}
                    y={ly}
                    className="fill-white font-display text-[22px] font-semibold sm:text-[18px] lg:text-[15px]"
                  >
                    {place.city}
                  </text>
                  <text
                    x={lx}
                    y={ly + 15}
                    dy="0.35em"
                    className="fill-brand-300 font-mono text-[12px] sm:text-[10px] lg:text-[8.5px]"
                    letterSpacing="0.12em"
                  >
                    {place.role?.toUpperCase()}
                    {count ? ` · ${count}` : ""}
                  </text>
                </g>
              ) : (
                <text
                  x={lx}
                  y={ly}
                  textAnchor={place.label.anchor}
                  className="map-node fill-steel-200 font-mono text-[14px] sm:text-[11px] lg:text-[9.5px]"
                  letterSpacing="0.12em"
                >
                  {place.city.toUpperCase()} · {twoDigits(count)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-2 pt-4 pb-1 text-xs text-steel-400">
        <span className="flex items-center gap-5">
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 rounded-full bg-brand-400 ring-4 ring-brand-400/20"
            />
            Offices
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="size-2 rounded-full bg-white" />
            Project hubs · reference projects
          </span>
        </span>
        <span className="font-mono tracking-[0.12em] uppercase">{projects.length} projects</span>
      </div>
    </div>
  );
}
