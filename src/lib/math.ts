export const TAU = 2 * Math.PI;

export const deg = (degrees: number) => (degrees * Math.PI) / 180;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

export const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const round1 = (value: number) => Math.round(value * 10) / 10;
