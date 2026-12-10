import { useEffect, useEffectEvent, type RefObject } from "react";

interface CrossingOptions {
  readonly selector: string;
  readonly rootMargin: string;
  readonly media?: string;
}

export function useCrossing(
  root: RefObject<Element | null>,
  { selector, rootMargin, media }: CrossingOptions,
  onCross: (element: HTMLElement) => void,
) {
  const cross = useEffectEvent(onCross);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const query = media ? window.matchMedia(media) : null;
    let observer: IntersectionObserver | undefined;

    const watch = () => {
      observer?.disconnect();
      observer = undefined;
      if (query && !query.matches) return;
      const next = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.target instanceof HTMLElement) cross(entry.target);
          }
        },
        { rootMargin },
      );
      container.querySelectorAll(selector).forEach((element) => next.observe(element));
      observer = next;
    };

    watch();
    query?.addEventListener("change", watch);
    return () => {
      query?.removeEventListener("change", watch);
      observer?.disconnect();
    };
  }, [root, selector, rootMargin, media]);
}
