import type { Point } from "@/lib/path";

export const PROCESS_LENGTH = 1600;
export const PROCESS_HEIGHT = 340;

export const stations = (count: number) => (index: number) =>
  (PROCESS_LENGTH * (index + 0.5)) / count;

export const offsetFrom =
  (mid: number) =>
  (u: number, v: number): Point => [u, mid + v];
