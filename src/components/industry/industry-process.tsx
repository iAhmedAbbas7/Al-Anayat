import type { CSSProperties } from "react";

import { InView } from "@/components/ui/in-view";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitHeading } from "@/components/ui/split-words";
import type { IndustryPage } from "@/content/industry-pages";
import { twoDigits } from "@/lib/format";
import { revealDelay, stagger } from "@/lib/motion";

import { ProcessArt } from "./industry-art";

export function IndustryProcess({ page }: { page: IndustryPage }) {
  const { process } = page;
  const titleId = `${page.slug}-process-title`;
  const stages = process.stages;
  const pace: CSSProperties = {
    "--tracks": `repeat(${stages.length}, minmax(0, 1fr))`,
    "--step": `${(2.16 / Math.max(1, stages.length - 1)).toFixed(3)}s`,
  };

  return (
    <section
      id={`${page.slug}-process`}
      aria-labelledby={titleId}
      className="relative isolate overflow-hidden bg-canvas py-20 sm:py-24 lg:py-28 pointer-coarse:content-auto"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-light mask-[radial-gradient(ellipse_75%_55%_at_50%_72%,black,transparent)]" />
        <div className="absolute bottom-0 left-1/2 h-2/3 w-[120%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgb(24_152_208/0.07),transparent)]" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <Eyebrow className="reveal">{process.eyebrow}</Eyebrow>
            <SplitHeading
              id={titleId}
              segments={[
                { text: process.muted, className: "text-steel-500" },
                { text: process.statement },
              ]}
              className="mt-6 font-display text-[clamp(2.1rem,1.2rem+2.9vw,4rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-ink-950 font-stretch-110%"
            />
          </div>
          <p
            className="reveal max-w-md text-pretty text-steel-700 lg:col-span-4 lg:justify-self-end lg:pb-2 lg:text-[1.05rem]"
            style={revealDelay(200)}
          >
            {process.body}
          </p>
        </div>

        <InView className="thread mt-14 flex sm:mt-16 md:block lg:mt-24">
          <div className="relative h-[calc(8rem*1600/340)] w-32 shrink-0 md:h-auto md:w-auto">
            <div className="thread-turn absolute top-0 left-0 h-32 w-[calc(8rem*1600/340)] md:static md:h-auto md:w-auto md:transform-none">
              <ProcessArt industry={page.slug} />
            </div>
          </div>
          <ol
            className="ml-4 grid flex-1 grid-rows-(--tracks) border-l border-line md:mt-8 md:ml-0 md:grid-cols-(--tracks) md:grid-rows-none md:border-t md:border-l-0"
            style={pace}
          >
            {stages.map((stage, index) => (
              <li
                key={stage}
                style={stagger(index)}
                className="thread-stage relative flex items-center gap-3 pl-5 md:block md:px-1 md:pt-5 md:text-center"
              >
                <span
                  aria-hidden
                  className="absolute top-1/2 -left-px h-px w-2.5 bg-steel-400 md:-top-px md:left-1/2 md:h-2.5 md:w-px md:-translate-x-1/2"
                />
                <span className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-700 md:block">
                  {twoDigits(index + 1)}
                </span>
                <span className="text-[0.95rem] font-medium text-ink-900 md:mt-1.5 md:block md:text-sm md:text-balance lg:text-[0.95rem]">
                  {stage}
                </span>
              </li>
            ))}
          </ol>
        </InView>

        <div
          aria-hidden
          className="reveal mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[0.6rem] tracking-[0.16em] text-steel-600 uppercase sm:mt-12 md:justify-end"
        >
          <span className="flex items-center gap-2.5">
            <span className="h-0.5 w-7 bg-[radial-gradient(circle,var(--color-brand-500)_1px,transparent_1.5px)] bg-size-[6px_2px]" />
            {process.air}
          </span>
          <span className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 10 14"
              className="h-3.5 w-2.5 text-brand-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <path d="M5 1v11M1.5 8.5 5 12l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {process.away}
          </span>
        </div>
      </Container>
    </section>
  );
}
