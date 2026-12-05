/** Small helpers for the procedural industry drawings (all units are drawing units). */

export type Point = readonly [x: number, y: number];

const r = (value: number) => Math.round(value * 10) / 10;

/** A smooth curve through every point (Catmull-Rom, as cubic Béziers). */
export function smooth(points: readonly Point[]): string {
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[Math.max(0, i - 1)];
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const [x3, y3] = points[Math.min(points.length - 1, i + 2)];
    d += ` C${r(x1 + (x2 - x0) / 6)} ${r(y1 + (y2 - y0) / 6)} ${r(x2 - (x3 - x1) / 6)} ${r(y2 - (y3 - y1) / 6)} ${r(x2)} ${r(y2)}`;
  }
  return d;
}

/** A circle as a path. */
export function ring(cx: number, cy: number, radius: number): string {
  return `M${r(cx - radius)} ${r(cy)} a${radius} ${radius} 0 1 0 ${2 * radius} 0 a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
}

/** A deterministic pseudo-random sequence, so procedural drawings render the same on every build. */
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
