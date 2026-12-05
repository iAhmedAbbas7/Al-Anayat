import type { CSSProperties } from "react";

import type { MillZone } from "@/content/industry-pages";

/** A box in drawing units. */
export interface MillBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A beat of the film: the opening, or one job. */
export type MillShot = "opening" | MillZone;

/** A label pinned to a piece of equipment by a leader line. */
export interface MillTag {
  readonly zone: MillZone;
  readonly label: string;
  /** The point on the equipment the leader starts from, in drawing units. */
  readonly at: readonly [x: number, y: number];
  /** Where the leader ends and the label begins, in drawing units. */
  readonly to: readonly [x: number, y: number];
  /** `end`: the label reads back from `to` (it sits to the left of it). */
  readonly align?: "start" | "end";
}

/**
 * Per beat: the opening, and each job the mill has (mills differ in their jobs). A job without an
 * entry is shown as the whole drawing.
 */
type PerShot<T> = { readonly opening: T } & { readonly [Zone in MillZone]?: T };

/** What the film needs to know about a mill drawing to move its camera and place its labels. */
export interface MillDrawing {
  /** The whole drawing (its SVG viewBox). */
  readonly view: MillBox;
  /** Framing per beat on wide screens, where the camera holds still through each beat. */
  readonly wide: PerShot<MillBox>;
  /**
   * Framings per beat on phones and tablets, where the whole section would be too small to read:
   * the camera fills the frame with a slice of the mill and travels through these boxes as the beat
   * plays, following the air.
   */
  readonly narrow: PerShot<readonly MillBox[]>;
  readonly tags: readonly MillTag[];
}

/** A label's place among its job's labels, so a job's labels (and their leaders) arrive in turn. */
export function tagOrder(tags: readonly MillTag[], tag: MillTag): CSSProperties {
  return { ["--i" as string]: tags.filter((other) => other.zone === tag.zone).indexOf(tag) };
}
