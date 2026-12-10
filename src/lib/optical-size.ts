export interface LogoSlot {
  readonly area: number;
  readonly maxWidth: number;
  readonly maxHeight: number;
  readonly maxUpscale: number;
}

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
