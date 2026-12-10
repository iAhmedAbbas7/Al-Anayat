import type { ReactNode } from "react";

import { Eyebrow } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { stagger } from "@/lib/motion";

export interface FilmCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly highlight: string;
  readonly intro: string;
}

export function FilmOpening({
  titleId,
  film,
  cue,
  cueClassName,
  active,
  onReturn,
}: {
  titleId: string;
  film: FilmCopy;
  cue: string;
  cueClassName?: string;
  active: number;
  onReturn: () => void;
}) {
  return (
    <div
      data-state={active <= 0 ? "active" : "after"}
      onFocus={() => {
        if (active > 0) onReturn();
      }}
      className="film-beat col-start-1 row-start-1 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12"
    >
      <div className="lg:col-span-7">
        <div className="film-in" style={stagger(0)}>
          <Eyebrow>{film.eyebrow}</Eyebrow>
        </div>
        <h2
          id={titleId}
          className="film-in mt-3 font-display text-[clamp(1.85rem,min(4.4vw,6.6svh),3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance font-stretch-112% lg:mt-5"
          style={stagger(1)}
        >
          {film.title}{" "}
          <span className="bg-linear-to-r from-brand-500 via-brand-600 to-brand-700 bg-clip-text text-transparent">
            {film.highlight}
          </span>
        </h2>
      </div>
      <div className="lg:col-span-5">
        <p
          className="film-in mt-3 max-w-xl text-[0.9rem] leading-relaxed text-pretty text-steel-700 sm:text-base lg:mt-0 lg:text-[1.05rem]"
          style={stagger(2)}
        >
          {film.intro}
        </p>
        <p
          className={cn(
            "film-in mt-4 inline-flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] text-steel-600 uppercase lg:mt-5",
            cueClassName,
          )}
          style={stagger(3)}
        >
          <span
            aria-hidden
            className="film-cue relative h-7 w-4.5 rounded-full border border-ink-900/25"
          />
          {cue}
        </p>
      </div>
    </div>
  );
}

export function FilmMeta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p
      className="film-in flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] uppercase sm:text-[0.64rem]"
      style={stagger(0)}
    >
      <span className="text-brand-700">{children}</span>
      <span aria-hidden className="h-px w-5 bg-ink-900/15" />
      <span className="text-steel-600">{label}</span>
    </p>
  );
}
