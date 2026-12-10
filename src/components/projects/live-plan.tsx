"use client";

import { useRef } from "react";

import type { RegisterEntry } from "@/content/register";
import { useDeferredRender } from "@/hooks/use-deferred-render";
import { NEAR_VIEWPORT, useInView } from "@/hooks/use-in-view";

import { MillPlan } from "./mill-plan";

export function LivePlan({ entry, hatchId }: { entry: RegisterEntry; hatchId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { rootMargin: NEAR_VIEWPORT, once: true });
  const ready = useDeferredRender(near);
  const inView = useInView(ref);

  return (
    <div ref={ref} data-paused={inView ? undefined : ""}>
      {ready ? <MillPlan entry={entry} hatchId={hatchId} /> : <div className="aspect-8/5" />}
    </div>
  );
}
