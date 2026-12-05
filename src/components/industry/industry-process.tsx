import type { ComponentType, CSSProperties } from "react";

import { InView } from "@/components/ui/in-view";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitWords } from "@/components/ui/split-words";
import type { IndustryPage } from "@/content/industry-pages";

const pad = (value: number) => String(value).padStart(2, "0");
const order = (index: number) => ({ ["--i" as string]: index }) as CSSProperties;

/**
 * The light pause between the hero and the machines: one sentence about the air, over a drawing of
 * the material itself going through the mill's departments. `Art` is that drawing: 1600 × 340
 * drawing units, laid out left to right with an equal share of its width per department. On phones
 * it is turned to run down the page.
 */
export function IndustryProcess({ page, Art }: { page: IndustryPage; Art: ComponentType }) {
  const { process } = page;
  const titleId = `${page.slug}-process-title`;
  const stages = process.stages;
  // One track per department; labels arrive as the drawing passes them, in the same overall time.
  const tracks = `repeat(${stages.length}, minmax(0, 1fr))`;
  const pace = { ["--step" as string]: `${(2.16 / Math.max(1, stages.length - 1)).toFixed(3)}s` } as CSSProperties;

  return (
    <section
      id={`${page.slug}-process`}
      aria-labelledby={titleId}
      className="relative isolate overflow-hidden bg-canvas py-20 sm:py-24 lg:py-28"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-grid-light absolute inset-0 mask-[radial-gradient(ellipse_75%_55%_at_50%_72%,black,transparent)]" />
        <div className="absolute bottom-0 left-1/2 h-2/3 w-[120%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgb(24_152_208/0.07),transparent)]" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <Eyebrow className="reveal">{process.eyebrow}</Eyebrow>
            <h2
              id={titleId}
              className="reveal reveal-words mt-6 font-display text-[clamp(2.1rem,1.2rem+2.9vw,4rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-ink-950 font-stretch-110%"
            >
              <SplitWords segments={[{ text: process.muted, className: "text-steel-500" }, { text: process.statement }]} />
            </h2>
          </div>
          <p
            className="reveal max-w-md text-pretty text-steel-700 lg:col-span-4 lg:justify-self-end lg:pb-2 lg:text-[1.05rem]"
            style={{ ["--reveal-delay" as string]: "200ms" } as CSSProperties}
          >
            {process.body}
          </p>
        </div>

        <InView className="thread mt-14 sm:mt-16 lg:mt-24">
          {/* Wide screens: the material runs left to right over the departments. */}
          <div className="max-md:hidden">
            <Art />
            <ol className="mt-8 grid border-t border-line" style={{ gridTemplateColumns: tracks, ...pace }}>
              {stages.map((stage, index) => (
                <li key={stage} style={order(index)} className="thread-stage relative px-1 pt-5 text-center">
                  <span aria-hidden className="absolute -top-px left-1/2 h-2.5 w-px -translate-x-1/2 bg-steel-400" />
                  <span className="block font-mono text-[0.6rem] tracking-[0.16em] text-brand-700">{pad(index + 1)}</span>
                  <span className="mt-1.5 block text-sm font-medium text-balance text-ink-900 lg:text-[0.95rem]">{stage}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Phones: it runs down the page, each department beside its stretch. */}
          <div className="flex md:hidden">
            <div className="relative h-[calc(8rem*1600/340)] w-32 shrink-0">
              <div className="thread-turn absolute top-0 left-0 h-32 w-[calc(8rem*1600/340)]">
                <Art />
              </div>
            </div>
            <ol className="ml-4 grid flex-1 border-l border-line" style={{ gridTemplateRows: tracks, ...pace }}>
              {stages.map((stage, index) => (
                <li key={stage} style={order(index)} className="thread-stage relative flex items-center gap-3 pl-5">
                  <span aria-hidden className="absolute top-1/2 -left-px h-px w-2.5 bg-steel-400" />
                  <span className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-700">{pad(index + 1)}</span>
                  <span className="text-[0.95rem] font-medium text-ink-900">{stage}</span>
                </li>
              ))}
            </ol>
          </div>
        </InView>

        <div
          aria-hidden
          className="reveal mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase sm:mt-12 md:justify-end"
        >
          <span className="flex items-center gap-2.5">
            <span className="h-0.5 w-7 bg-[radial-gradient(circle,var(--color-brand-500)_1px,transparent_1.5px)] bg-size-[6px_2px]" />
            {process.air}
          </span>
          <span className="flex items-center gap-2.5">
            <svg viewBox="0 0 10 14" className="h-3.5 w-2.5 text-brand-500" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M5 1v11M1.5 8.5 5 12l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {process.away}
          </span>
        </div>
      </Container>
    </section>
  );
}
