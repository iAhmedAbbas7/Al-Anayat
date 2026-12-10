import { round1 as r, TAU } from "@/lib/math";

const PERIOD = 1600;
const HEIGHT = 560;
const COPIES = 4;
const SPAN = Math.round((100 * PERIOD * 1000) / HEIGHT) / 1000;
const LINES = 32;
const SEGMENTS = 16;

const phase = (x: number) => (TAU * x) / PERIOD;
const middle = (x: number) => HEIGHT / 2 + 36 * Math.sin(phase(x));
const half = (x: number) => 140 + 32 * Math.sin(phase(x) + 2.1);
const turn = (x: number) => phase(x) + 0.45 * Math.sin(phase(x) + 0.8) + 0.7;
const DEPTH = 9;

const level = (x: number, across: number, through: number) =>
  middle(x) + half(x) * across * Math.cos(turn(x)) - DEPTH * through * Math.sin(turn(x));

function strand(across: number, through: number) {
  const step = PERIOD / SEGMENTS;
  const at = (x: number) => level(x, across, through);
  const slope = (x: number) => at(x + 0.5) - at(x - 0.5);
  let d = `M0 ${r(at(0))}`;
  for (let i = 0; i < SEGMENTS; i++) {
    const [x0, x1] = [i * step, (i + 1) * step];
    d +=
      ` C${r(x0 + step / 3)} ${r(at(x0) + (slope(x0) * step) / 3)}` +
      ` ${r(x1 - step / 3)} ${r(at(x1) - (slope(x1) * step) / 3)} ${x1} ${r(at(x1))}`;
  }
  return d;
}

const STRANDS = Array.from({ length: LINES }, (_, index) => {
  const across = -1 + (2 * index) / (LINES - 1);
  return {
    d: strand(across, Math.sin(index * 2.4)),
    opacity: Math.round((0.13 + 0.5 * Math.abs(across) ** 3) * 100) / 100,
  };
});
const EDGES = [STRANDS[0].d, STRANDS[LINES - 1].d];

export function AirRibbon({ id }: { id: string }) {
  return (
    <div aria-hidden className="ribbon absolute inset-0">
      <svg
        viewBox={`0 0 ${PERIOD * COPIES} ${HEIGHT}`}
        preserveAspectRatio="xMinYMid slice"
        className="ribbon-flow absolute top-0 left-0 h-full text-brand-300"
        style={{ width: `calc(100% + ${SPAN}cqh)`, transform: `translateX(-${SPAN}cqh)` }}
      >
        <g id={id} fill="none" stroke="currentColor">
          {EDGES.map((d) => (
            <path
              key={`glow-${d}`}
              d={d}
              strokeWidth={6}
              strokeOpacity={0.05}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {STRANDS.map(({ d, opacity }) => (
            <path
              key={d}
              d={d}
              strokeWidth={1}
              strokeOpacity={opacity}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
        {Array.from({ length: COPIES - 1 }, (_, index) => (
          <use key={index} href={`#${id}`} x={PERIOD * (index + 1)} />
        ))}
      </svg>
    </div>
  );
}
