import type { CSSProperties } from "react";

import type { MillZone } from "@/content/industry-pages";
import { stagger } from "@/lib/motion";

export interface MillBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface MillTag {
  readonly zone: MillZone;
  readonly label: string;
  readonly at: readonly [x: number, y: number];
  readonly to: readonly [x: number, y: number];
  readonly align?: "start" | "end";
}

type PerShot<T> = { readonly opening: T } & { readonly [Zone in MillZone]?: T };

interface MillDepartment {
  readonly label: string;
  readonly from: number;
  readonly to: number;
}

export interface MillDrawing {
  readonly view: MillBox;
  readonly wide: PerShot<MillBox>;
  readonly narrow: PerShot<readonly MillBox[]>;
  readonly tags: readonly MillTag[];
  readonly departments: readonly MillDepartment[];
  readonly dimension: { readonly line: number; readonly label: number };
}

export const fanBlades = (x: number, y: number) =>
  `M${x} ${y} q6 -9 0 -12 M${x} ${y} q9 6 12 0 M${x} ${y} q-6 9 0 12 M${x} ${y} q-9 -6 -12 0`;

export const zigzag = (x: number, top: number, bottom: number, amplitude: number) => {
  let d = `M${x} ${top}`;
  for (let y = top + 8, k = 1; y <= bottom; y += 8, k++)
    d += ` L${x + (k % 2 ? amplitude : 0)} ${y}`;
  return d;
};

export const millSlice =
  (view: MillBox) =>
  (x: number, width = 340): MillBox => ({ x, y: view.y, width, height: view.height });

export function tagOrder(tags: readonly MillTag[], tag: MillTag): CSSProperties {
  return stagger(tags.filter((other) => other.zone === tag.zone).indexOf(tag));
}
