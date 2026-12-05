"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Marks its content `data-seen` once enough of it is on screen, for animations that should play
 * where the visitor can watch them (the shared `.reveal` fires earlier, before things arrive).
 */
export function InView({
  threshold = 0.35,
  className,
  children,
}: {
  threshold?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div ref={ref} data-seen={seen || undefined} className={className}>
      {children}
    </div>
  );
}
