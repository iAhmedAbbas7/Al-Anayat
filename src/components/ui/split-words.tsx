import { cn } from "@/lib/cn";
import { stagger } from "@/lib/motion";

export interface WordSegment {
  text: string;
  className?: string;
}

export function SplitWords({ segments }: { segments: readonly WordSegment[] }) {
  let position = 0;
  return segments.flatMap((segment, segmentIndex) =>
    segment.text.split(" ").map((word, wordIndex) => (
      <span key={`${segmentIndex}-${wordIndex}`}>
        <span className={cn("word", segment.className)} style={stagger(position++)}>
          {word}
        </span>{" "}
      </span>
    )),
  );
}

export function SplitHeading({
  id,
  segments,
  className,
}: {
  id: string;
  segments: readonly WordSegment[];
  className: string;
}) {
  return (
    <h2 id={id} className={cn("reveal reveal-words text-balance", className)}>
      <SplitWords segments={segments} />
    </h2>
  );
}
