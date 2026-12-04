import { cn } from "@/lib/cn";

const PATHS = [
  { d: "M-50 220 C 300 140, 520 300, 820 210 S 1300 120, 1650 240", duration: "11s", opacity: 0.55 },
  { d: "M-50 300 C 260 250, 560 380, 880 300 S 1320 210, 1650 330", duration: "14s", opacity: 0.4 },
  { d: "M-50 380 C 340 330, 600 470, 940 390 S 1360 300, 1650 420", duration: "9s", opacity: 0.5 },
  { d: "M-50 460 C 280 430, 620 540, 980 470 S 1380 400, 1650 500", duration: "16s", opacity: 0.3 },
  { d: "M-50 540 C 320 520, 660 610, 1020 550 S 1400 480, 1650 580", duration: "12s", opacity: 0.35 },
] as const;

const GRADIENT_ID = "airflow-stroke";

/**
 * Paint servers shared by every page, rendered once in the root layout. Pages stay mounted (hidden)
 * after navigation, so a gradient defined inside a page could be duplicated, or hidden with its page
 * and stop painting; the persistent layout avoids both.
 */
export function SharedSvgDefs() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="pointer-events-none absolute size-0 overflow-hidden">
      <defs>
        <linearGradient id={GRADIENT_ID} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#3fb0e2" stopOpacity="0" />
          <stop offset="0.45" stopColor="#3fb0e2" stopOpacity="1" />
          <stop offset="1" stopColor="#7ac8ec" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Decorative animated airflow streams for dark sections. Purely presentational. */
export function AirflowLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 1600 760"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    >
      {PATHS.map((path) => (
        <g key={path.d} opacity={path.opacity}>
          <path d={path.d} fill="none" stroke={`url(#${GRADIENT_ID})`} strokeWidth="1" strokeOpacity="0.35" />
          <path
            d={path.d}
            fill="none"
            stroke={`url(#${GRADIENT_ID})`}
            strokeWidth="1.6"
            strokeLinecap="round"
            className="airflow-path"
            style={{ ["--airflow-duration" as string]: path.duration }}
          />
        </g>
      ))}
    </svg>
  );
}
