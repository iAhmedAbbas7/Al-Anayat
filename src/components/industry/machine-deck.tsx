"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { ButtonLink } from "@/components/ui/primitives";
import type { MillZone } from "@/content/industry-pages";
import { cn } from "@/lib/cn";

export interface MachineSheet {
  /** The job the machine leads, and the walkthrough beat it opens. */
  readonly zone: MillZone;
  readonly job: string;
  readonly name: string;
  readonly summary: string;
  readonly notes: readonly string[];
  readonly family: string;
  readonly href: string;
  readonly image: StaticImageData;
  readonly imageAlt: string;
  readonly maxDisplayWidth: number;
}

interface Deck {
  readonly active: number;
  /** The sheet flicking off the top of the deck, or -1. */
  readonly leaving: number;
  /** 1 going forward through the deck, -1 going back. */
  readonly dir: 1 | -1;
}

/** How long a sheet stays on top while nobody is reading it. */
const SHEET_DURATION = "8s";
/** Grid references in the sheet's margins, as on an engineering drawing. */
const COLUMNS = ["1", "2", "3", "4", "5", "6", "7", "8"];
const ROWS = ["A", "B", "C", "D"];
const CORNERS = [
  "-top-4 -left-4 border-t border-l",
  "-top-4 -right-4 border-t border-r",
  "-bottom-4 -left-4 border-b border-l",
  "-bottom-4 -right-4 border-b border-r",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");
const order = (index: number) => ({ ["--i" as string]: index }) as CSSProperties;

/**
 * The lead machine of each job as a deck of drawing sheets (WAI-ARIA carousel pattern). The sheet
 * on top flicks away to reveal the next, whose drawing then settles in. The deck turns on its own
 * while it is on screen and nobody is reading it: hover, keyboard focus and the pause button hold
 * it, and with reduced motion it turns only on request. A swipe, the arrows or the index turn it.
 */
export function MachineDeck({
  slug,
  industry,
  label,
  sheets,
}: {
  slug: string;
  industry: string;
  label: string;
  sheets: readonly MachineSheet[];
}) {
  const [deck, setDeck] = useState<Deck>({ active: 0, leaving: -1, dir: 1 });
  const [userPaused, setUserPaused] = useState(false);
  const [reading, setReading] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const { active, leaving, dir } = deck;
  const paused = userPaused || reading || !onScreen;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const step = (direction: 1 | -1) =>
    setDeck((current) => ({
      active: (current.active + direction + sheets.length) % sheets.length,
      leaving: current.active,
      dir: direction,
    }));
  const show = (target: number) =>
    setDeck((current) =>
      target === current.active
        ? current
        : { active: target, leaving: current.active, dir: target > current.active ? 1 : -1 },
    );
  const settle = (index: number) =>
    setDeck((current) => (current.leaving === index ? { ...current, leaving: -1 } : current));

  const onPointerDown = (event: PointerEvent) => {
    swipe.current = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.3) step(dx < 0 ? 1 : -1);
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setReading(false);
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setReading(true);
      }}
      onPointerLeave={() => setReading(false)}
      // Keyboard focus holds the deck; a click does not, so it plays on once the pointer leaves.
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setReading(true);
      }}
      onBlur={onBlur}
      className="reveal"
    >
      <div
        className="relative touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        {/* The rest of the deck, edge-on behind the sheet on top. */}
        <div aria-hidden className="absolute inset-x-[2.5%] -top-2 bottom-8 rounded-2xl bg-[#e2e8ed]/70 sm:-top-3" />
        <div aria-hidden className="absolute inset-x-[5%] -top-4 bottom-16 rounded-2xl bg-[#c9d3dc]/30 sm:-top-6" />

        <div className="relative grid">
          {sheets.map((sheet, index) => (
            <Sheet
              key={sheet.zone}
              sheet={sheet}
              index={index}
              count={sheets.length}
              slug={slug}
              industry={industry}
              state={index === active ? "active" : index === leaving ? "leaving" : "idle"}
              dir={dir}
              onLeft={() => settle(index)}
            />
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live={paused ? "polite" : "off"}>
        {`${active + 1} of ${sheets.length}: ${sheets[active].name}`}
      </p>

      <div className="mt-8 flex items-end gap-4 sm:mt-10 sm:gap-8">
        <ol
          aria-label="Machines"
          className="grid min-w-0 flex-1 gap-2 sm:gap-4"
          style={{ gridTemplateColumns: `repeat(${sheets.length}, minmax(0, 1fr))` }}
        >
          {sheets.map((sheet, index) => {
            const current = index === active;
            return (
              <li key={sheet.zone}>
                <button
                  type="button"
                  onClick={() => show(index)}
                  aria-label={`Show ${sheet.name}`}
                  aria-current={current}
                  className="group block w-full py-1 text-left"
                >
                  <span
                    className={cn(
                      "block truncate font-mono text-[0.58rem] tracking-[0.14em] uppercase transition-colors duration-500 sm:text-[0.62rem]",
                      current ? "text-white" : "text-steel-500 group-hover:text-steel-200",
                    )}
                  >
                    <span className={current ? "text-brand-300" : undefined}>{pad(index + 1)}</span>
                    <span className="max-sm:hidden"> {sheet.job}</span>
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 hidden truncate text-[0.8rem] transition-colors duration-500 lg:block",
                      current ? "text-steel-200" : "text-steel-500 group-hover:text-steel-300",
                    )}
                  >
                    {sheet.name}
                  </span>
                  <span className="relative mt-3 block h-0.5 overflow-hidden rounded-full bg-white/12">
                    <span
                      key={current ? `active-${active}` : `idle-${index}`}
                      className="hero-progress absolute inset-0 rounded-full bg-brand-400"
                      data-state={index < active ? "done" : current ? "active" : "idle"}
                      data-paused={paused}
                      style={{ ["--slide-duration" as string]: SHEET_DURATION }}
                      onAnimationEnd={current ? () => step(1) : undefined}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex shrink-0 items-center gap-2">
          <RoundButton label="Previous machine" onClick={() => step(-1)} className="max-sm:hidden">
            <ArrowLeft aria-hidden className="size-3.5" />
          </RoundButton>
          <RoundButton label="Next machine" onClick={() => step(1)} className="max-sm:hidden">
            <ArrowRight aria-hidden className="size-3.5" />
          </RoundButton>
          <RoundButton
            label={userPaused ? "Play the drawings" : "Pause the drawings"}
            onClick={() => setUserPaused((value) => !value)}
          >
            {userPaused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
          </RoundButton>
        </div>
      </div>
    </div>
  );
}

function RoundButton({
  label,
  onClick,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "flex size-9 items-center justify-center rounded-full border border-white/15 text-steel-300 transition-colors duration-300 hover:border-white/35 hover:text-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** One drawing sheet: the machine drawn to the left, its notes and title block to the right. */
function Sheet({
  sheet,
  index,
  count,
  slug,
  industry,
  state,
  dir,
  onLeft,
}: {
  sheet: MachineSheet;
  index: number;
  count: number;
  slug: string;
  industry: string;
  state: "active" | "leaving" | "idle";
  dir: 1 | -1;
  onLeft: () => void;
}) {
  const active = state === "active";
  return (
    <article
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}: ${sheet.name}`}
      aria-hidden={!active}
      inert={!active}
      data-state={state}
      data-dir={dir}
      onAnimationEnd={(event) => {
        if (state === "leaving" && event.target === event.currentTarget) onLeft();
      }}
      className="sheet relative col-start-1 row-start-1 overflow-hidden rounded-2xl bg-[#f8fafb] text-ink-950 shadow-[0_44px_90px_-44px_rgb(0_0_0/0.95)]"
    >
      {/* The drawing's border, with grid references in its margins on larger screens. */}
      <div aria-hidden className="pointer-events-none absolute inset-2.5 rounded-lg border border-steel-300 sm:inset-4" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-4 top-0 hidden h-4 grid-cols-8 font-mono text-[0.5rem] text-steel-400 lg:grid"
      >
        {COLUMNS.map((column) => (
          <span key={column} className="flex items-center justify-center border-l border-steel-300 first:border-l-0">
            {column}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-4 left-0 hidden w-4 grid-rows-4 font-mono text-[0.5rem] text-steel-400 lg:grid"
      >
        {ROWS.map((row) => (
          <span key={row} className="flex items-center justify-center border-t border-steel-300 first:border-t-0">
            {row}
          </span>
        ))}
      </div>

      <div className="relative grid h-full grid-rows-[auto_1fr] lg:min-h-[min(35rem,calc(100svh-13rem))] lg:grid-cols-[1.2fr_1fr] lg:grid-rows-1">
        <div className="relative flex items-center justify-center px-12 pt-10 pb-8 sm:px-16 sm:pt-16 sm:pb-14 lg:py-16">
          <div
            aria-hidden
            className="bg-grid-light absolute inset-2.5 mask-[radial-gradient(ellipse_60%_58%_at_50%_50%,black,transparent)] sm:inset-4"
          />
          <div className="sheet-figure relative min-w-0">
            <span aria-hidden className="sheet-centre absolute top-1/2 -right-10 -left-10 h-px text-steel-300" />
            <span aria-hidden data-axis="y" className="sheet-centre absolute -top-10 -bottom-10 left-1/2 w-px text-steel-300" />
            {CORNERS.map((corner) => (
              <span key={corner} aria-hidden className={cn("absolute size-3.5 border-brand-500/70", corner)} />
            ))}
            <Image
              src={sheet.image}
              alt={sheet.imageAlt}
              loading={index === 0 ? "eager" : undefined}
              sizes="(min-width: 1024px) 30rem, 70vw"
              style={{ maxWidth: `min(100%, ${sheet.maxDisplayWidth}px)` }}
              className="relative h-auto max-h-44 w-auto drop-shadow-[0_24px_22px_rgb(8_17_28/0.2)] sm:max-h-72 lg:max-h-[min(23rem,calc(100svh-24rem))]"
            />
          </div>
        </div>

        <div className="relative flex flex-col px-6 pt-6 pb-7 sm:px-10 sm:pt-7 sm:pb-10 lg:px-11 lg:pt-14 lg:pb-0 xl:px-14">
          {/* The divider between drawing and notes stops at the border, as on a drawing. */}
          <span
            aria-hidden
            className="absolute inset-x-2.5 top-0 h-px bg-steel-300 sm:inset-x-4 lg:inset-x-auto lg:inset-y-4 lg:left-0 lg:h-auto lg:w-px"
          />
          <p
            className="sheet-in flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.16em] uppercase sm:text-[0.64rem]"
            style={order(0)}
          >
            <span className="text-brand-700">Job {pad(index + 1)}</span>
            <span aria-hidden className="h-px w-5 bg-ink-900/15" />
            <span className="text-steel-500">{sheet.job}</span>
          </p>
          <h3
            className="sheet-in mt-3 font-display text-[clamp(1.6rem,1.15rem+1.5vw,2.55rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance font-stretch-110% lg:mt-4"
            style={order(1)}
          >
            {sheet.name}
          </h3>
          <p
            className="sheet-in mt-3 max-w-md text-[0.92rem] leading-relaxed text-pretty text-steel-700 sm:text-base lg:mt-4"
            style={order(2)}
          >
            {sheet.summary}
          </p>

          <div className="sheet-in mt-5 sm:mt-6 lg:mt-7" style={order(3)}>
            <p className="font-mono text-[0.56rem] tracking-[0.16em] text-steel-500 uppercase">Notes</p>
            <ol className="mt-2 border-t border-ink-900/10">
              {sheet.notes.map((note, position) => (
                <li
                  key={note}
                  className="flex items-baseline gap-3 border-b border-ink-900/10 py-1.5 text-[0.86rem] text-steel-800 sm:py-2 lg:py-2.5 lg:text-[0.92rem]"
                >
                  <span className="font-mono text-[0.58rem] text-brand-600 tabular-nums">{pad(position + 1)}</span>
                  {note}
                </li>
              ))}
            </ol>
          </div>

          {/* Sheets share the tallest one's height; on narrow screens the actions keep to its foot,
              on wide ones they keep clear of the title block even on the tallest sheet. */}
          <div
            className="sheet-in mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5 sm:gap-x-6 sm:pt-6 lg:mt-8 lg:pt-0 lg:pb-9"
            style={order(4)}
          >
            <ButtonLink href={sheet.href} prefetch={active}>
              View product
              <ArrowUpRight
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
              />
            </ButtonLink>
            <a
              href={`#${slug}-${sheet.zone}`}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-steel-700 transition-colors duration-300 hover:text-brand-700"
            >
              <span className="max-sm:hidden">See it in the mill</span>
              <span className="sm:hidden">In the mill</span>
              <ArrowDown aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>

          {/* The title block, sitting on the drawing's border. */}
          <dl
            className="sheet-in hidden grid-cols-3 border-t border-steel-300 font-mono text-[0.56rem] tracking-[0.14em] uppercase lg:-mr-7 lg:mt-auto lg:mb-4 lg:-ml-11 lg:grid xl:-mr-10 xl:-ml-14"
            style={order(5)}
          >
            {[
              ["Family", sheet.family],
              ["Industry", industry],
              ["Sheet", `${pad(index + 1)} / ${pad(count)}`],
            ].map(([term, value]) => (
              <div key={term} className="border-r border-steel-300 px-4 py-3 last:border-r-0 xl:px-5">
                <dt className="text-steel-500">{term}</dt>
                <dd className="mt-1.5 truncate text-ink-950">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </article>
  );
}
