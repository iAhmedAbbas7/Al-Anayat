import type { CSSProperties } from "react";

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

export const heroDelay = (ms: number): CSSProperties => ({ "--hero-delay": `${ms}ms` });

export const revealDelay = (ms: number): CSSProperties => ({ "--reveal-delay": `${ms}ms` });

export const stagger = (index: number): CSSProperties => ({ "--i": index });
