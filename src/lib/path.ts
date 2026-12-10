import { round1 as r } from "./math";

export type Point = readonly [x: number, y: number];

export const polar = (cx: number, cy: number, radius: number, angle: number): Point => [
  cx + Math.cos(angle) * radius,
  cy + Math.sin(angle) * radius,
];

export const line = (points: readonly Point[]) =>
  points.map(([x, y], index) => `${index ? "L" : "M"}${r(x)} ${r(y)}`).join(" ");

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

export function ring(cx: number, cy: number, radius: number): string {
  return `M${r(cx - radius)} ${r(cy)} a${radius} ${radius} 0 1 0 ${2 * radius} 0 a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
}

export function arc(cx: number, cy: number, radius: number, from: number, to: number) {
  const [x1, y1] = polar(cx, cy, radius, from);
  const [x2, y2] = polar(cx, cy, radius, to);
  return `M${r(x1)} ${r(y1)} A${radius} ${radius} 0 ${to - from > Math.PI ? 1 : 0} 1 ${r(x2)} ${r(y2)}`;
}

export function scallop(points: readonly Point[], closed: boolean) {
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  const count = closed ? points.length : points.length - 1;
  for (let k = 0; k < count; k++) {
    const [x1, y1] = points[k];
    const [x2, y2] = points[(k + 1) % points.length];
    const radius = r(Math.hypot(x2 - x1, y2 - y1) * 0.62);
    d += ` A${radius} ${radius} 0 0 1 ${r(x2)} ${r(y2)}`;
  }
  return `${d} Z`;
}
