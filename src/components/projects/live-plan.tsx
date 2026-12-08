"use client";

import { useEffect, useRef, useState } from "react";

import type { RegisterEntry } from "@/content/register";

import { MillPlan } from "./mill-plan";

/**
 * A project's plan that moves only while it is on screen. A deferred one (each project in the list
 * on smaller screens has its own) is only drawn once it comes near, so a long list never draws
 * every plan up front; its looms fill in as it arrives.
 */
export function LivePlan({
  entry,
  hatchId,
  defer = false,
}: {
  entry: RegisterEntry;
  /** Unique on the page: the plan's hatch pattern is referenced by id. */
  hatchId: string;
  defer?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(!defer);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    // Drawn once within half a screen; moving only while actually on screen.
    const approach = new IntersectionObserver(
      ([record]) => {
        if (record.isIntersecting) setNear(true);
      },
      { rootMargin: "50% 0px" },
    );
    const sight = new IntersectionObserver(([record]) => setInView(record.isIntersecting));
    approach.observe(node);
    sight.observe(node);
    return () => {
      approach.disconnect();
      sight.disconnect();
    };
  }, []);

  return (
    <div ref={ref} data-paused={inView ? undefined : ""}>
      {near ? <MillPlan entry={entry} hatchId={hatchId} /> : <div className="aspect-8/5" />}
    </div>
  );
}
