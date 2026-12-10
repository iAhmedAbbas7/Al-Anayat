import { startTransition, useEffect, useState, type RefObject } from "react";

interface InViewOptions {
  readonly rootMargin?: string;
  readonly threshold?: number;
  readonly once?: boolean;
  readonly enabled?: boolean;
}

export const NEAR_VIEWPORT = "100%";

export function useInView(
  target: RefObject<Element | null>,
  { rootMargin = "0px", threshold = 0, once = false, enabled = true }: InViewOptions = {},
) {
  const [inView, setInView] = useState(false);
  const settled = once && inView;

  useEffect(() => {
    const element = target.current;
    if (!enabled || !element || settled) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry || (once && !entry.isIntersecting)) return;
        startTransition(() => setInView(entry.isIntersecting));
      },
      { rootMargin, threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, rootMargin, threshold, once, enabled, settled]);

  return inView;
}
