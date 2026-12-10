import { Gauge, Package, RotateCcw, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import type { ProductSectionProps } from "@/components/product/section-props";
import { AirflowLines } from "@/components/ui/airflow-lines";
import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { routes } from "@/content/routes";
import { getProduct } from "@/content/products";
import { systems, type AirSystem, type Placement } from "@/content/systems";
import type { Product } from "@/content/types";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";
import { revealDelay } from "@/lib/motion";

const NOTE_ICONS: Record<AirSystem["note"]["icon"], LucideIcon> = {
  loop: RotateCcw,
  bale: Package,
  control: Gauge,
};

const STAGGER_MS = 140;

const step = (ms: number): CSSProperties => ({ "--d": `${ms}ms` });

export function ProductSystem({ entry, placement }: ProductSectionProps<Placement>) {
  const { product } = entry;
  const { system, systemIndex } = placement;
  const id = `${product.slug}-system`;
  const NoteIcon = NOTE_ICONS[system.note.icon];
  const loops = system.returnTo !== undefined;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative isolate overflow-hidden bg-ink-950 py-20 text-white sm:py-24 lg:py-32 pointer-coarse:content-auto"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_75%_60%_at_50%_60%,black,transparent)]" />
        <div className="absolute top-[64%] left-1/2 size-240 -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.15),transparent_62%)]" />
        <AirflowLines className="opacity-25" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow tone="dark" className="reveal">
              Where it fits · System {twoDigits(systemIndex + 1)} / {twoDigits(systems.length)}
            </Eyebrow>
            <h2
              id={`${id}-title`}
              className="reveal mt-5 type-h2 text-balance"
              style={revealDelay(60)}
            >
              Part of {system.title.replace(/^The /, "the ")}.
            </h2>
            <p
              className="reveal mt-5 max-w-2xl type-lead text-pretty text-steel-300"
              style={revealDelay(120)}
            >
              {system.summary}
            </p>
          </div>
          <div className="reveal lg:col-span-4 lg:justify-self-end" style={revealDelay(180)}>
            <ButtonLink href={`${routes.products}#how-it-fits`} variant="outlineDark">
              Watch the full system
              <LinkArrow direction="out" />
            </ButtonLink>
          </div>
        </div>

        <div className="reveal route relative mt-14 sm:mt-16 lg:mt-20">
          {loops ? <LoopArc system={system} current={placement.stageIndex} /> : null}

          <ol
            className={cn(
              "relative grid grid-cols-1 lg:grid-cols-(--stations)",
              loops && "lg:pt-12",
            )}
            style={{ "--stations": `repeat(${system.stages.length}, minmax(0, 1fr))` }}
          >
            {system.stages.map((stage, index) => {
              const state =
                index < placement.stageIndex
                  ? "past"
                  : index === placement.stageIndex
                    ? "current"
                    : "next";
              return (
                <li
                  key={stage.title}
                  aria-current={state === "current" ? "step" : undefined}
                  className="relative grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 pb-9 last:pb-0 lg:flex lg:flex-col lg:items-center lg:px-3 lg:pb-0 lg:text-center"
                  style={step(index * STAGGER_MS)}
                >
                  {index < system.stages.length - 1 ? (
                    <span
                      aria-hidden
                      className="absolute top-8 -bottom-8 left-8 w-px bg-white/12 lg:top-14 lg:bottom-auto lg:left-1/2 lg:h-px lg:w-full"
                    >
                      {state === "past" ? (
                        <span className="route-seg absolute inset-0 bg-linear-to-b from-brand-500 to-brand-300 lg:bg-linear-to-r" />
                      ) : null}
                    </span>
                  ) : null}

                  <div className="relative flex h-16 items-center justify-center lg:h-28 lg:w-full">
                    {state === "current" ? (
                      <StationPorthole product={product} />
                    ) : (
                      <span
                        aria-hidden
                        className={cn(
                          "route-node block size-3 rounded-full",
                          state === "past"
                            ? "bg-brand-400 shadow-[0_0_12px_rgb(63_176_226/0.6)]"
                            : "bg-ink-950 ring-[1.5px] ring-white/35",
                        )}
                      />
                    )}
                  </div>

                  <div className="route-copy min-w-0 pt-[1.3rem] lg:pt-5">
                    <p
                      className={cn(
                        "font-mono text-[0.6rem] tracking-[0.16em] uppercase",
                        state === "current" ? "text-brand-300" : "text-steel-500",
                      )}
                    >
                      Stage {twoDigits(index + 1)}
                    </p>
                    <h3
                      className={cn(
                        "mt-1.5 text-[1.02rem] leading-snug font-semibold",
                        state === "current" ? "text-white" : "text-steel-300",
                      )}
                    >
                      {stage.title}
                    </h3>
                    {state === "current" ? (
                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-pretty text-steel-300 lg:mx-auto lg:max-w-[16rem]">
                        {stage.body}
                      </p>
                    ) : null}
                    <ul
                      aria-label={`${stage.title}: products`}
                      className="mt-3 flex flex-col gap-1.5 text-[0.84rem] leading-snug lg:items-center"
                    >
                      {stage.products.map((slug) => {
                        const item = getProduct(slug);
                        return (
                          <li key={slug}>
                            {slug === product.slug ? (
                              <span aria-current="page" className="font-semibold text-brand-300">
                                {item.name}
                              </span>
                            ) : (
                              <Link
                                href={routes.product(slug)}
                                prefetch
                                className="text-steel-400 transition-colors duration-300 hover:text-white"
                              >
                                {item.name}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>

          <p
            className={cn(
              "route-copy mt-10 flex items-center gap-2.5 font-mono text-[0.62rem] tracking-[0.16em] text-steel-400 uppercase lg:mt-14 lg:justify-center",
              loops && "lg:hidden",
            )}
            style={step(system.stages.length * STAGGER_MS)}
          >
            <NoteIcon aria-hidden className="size-3.5 text-brand-300" />
            {system.note.text}
          </p>
        </div>
      </Container>
    </section>
  );
}

function StationPorthole({ product }: { product: Product }) {
  return (
    <span className="route-node relative flex size-16 items-center justify-center rounded-full border border-brand-300/60 bg-ink-900 shadow-[0_0_0_5px_rgb(63_176_226/0.12),0_0_36px_rgb(63_176_226/0.35)] lg:size-28 lg:shadow-[0_0_0_8px_rgb(63_176_226/0.1),0_0_56px_rgb(63_176_226/0.35)]">
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_58%,rgb(63_176_226/0.28),transparent_68%)]"
      />
      <span
        aria-hidden
        className="route-ring absolute inset-[7%] rounded-full border border-dashed border-white/20"
      />
      <span
        aria-hidden
        className="route-pulse absolute -inset-px rounded-full border border-brand-300/60"
      />
      <Image
        src={product.image}
        alt=""
        sizes="(min-width: 1024px) 5rem, 3rem"
        className={cn(
          "relative h-auto max-h-[60%] w-auto max-w-[66%] object-contain",
          product.imageTreatment === "boxed"
            ? "rounded-md"
            : "drop-shadow-[0_10px_12px_rgb(0_0_0/0.55)]",
        )}
      />
    </span>
  );
}

function LoopArc({ system, current }: { system: AirSystem; current: number }) {
  const count = system.stages.length;
  const from = count - 1;
  const to = system.returnTo ?? 0;
  const centre = 650;
  const end = (index: number) => centre - (index === current ? 350 : 38) - 16;
  const x = (index: number) => ((index + 0.5) / count) * 1000;
  const apex = (end(from) + end(to)) / 8 + 15;
  const percent = (index: number) => `${((index + 0.5) / count) * 100}%`;

  return (
    <div
      aria-hidden
      className="route-arc pointer-events-none absolute inset-x-0 top-0 hidden h-26 lg:block"
      style={step(count * STAGGER_MS + 200)}
    >
      <svg
        viewBox="0 0 1000 650"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <path
          d={`M ${x(from)} ${end(from)} C ${x(from)} 20, ${x(to)} 20, ${x(to)} ${end(to)}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
          vectorEffect="non-scaling-stroke"
          className="text-brand-300/70"
        />
      </svg>
      <span
        className="absolute size-0 -translate-x-1/2 -translate-y-full border-x-4 border-t-[6px] border-x-transparent border-t-brand-300"
        style={{ left: percent(to), top: `${(end(to) + 16) / 100}rem` }}
      />
      <span
        className="absolute inline-flex -translate-x-1/2 -translate-y-full items-center gap-2 pb-1.5 font-mono text-[0.6rem] tracking-[0.16em] whitespace-nowrap text-brand-200 uppercase"
        style={{ left: `${((from + to + 1) / 2 / count) * 100}%`, top: `${apex / 100}rem` }}
      >
        <RotateCcw className="size-3" />
        {system.note.text}
      </span>
    </div>
  );
}
