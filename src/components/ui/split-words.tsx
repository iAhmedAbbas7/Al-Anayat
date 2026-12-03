import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";

export interface WordSegment {
  text: string;
  /** Classes applied to every word in this segment (e.g. a brand highlight). */
  className?: string;
}

/**
 * Splits headline copy into individually animated words. Place inside an element with
 * `.reveal .reveal-words` (or `.words-live`) — see globals.css. Each word gets a stagger index.
 */
export function SplitWords({ segments }: { segments: readonly WordSegment[] }) {
  let position = 0;
  return segments.flatMap((segment, segmentIndex) =>
    segment.text.split(" ").map((word, wordIndex) => (
      <span key={`${segmentIndex}-${wordIndex}`}>
        <span className={cn("word", segment.className)} style={{ ["--i" as string]: position++ } as CSSProperties}>
          {word}
        </span>{" "}
      </span>
    )),
  );
}
