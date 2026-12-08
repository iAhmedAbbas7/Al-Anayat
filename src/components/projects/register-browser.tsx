"use client";

import { ArrowUp, Factory } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { scopeLabels } from "@/content/projects";
import type { RegisterChapter, RegisterClient, RegisterEntry } from "@/content/register";
import { cn } from "@/lib/cn";
import { opticalSize, type LogoSlot } from "@/lib/optical-size";

import { LivePlan } from "./live-plan";

/** A logo on a chip in the list, and in the drawing's title block. */
const CHIP: LogoSlot = { area: 2000, maxWidth: 96, maxHeight: 30, maxUpscale: 1.25 };
const TITLE: LogoSlot = { area: 1100, maxWidth: 76, maxHeight: 24, maxUpscale: 1.25 };

/** Hatch pattern ids: the drawing beside the list, and each project's own plan on smaller screens. */
const STAGE_HATCH = "references-plan-hatch";
const hatchOf = (index: number) => `references-plan-hatch-${index}`;

/** From a laptop up the list sits beside the drawing (Tailwind's `lg`). */
const WIDE = "(min-width: 64rem)";

/** The figure a project published, if any. */
function figureOf(entry: RegisterEntry) {
  if (entry.looms) return { value: entry.looms, unit: "looms" };
  if (entry.plants && entry.plants > 1) return { value: entry.plants, unit: "plants" };
  return null;
}

function Logo({
  client,
  slot,
  decorative = false,
}: {
  client: RegisterClient;
  slot: LogoSlot;
  /** Beside the client's name already, so screen readers skip it. */
  decorative?: boolean;
}) {
  if (!client.logo) return null;
  const size = opticalSize(client.logo, slot);
  return (
    <Image
      src={client.logo}
      alt={decorative ? "" : client.name}
      width={size.width}
      height={size.height}
      sizes={`${size.width}px`}
      className="h-auto max-h-full w-auto max-w-full object-contain"
    />
  );
}

/** What the drawings' outlines mean. */
function Legend() {
  return (
    <span className="flex items-center gap-4">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-[3px] border border-brand-600 bg-brand-50" />
        In this project
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-[3px] border border-dashed border-steel-400" />
        Not in it
      </span>
    </span>
  );
}

/**
 * The reference list beside the drawing. From a laptop up the drawing stays in view: the project
 * reaching the middle of the screen is picked out on the plan (so is one the pointer moves over).
 * On smaller screens each project carries its client's logo and its own plan.
 */
export function RegisterBrowser({
  chapters,
  total,
}: {
  chapters: readonly RegisterChapter[];
  total: number;
}) {
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const entries = chapters.flatMap((chapter) => chapter.entries);
  const offsets = chapters.map((_, index) =>
    chapters.slice(0, index).reduce((count, chapter) => count + chapter.entries.length, 0),
  );

  useEffect(() => {
    // A line across the middle of the screen: the project crossing it is the one drawn. Only
    // watched while the drawing is beside the list.
    const wide = window.matchMedia(WIDE);
    let observer: IntersectionObserver | null = null;
    const watch = () => {
      observer?.disconnect();
      observer = null;
      if (!wide.matches) return;
      observer = new IntersectionObserver(
        (records) => {
          for (const record of records) {
            if (record.isIntersecting)
              setActive(Number((record.target as HTMLElement).dataset.index));
          }
        },
        { rootMargin: "-46% 0px -53% 0px" },
      );
      for (const row of rows.current) if (row) observer.observe(row);
    };
    watch();
    wide.addEventListener("change", watch);
    return () => {
      wide.removeEventListener("change", watch);
      observer?.disconnect();
    };
  }, []);

  /** A pointer moving over a project draws it; one standing still while the list scrolls doesn't. */
  const point = (index: number) => (event: PointerEvent) => {
    if (event.pointerType === "mouse" && (event.movementX !== 0 || event.movementY !== 0)) {
      setActive(index);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-10 xl:gap-14">
      <div className="lg:col-span-5 xl:col-span-6">
        <p
          aria-hidden
          className="reveal mb-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-mono text-[0.58rem] tracking-[0.16em] text-steel-500 uppercase sm:mb-12 lg:hidden"
        >
          <span className="flex items-center gap-2">
            <ArrowUp className="size-3 text-steel-400" />
            Plans, not to scale
          </span>
          <Legend />
        </p>
        {chapters.map((chapter, chapterIndex) => (
          <section
            key={chapter.id}
            aria-labelledby={`references-${chapter.id}`}
            className={chapterIndex > 0 ? "mt-16 lg:mt-24" : undefined}
          >
            <div className="reveal flex items-baseline justify-between gap-4 border-b border-ink-950 pb-4">
              <h3 id={`references-${chapter.id}`} className="type-h3 text-ink-950">
                {chapter.title}
              </h3>
              <p className="font-mono text-[0.66rem] tracking-[0.16em] whitespace-nowrap text-steel-500 uppercase">
                {chapter.projects} projects
              </p>
            </div>
            <ol role="list">
              {chapter.entries.map((entry, position) => {
                const index = offsets[chapterIndex] + position;
                return (
                  <Row
                    key={entry.number}
                    entry={entry}
                    index={index}
                    active={index === active}
                    onPointerMove={point(index)}
                    attach={(node) => {
                      rows.current[index] = node;
                    }}
                  />
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <div aria-hidden className="@container hidden lg:col-span-7 lg:block xl:col-span-6">
        <Stage entry={entries[active]} total={total} />
      </div>
    </div>
  );
}

/** The client's logo; a mill drawn plain where the client isn't named, or several are listed. */
function ClientMark({ entry, className }: { entry: RegisterEntry; className?: string }) {
  const client = entry.clients[0];
  return (
    <span
      className={cn(
        "flex h-12 items-center justify-center rounded-xl border border-line bg-white px-3",
        className,
      )}
    >
      {entry.clients.length > 1 ? (
        <span className="flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.14em] text-steel-500 uppercase">
          <Factory aria-hidden strokeWidth={1.5} className="size-5 text-brand-600" />
          {entry.clients.length} mills
        </span>
      ) : client.logo ? (
        <Logo client={client} slot={CHIP} decorative />
      ) : (
        <Factory aria-hidden strokeWidth={1.5} className="size-6 text-brand-600" />
      )}
    </span>
  );
}

function Row({
  entry,
  index,
  active,
  onPointerMove,
  attach,
}: {
  entry: RegisterEntry;
  index: number;
  active: boolean;
  onPointerMove: (event: PointerEvent) => void;
  attach: (node: HTMLLIElement | null) => void;
}) {
  const figure = figureOf(entry);
  const together = entry.clients.length > 1;

  return (
    <li
      ref={attach}
      data-index={index}
      data-active={active}
      onPointerMove={onPointerMove}
      className="group/row reveal relative border-b border-line"
    >
      {/* The project on the drawing, marked beside it (from a laptop up). */}
      <span
        aria-hidden
        className="absolute top-6 bottom-6 -left-5 hidden w-0.5 origin-top scale-y-0 rounded-full bg-brand-500 transition-transform duration-500 ease-out-expo lg:block lg:group-data-[active=true]/row:scale-y-100 xl:-left-6"
      />
      {/*
        Phones: the logo and figure, the project, then its plan. Tablets: the plan beside the text.
        From a laptop up: number, (logo,) project and figure; the plan is the drawing beside the list.
      */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 py-8 [grid-template-areas:'logo_figure'_'head_head'_'body_body'_'plan_plan'] sm:py-10 md:grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1.15fr)] md:grid-rows-[auto_auto_auto_1fr] md:gap-x-8 md:[grid-template-areas:'logo_figure_plan'_'head_head_plan'_'body_body_plan'_'._._plan'] lg:grid-cols-[2.75rem_minmax(0,1fr)_auto] lg:grid-rows-none lg:gap-x-5 lg:py-6 lg:[grid-template-areas:'num_head_figure'_'num_body_figure'] xl:grid-cols-[2.75rem_7.5rem_minmax(0,1fr)_auto] xl:gap-x-6 xl:[grid-template-areas:'num_logo_head_figure'_'num_logo_body_figure']">
        <span className="hidden pt-0.5 font-mono text-[0.68rem] tracking-[0.1em] whitespace-nowrap text-steel-400 tabular-nums transition-colors duration-500 [grid-area:num] lg:block lg:group-data-[active=true]/row:text-brand-600">
          {entry.number}
        </span>

        <ClientMark
          entry={entry}
          className="w-32 self-center justify-self-start [grid-area:logo] lg:hidden xl:flex xl:w-full xl:self-start"
        />

        {figure ? (
          <p className="self-center text-right [grid-area:figure] lg:self-start">
            <span className="block font-display text-[1.65rem] leading-none font-semibold tracking-[-0.03em] text-ink-950 [font-stretch:112%] tabular-nums lg:text-[1.75rem]">
              {figure.value}
            </span>
            <span className="mt-1.5 block font-mono text-[0.6rem] tracking-[0.16em] text-brand-700 uppercase">
              {figure.unit}
            </span>
          </p>
        ) : null}

        <div className="mt-6 min-w-0 [grid-area:head] lg:mt-0">
          <p className="font-mono text-[0.62rem] tracking-[0.16em] text-steel-500 uppercase">
            <span className="text-brand-700 lg:hidden">{entry.number} · </span>
            {entry.location}
          </p>
          <h4 className="mt-1.5 font-display text-[clamp(1.25rem,1.1rem+0.45vw,1.5rem)] leading-tight font-semibold tracking-[-0.02em] text-balance text-ink-950 [font-stretch:106%] transition-colors duration-500 lg:text-steel-600 lg:group-hover/row:text-ink-900 lg:group-data-[active=true]/row:text-ink-950">
            {entry.name}
          </h4>
        </div>

        <div className="mt-3 min-w-0 [grid-area:body] lg:mt-2.5">
          <p className="text-[0.95rem] leading-relaxed text-pretty text-steel-700">
            {entry.summary}.
          </p>
          {together ? (
            <ul aria-label="The mills" className="mt-5 grid grid-cols-3 gap-2 lg:mt-4">
              {entry.clients.map((member) => (
                <li
                  key={member.name}
                  className="flex h-12 items-center justify-center rounded-xl border border-line bg-white px-2.5 py-2"
                >
                  {member.logo ? (
                    <Logo client={member} slot={CHIP} />
                  ) : (
                    <span className="text-center text-xs text-steel-700">{member.name}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
          {entry.remark ? (
            <figure className="mt-5 border-l-2 border-brand-200 pl-4 lg:mt-4">
              <blockquote className="text-[0.92rem] leading-relaxed text-pretty text-ink-900">
                “{entry.remark.quote}”
              </blockquote>
              <figcaption className="mt-2 font-mono text-[0.6rem] tracking-[0.14em] text-steel-500 uppercase">
                {entry.remark.author}, {entry.remark.role}
              </figcaption>
            </figure>
          ) : null}
        </div>

        {/* Phones and tablets: the project's own plan, moving while it is on screen. */}
        <div
          aria-hidden
          className="relative mt-7 self-start overflow-hidden rounded-2xl border border-steel-200 bg-[#fbfcfd] p-3 [grid-area:plan] sm:p-4 md:mt-0 lg:hidden"
        >
          <div className="absolute inset-0 bg-grid-light mask-[radial-gradient(ellipse_75%_70%_at_50%_45%,black,transparent)]" />
          <div className="relative">
            <LivePlan entry={entry} hatchId={hatchOf(index)} defer />
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * The drawing, in view while the list scrolls past: the plan, and its title block. Its size and
 * place come from `.register-stage` (globals.css), which counts on the fixed sizes of the frame
 * around the plan here.
 */
function Stage({ entry, total }: { entry: RegisterEntry; total: number }) {
  const client = entry.clients.length === 1 ? entry.clients[0] : null;
  return (
    <div className="register-stage">
      <div className="reveal rounded-[1.75rem] border border-line bg-white p-2.5 shadow-[0_40px_100px_-70px_rgb(13_101_145/0.55)]">
        <div className="relative overflow-hidden rounded-[1.25rem] border border-steel-200 bg-[#fbfcfd]">
          <div className="absolute inset-0 bg-grid-light mask-[radial-gradient(ellipse_70%_65%_at_50%_45%,black,transparent)]" />
          <div className="relative px-5 pt-6 pb-3 xl:px-6 xl:pt-7">
            <LivePlan entry={entry} hatchId={STAGE_HATCH} />
          </div>
          <div className="relative flex h-10 items-center justify-between gap-4 border-t border-steel-200 px-5 font-mono text-[0.56rem] tracking-[0.16em] text-steel-500 uppercase xl:px-6">
            <span className="flex items-center gap-2">
              <ArrowUp className="size-3 text-steel-400" />
              Plan, not to scale
            </span>
            <Legend />
          </div>
        </div>

        {/* The title block, as on a drawing: whose project, where, what it covered; its number in the corner. */}
        <dl className="mt-2.5 grid h-36 grid-cols-3 grid-rows-[4.25rem_minmax(0,1fr)] overflow-hidden rounded-[1.25rem] border border-steel-200">
          <Cell label="Client" entry={entry} className="col-span-2 border-r border-b">
            <span className="flex h-7 min-w-0 items-center gap-3">
              {client?.logo ? (
                <span className="flex h-7 shrink-0 items-center">
                  <Logo client={client} slot={TITLE} />
                </span>
              ) : client ? (
                <Factory strokeWidth={1.5} className="size-5 shrink-0 text-brand-600" />
              ) : null}
              <span className="truncate">{entry.name}</span>
            </span>
          </Cell>
          <Cell label="Location" entry={entry} className="border-b">
            <span className="flex h-7 min-w-0 items-center">
              <span className="truncate">{entry.location}</span>
            </span>
          </Cell>
          <Cell label="In this project" entry={entry} className="col-span-2 border-r">
            <span className="line-clamp-2 min-h-[2lh]">
              {entry.scopes.map((scope) => scopeLabels[scope]).join(" · ")}
            </span>
          </Cell>
          <Cell label="No." entry={entry}>
            <span className="block min-h-[2lh] truncate tabular-nums">
              {entry.number}
              <span className="text-steel-400"> / {total}</span>
            </span>
          </Cell>
        </dl>
      </div>
    </div>
  );
}

function Cell({
  label,
  entry,
  className,
  children,
}: {
  label: string;
  entry: RegisterEntry;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col justify-center border-steel-200 px-4 xl:px-5",
        className,
      )}
    >
      <dt className="font-mono text-[0.56rem] leading-none tracking-[0.16em] text-steel-500 uppercase">
        {label}
      </dt>
      <dd
        key={entry.number}
        className="mt-1.5 animate-rise-in text-sm leading-snug font-semibold text-ink-950 motion-reduce:animate-none"
      >
        {children}
      </dd>
    </div>
  );
}
