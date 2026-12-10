import { cn } from "@/lib/cn";

const CORNER_SETS = {
  3: [
    "top-3 left-3 border-t border-l",
    "top-3 right-3 border-t border-r",
    "bottom-3 left-3 border-b border-l",
    "bottom-3 right-3 border-b border-r",
  ],
  4: [
    "top-4 left-4 border-t border-l",
    "top-4 right-4 border-t border-r",
    "bottom-4 left-4 border-b border-l",
    "bottom-4 right-4 border-b border-r",
  ],
  5: [
    "top-5 left-5 border-t border-l",
    "top-5 right-5 border-t border-r",
    "bottom-5 left-5 border-b border-l",
    "bottom-5 right-5 border-b border-r",
  ],
  outside: [
    "-top-4 -left-4 border-t border-l",
    "-top-4 -right-4 border-t border-r",
    "-bottom-4 -left-4 border-b border-l",
    "-bottom-4 -right-4 border-b border-r",
  ],
  edge: [
    "-top-px -left-px rounded-tl-[1.75rem] border-t border-l",
    "-top-px -right-px rounded-tr-[1.75rem] border-t border-r",
    "-bottom-px -left-px rounded-bl-[1.75rem] border-b border-l",
    "-bottom-px -right-px rounded-br-[1.75rem] border-b border-r",
  ],
} as const;

type CornerInset = keyof typeof CORNER_SETS;

export function CornerMarks({ inset, className }: { inset: CornerInset; className: string }) {
  return (
    <>
      {CORNER_SETS[inset].map((corner) => (
        <span key={corner} aria-hidden className={cn("absolute", className, corner)} />
      ))}
    </>
  );
}
