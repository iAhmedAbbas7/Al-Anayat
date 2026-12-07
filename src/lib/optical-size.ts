/** The space a logo is balanced in: a target area (px²), the slot's bounds, and the upscale limit. */
export interface LogoSlot {
  readonly area: number;
  readonly maxWidth: number;
  readonly maxHeight: number;
  /** Never enlarge the source artwork beyond this factor (it would turn soft). */
  readonly maxUpscale: number;
}

/**
 * Optical sizing: equal-area scaling, so a 9:1 wordmark and a square emblem carry similar weight,
 * clamped to the slot and to the source resolution.
 */
export function opticalSize(
  { width, height }: { width: number; height: number },
  { area, maxWidth, maxHeight, maxUpscale }: LogoSlot,
) {
  const ratio = width / height;
  const displayHeight = Math.min(
    Math.sqrt(area / ratio),
    maxHeight,
    maxWidth / ratio,
    height * maxUpscale,
  );
  return { width: Math.round(displayHeight * ratio), height: Math.round(displayHeight) };
}
