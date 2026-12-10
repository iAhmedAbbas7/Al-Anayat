"use client";

import { useRef, type ReactNode } from "react";

import { useInView } from "@/hooks/use-in-view";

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
  const seen = useInView(ref, { threshold, once: true });

  return (
    <div ref={ref} data-seen={seen || undefined} className={className}>
      {children}
    </div>
  );
}
