import { ChevronsDown } from "lucide-react";

import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";

const SKIP_TONES = {
  light: "border-ink-900/12 bg-white text-steel-600 hover:border-ink-900/30 hover:text-ink-950",
  dark: "border-white/12 text-steel-300 hover:border-white/30 hover:text-white",
} as const;

export function FilmSkip({ tone, onSkip }: { tone: keyof typeof SKIP_TONES; onSkip: () => void }) {
  return (
    <button
      type="button"
      onClick={onSkip}
      aria-label="Skip the tour"
      className={cn(
        "mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[0.56rem] tracking-[0.14em] uppercase transition-colors duration-300 sm:text-[0.6rem]",
        SKIP_TONES[tone],
      )}
    >
      Skip<span className="max-sm:hidden"> the tour</span>
      <ChevronsDown aria-hidden className="size-3" />
    </button>
  );
}

interface ScrubberBeat {
  readonly key: string;
  readonly label: string;
  readonly title: string;
}

const LABELS_FROM = {
  md: "max-md:hidden",
  lg: "max-lg:hidden",
} as const;

export function FilmScrubber({
  label,
  beats,
  active,
  onJump,
  onSkip,
  labelsFrom = "md",
}: {
  label: string;
  beats: readonly ScrubberBeat[];
  active: number;
  onJump: (index: number) => void;
  onSkip: () => void;
  labelsFrom?: keyof typeof LABELS_FROM;
}) {
  return (
    <nav
      aria-label={label}
      data-scrubber
      className="film-scrubber mt-3 flex items-end gap-4 sm:mt-4 sm:gap-8"
      style={{ "--count": beats.length }}
    >
      <ol
        className="grid min-w-0 flex-1 gap-1.5 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${beats.length}, minmax(0, 1fr))` }}
      >
        {beats.map((item, index) => {
          const beat = index + 1;
          const current = beat === active;
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => onJump(beat)}
                aria-label={`${twoDigits(beat)} ${item.label}: ${item.title}`}
                aria-current={current ? "step" : undefined}
                className="group block w-full py-1.5 text-left"
              >
                <span
                  className={cn(
                    "block truncate font-mono text-[0.56rem] tracking-[0.14em] uppercase transition-colors duration-500 sm:text-[0.6rem]",
                    current ? "text-brand-700" : "text-steel-600 group-hover:text-ink-900",
                  )}
                >
                  {twoDigits(beat)}
                  <span className={LABELS_FROM[labelsFrom]}> {item.label}</span>
                </span>
                <span className="relative mt-2 block h-0.5 overflow-hidden rounded-full bg-ink-900/10">
                  <span
                    className="mill-seg absolute inset-0 rounded-full bg-brand-500"
                    style={{ "--n": index }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <FilmSkip tone="light" onSkip={onSkip} />
    </nav>
  );
}
