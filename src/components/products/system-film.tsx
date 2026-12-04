"use client";

import { ArrowUpRight, ChevronsDown, Gauge, Package, RotateCcw, type LucideIcon } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { AirflowLines } from "@/components/ui/airflow-lines";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

export interface FilmProduct {
  slug: string;
  name: string;
  href: string;
  image: StaticImageData;
  boxed: boolean;
}

export interface FilmStage {
  title: string;
  body: string;
  /** The stage's lead product comes first: it takes the centre of the scene. */
  products: readonly FilmProduct[];
}

export interface FilmAct {
  id: string;
  eyebrow: string;
  title: string;
  /** Scrubber label on phones. */
  shortTitle: string;
  summary: string;
  note: { text: string; icon: "loop" | "bale" | "control" };
  /** For a loop: the stage the air returns to after the last one. */
  returnTo?: number;
  stages: readonly FilmStage[];
}

type Beat = { kind: "opening" } | { kind: "act"; act: number } | { kind: "stage"; act: number; stage: number };

interface Timeline {
  beats: readonly Beat[];
  starts: readonly number[];
  ends: readonly number[];
  /** Scrubber fill (0–1) at the start and end of each beat. */
  fills: readonly (readonly [number, number])[];
  /** Scrubber slot of every stage, per act; one empty slot separates the systems. */
  slots: readonly (readonly number[])[];
  lastSlot: number;
  /** Beat during which the loop's return path draws itself, or -1. */
  loopBeat: number;
  /** Total scroll length, in film units. */
  weight: number;
}

/** Relative scroll length of each kind of beat. */
const WEIGHTS: Record<Beat["kind"], number> = { opening: 0.75, act: 0.75, stage: 1 };
/** The opening starts once the section's top passes this fraction of the viewport. */
const PRE_ROLL = 0.35;

const NOTE_ICONS: Record<FilmAct["note"]["icon"], LucideIcon> = {
  loop: RotateCcw,
  bale: Package,
  control: Gauge,
};

/** Where supporting products sit around the lead (percent of the scene), and how they drift outward. */
const SATELLITES = [
  { x: 84, y: 72, dx: "1rem", dy: "0.55rem" },
  { x: 16, y: 27, dx: "-1rem", dy: "-0.55rem" },
  { x: 83, y: 21, dx: "0.85rem", dy: "-0.7rem" },
  { x: 17, y: 78, dx: "-0.85rem", dy: "0.7rem" },
] as const;

const pad = (value: number) => String(value).padStart(2, "0");
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const order = (index: number) => ({ ["--i" as string]: index }) as CSSProperties;
const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const beatKey = (beat: Beat) =>
  beat.kind === "stage" ? `stage-${beat.act}-${beat.stage}` : beat.kind === "act" ? `act-${beat.act}` : beat.kind;

function buildTimeline(acts: readonly FilmAct[]): Timeline {
  const beats: Beat[] = [{ kind: "opening" }];
  const slots: number[][] = [];
  let slot = 0;
  acts.forEach((act, actIndex) => {
    beats.push({ kind: "act", act: actIndex });
    slots.push(act.stages.map((_, stage) => slot + stage));
    act.stages.forEach((_, stage) => beats.push({ kind: "stage", act: actIndex, stage }));
    slot += act.stages.length + 1;
  });

  const lastSlot = Math.max(1, slot - 2);
  const at = (value: number) => value / lastSlot;
  const weights = beats.map((beat) => WEIGHTS[beat.kind]);
  const weight = weights.reduce((sum, value) => sum + value, 0);
  const starts: number[] = [];
  const ends: number[] = [];
  let cursor = 0;
  for (const value of weights) {
    starts.push(cursor / weight);
    cursor += value;
    ends.push(cursor / weight);
  }

  // The fill travels to the next station during a stage, holds at the end of a system, and
  // crosses to the next system during its title card.
  const fills = beats.map((beat): readonly [number, number] => {
    if (beat.kind === "opening") return [0, 0];
    if (beat.kind === "act") {
      const first = at(slots[beat.act][0]);
      const previous = beat.act === 0 ? first : at(slots[beat.act - 1][slots[beat.act - 1].length - 1]);
      return [previous, first];
    }
    const here = at(slots[beat.act][beat.stage]);
    const next = slots[beat.act][beat.stage + 1];
    return [here, next === undefined ? here : at(next)];
  });

  const loopBeat = beats.findIndex(
    (beat) =>
      beat.kind === "stage" &&
      acts[beat.act].returnTo !== undefined &&
      beat.stage === acts[beat.act].stages.length - 1,
  );

  return { beats, starts, ends, fills, slots, lastSlot, loopBeat, weight };
}

/**
 * "How it fits together" as a film. The stage pins for the length of the section and plays every
 * system in turn as the visitor scrolls: an opening title, then a title card per system followed by
 * its stages (the lead product at the centre, the rest of its products around it).
 * Beats swap at scroll thresholds with timed transitions, so the frame is always crisp when
 * scrolling stops; progress, parallax and the airflow are scrubbed continuously.
 */
export function SystemFilm({ acts }: { acts: readonly FilmAct[] }) {
  const timeline = useMemo(() => buildTimeline(acts), [acts]);
  // The server renders the opening, so the stage is never blank if someone scrolls in before hydration.
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const beatElements = Array.from(stage.querySelectorAll<HTMLElement>("[data-beat]"));
    const scrubber = stage.querySelector<HTMLElement>("[data-scrubber]");
    // Scrubbed variables go on the element that reads them: set higher up, they would restyle every scene.
    const air = stage.querySelector<HTMLElement>(".film-air");
    const root = document.documentElement;
    let frame = 0;
    let current = -2;
    let pinned = false;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const height = stage.offsetHeight;
      const span = section.offsetHeight - height;
      const progress = span > 0 ? clamp01(-rect.top / span) : 0;

      let index = timeline.ends.findIndex((end) => progress < end);
      if (index < 0) index = timeline.beats.length - 1;
      if (rect.top > window.innerHeight * PRE_ROLL) index = -1;
      const local =
        index < 0 ? 0 : clamp01((progress - timeline.starts[index]) / (timeline.ends[index] - timeline.starts[index]));

      // Only the playing beat scrubs, so a beat on its way out keeps its last frame.
      if (index >= 0) beatElements[index]?.style.setProperty("--beat-p", local.toFixed(4));
      air?.style.setProperty("--film-p", progress.toFixed(4));
      if (scrubber) {
        const [from, to] = index < 0 ? [0, 0] : timeline.fills[index];
        scrubber.style.setProperty("--fill", (from + (to - from) * local).toFixed(4));
        const loop =
          timeline.loopBeat < 0 || index < timeline.loopBeat ? 0 : index > timeline.loopBeat ? 1 : local;
        scrubber.style.setProperty("--loop", loop.toFixed(4));
      }

      if (index !== current) {
        current = index;
        setActive(index);
      }

      // While the stage is pinned, other fixed chrome (the phone action bar) steps aside.
      const nextPinned = rect.top <= 0.5 && rect.bottom >= height - 0.5;
      if (nextPinned !== pinned) {
        pinned = nextPinned;
        if (pinned) root.dataset.film = "";
        else delete root.dataset.film;
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete root.dataset.film;
    };
  }, [timeline]);

  /** Scrolls the page to the start of a beat. */
  const jumpTo = (index: number, smooth: boolean) => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = section.offsetHeight - stage.offsetHeight;
    window.scrollTo({
      top: Math.round(top + timeline.starts[index] * span + 2),
      behavior: smooth && motionOk() ? "smooth" : "instant",
    });
  };

  /**
   * Scrolls past the film to whatever follows it. Focus stays on the Skip button, the film's last
   * focusable element, so the next Tab continues into the next section.
   */
  const skip = () => {
    const section = sectionRef.current;
    if (!section) return;
    window.scrollTo({
      top: Math.round(section.getBoundingClientRect().bottom + window.scrollY),
      behavior: motionOk() ? "smooth" : "instant",
    });
  };

  const beat = timeline.beats[active];
  const kind = beat?.kind ?? "pre";
  const actIndex = beat && "act" in beat ? beat.act : undefined;

  return (
    <section
      ref={sectionRef}
      id="how-it-fits"
      aria-labelledby="system-title"
      className="relative bg-ink-950 text-white [--film-unit:58svh] lg:[--film-unit:42svh]"
      style={{ height: `calc(100svh + ${timeline.weight} * var(--film-unit))` }}
    >
      <div
        ref={stageRef}
        data-kind={kind}
        data-act={actIndex ?? "none"}
        className="film sticky top-0 h-svh overflow-hidden [--scrub-pb:max(1rem,env(safe-area-inset-bottom))] lg:[--scrub-pb:1.75rem]"
      >
        <Backdrop />

        <div className="absolute inset-0 pt-20 lg:pt-24">
          <div className="relative h-full">
            {timeline.beats.map((item, index) => (
              <div
                key={beatKey(item)}
                data-beat
                data-state={index === active ? "active" : index < active ? "after" : "before"}
                // Keyboard users tabbing into a later scene bring the film to it.
                onFocus={() => {
                  if (index !== active) jumpTo(index, false);
                }}
                // Scenes stop above the scrubber.
                className="film-beat absolute inset-0 pb-[calc(3rem+var(--scrub-pb))]"
              >
                {item.kind === "opening" ? <OpeningScene /> : null}
                {item.kind === "act" ? (
                  <ActScene act={acts[item.act]} index={item.act} count={acts.length} />
                ) : null}
                {item.kind === "stage" ? (
                  <StageScene act={acts[item.act]} stage={acts[item.act].stages[item.stage]} index={item.stage} />
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <Scrubber
          acts={acts}
          timeline={timeline}
          active={active}
          onJump={(index) => jumpTo(index, true)}
          onSkip={skip}
        />
      </div>
    </section>
  );
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="bg-grid-dark absolute inset-0 mask-[radial-gradient(ellipse_75%_65%_at_50%_45%,black,transparent)]" />
      <div className="film-glow film-glow-a absolute top-1/2 left-1/2 size-[62rem] rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.2),transparent_62%)]" />
      <div className="film-glow film-glow-b absolute top-1/2 left-1/2 size-[42rem] rounded-full bg-[radial-gradient(circle,rgb(122_200_236/0.09),transparent_66%)]" />
      <div className="film-air absolute inset-y-0 left-0 w-[118%] opacity-45">
        <AirflowLines />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-ink-950 via-ink-950/70 to-transparent" />
    </div>
  );
}

function OpeningScene() {
  return (
    <div className="flex h-full items-center">
      <Container className="text-center">
        <div className="film-in flex justify-center" style={order(0)}>
          <Eyebrow tone="dark">How it fits together</Eyebrow>
        </div>
        <h2
          id="system-title"
          className="film-in mx-auto mt-6 max-w-5xl font-display text-[clamp(2.3rem,min(6.2vw,11svh),6rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance font-stretch-114%"
          style={order(1)}
        >
          Every product has a place in the{" "}
          <span className="bg-linear-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
            airflow.
          </span>
        </h2>
        <p className="film-in type-lead mx-auto mt-6 max-w-2xl text-pretty text-steel-300" style={order(2)}>
          The range is engineered as one system: a climate loop that conditions the air on the mill floor, a waste
          line that carries lint and fibre away, and a control layer that keeps both on target.
        </p>
        <p
          className="film-in mt-10 inline-flex items-center gap-3 font-mono text-[0.62rem] tracking-[0.16em] text-steel-400 uppercase"
          style={order(3)}
        >
          <span aria-hidden className="film-cue relative h-8 w-5 rounded-full border border-white/25" />
          Scroll to follow the air
        </p>
      </Container>
    </div>
  );
}

function ActScene({ act, index, count }: { act: FilmAct; index: number; count: number }) {
  const Icon = NOTE_ICONS[act.note.icon];
  const products = act.stages.reduce((sum, stage) => sum + stage.products.length, 0);
  return (
    <div className="flex h-full items-center">
      <Container className="text-center">
        <p
          className="film-in font-mono text-[0.62rem] tracking-[0.18em] text-brand-300 uppercase sm:text-[0.7rem]"
          style={order(0)}
        >
          System {pad(index + 1)} / {pad(count)} · {act.eyebrow}
        </p>
        <h3
          className="film-in mt-5 font-display text-[clamp(2.6rem,min(8vw,13svh),7rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance font-stretch-116%"
          style={order(1)}
        >
          {act.title}
        </h3>
        <p className="film-in type-lead mx-auto mt-5 max-w-xl text-pretty text-steel-300" style={order(2)}>
          {act.summary}
        </p>
        <div className="film-in mt-8 flex flex-wrap items-center justify-center gap-2.5" style={order(3)}>
          <span className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[0.6rem] tracking-[0.14em] text-steel-300 uppercase">
            {act.stages.length} stages · {products} products
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3.5 py-1.5 font-mono text-[0.6rem] tracking-[0.14em] text-brand-200 uppercase">
            <Icon aria-hidden className="size-3" />
            {act.note.text}
          </span>
        </div>
      </Container>
    </div>
  );
}

function StageScene({ act, stage, index }: { act: FilmAct; stage: FilmStage; index: number }) {
  const [hot, setHot] = useState<string | null>(null);
  const loops = act.returnTo !== undefined && index === act.stages.length - 1;
  return (
    <Container className="grid h-full grid-rows-[minmax(0,27rem)_auto] content-center gap-5 pb-6 sm:grid-rows-[minmax(0,34rem)_auto] sm:gap-7 sm:pb-9 lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-12 lg:pb-0">
      {/* Below lg the scene takes the height the text leaves (up to a cap) and the pair centres as one. */}
      <div className="flex min-h-0 items-center justify-center @container-size lg:order-2 lg:col-span-7 lg:h-full">
        <Constellation products={stage.products} hot={hot} />
      </div>

      <div className="min-h-0 lg:order-1 lg:col-span-5">
        <p
          className="film-in flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.58rem] tracking-[0.16em] uppercase sm:text-[0.62rem]"
          style={order(0)}
        >
          <span className="text-brand-300">{act.title}</span>
          <span aria-hidden className="h-px w-5 bg-white/20" />
          <span className="text-steel-400">
            Stage {pad(index + 1)} of {pad(act.stages.length)}
          </span>
        </p>
        <h4
          className="film-in mt-2.5 font-display text-[clamp(1.55rem,min(3.3vw,6.4svh),3.5rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance font-stretch-110% lg:mt-4"
          style={order(1)}
        >
          {stage.title}
        </h4>
        <p
          className="film-in mt-2.5 max-w-md text-[0.9rem] leading-relaxed text-pretty text-steel-300 sm:text-base lg:mt-4 lg:text-[1.1rem]"
          style={order(2)}
        >
          {stage.body}
        </p>
        {loops ? (
          <p
            className="film-in mt-4 inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.14em] text-brand-200 uppercase lg:mt-5"
            style={order(3)}
          >
            <RotateCcw aria-hidden className="size-3" />
            {act.note.text}
          </p>
        ) : null}
        <div className="film-in mt-4 lg:mt-7" style={order(loops ? 4 : 3)}>
          <p className="hidden font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase lg:block [@media(max-height:760px)]:hidden">
            In this stage
          </p>
          <ul
            aria-label={`${stage.title}: products`}
            className="grid grid-cols-2 gap-x-4 gap-y-1.5 lg:mt-3 lg:grid-cols-1 lg:gap-y-0 lg:border-t lg:border-white/10 [@media(max-height:760px)]:lg:mt-0"
          >
            {stage.products.map((product, position) => (
              <li key={product.slug} className="min-w-0 lg:border-b lg:border-white/10">
                <Link
                  href={product.href}
                  prefetch
                  onMouseEnter={() => setHot(product.slug)}
                  onMouseLeave={() => setHot(null)}
                  onFocus={() => setHot(product.slug)}
                  onBlur={() => setHot(null)}
                  className="group flex items-baseline gap-2 text-[0.8rem] leading-snug text-steel-200 transition-colors duration-300 hover:text-white lg:items-center lg:gap-3 lg:py-2.5 lg:text-[0.95rem] [@media(max-height:760px)]:lg:py-1.5"
                >
                  <span className="font-mono text-[0.56rem] text-brand-300/80 tabular-nums lg:text-[0.62rem]">
                    {pad(position + 1)}
                  </span>
                  <span className="min-w-0 flex-1">{product.name}</span>
                  <ArrowUpRight
                    aria-hidden
                    className="hidden size-4 shrink-0 text-steel-500 transition-[color,rotate] duration-300 group-hover:rotate-45 group-hover:text-brand-300 lg:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  );
}

/** The lead product at the centre, the stage's other products around it, joined by spokes. */
function Constellation({ products, hot }: { products: readonly FilmProduct[]; hot: string | null }) {
  const [lead, ...others] = products;
  return (
    <div className="relative size-[min(100cqw,100cqh)]">
      <svg aria-hidden viewBox="0 0 100 100" className="film-fade absolute inset-0 size-full" style={order(2)}>
        {others.map((product, position) => (
          <line
            key={product.slug}
            x1="50"
            y1="50"
            x2={SATELLITES[position].x}
            y2={SATELLITES[position].y}
            className={cn("film-spoke", hot === product.slug && "is-hot")}
          />
        ))}
      </svg>

      <div className="absolute top-1/2 left-1/2 size-[54%] -translate-1/2">
        <div className="film-render size-full" style={order(0)}>
          <Porthole
            product={lead}
            hot={hot === lead.slug}
            badge="01"
            badgeAt="top"
            ring
            drift
            sizes="(min-width: 1024px) 17rem, 40vw"
            className="size-full"
          />
        </div>
      </div>

      {others.map((product, position) => {
        const slot = SATELLITES[position];
        return (
          <div
            key={product.slug}
            className="absolute size-[21%] -translate-1/2"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
          >
            <div
              className="film-drift-out size-full"
              style={{ ["--dx" as string]: slot.dx, ["--dy" as string]: slot.dy } as CSSProperties}
            >
              <div className="film-render size-full" style={order(position + 1)}>
                <div className="film-float size-full" style={{ animationDelay: `${position * -1.9}s` }}>
                  <Porthole
                    product={product}
                    hot={hot === product.slug}
                    badge={pad(position + 2)}
                    sizes="6rem"
                    className="size-full"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Porthole({
  product,
  sizes,
  className,
  hot = false,
  badge,
  badgeAt = "corner",
  ring = false,
  drift = false,
}: {
  product: FilmProduct;
  sizes: string;
  className?: string;
  hot?: boolean;
  badge?: string;
  /** The lead's badge sits on top of its ring: its corners are where the satellites orbit. */
  badgeAt?: "corner" | "top";
  ring?: boolean;
  drift?: boolean;
}) {
  return (
    <span
      data-hot={hot || undefined}
      className={cn(
        "relative flex items-center justify-center rounded-full border border-white/12 bg-ink-900 transition-[border-color,box-shadow,scale] duration-500 ease-out-expo data-hot:scale-[1.07] data-hot:border-brand-300/70 data-hot:shadow-[0_0_0_6px_rgb(63_176_226/0.12),0_0_40px_rgb(63_176_226/0.25)]",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_58%,rgb(63_176_226/0.24),transparent_68%)]"
      />
      {ring ? (
        <span aria-hidden className="film-ring absolute inset-[6%] rounded-full border border-dashed border-white/14" />
      ) : null}
      <span className={cn("relative flex size-full items-center justify-center", drift && "film-drift")}>
        <Image
          src={product.image}
          alt=""
          sizes={sizes}
          className={cn(
            "h-auto max-h-[62%] w-auto max-w-[68%] object-contain",
            product.boxed ? "rounded-md" : "drop-shadow-[0_14px_16px_rgb(0_0_0/0.55)]",
          )}
        />
      </span>
      {badge ? (
        <span
          aria-hidden
          className={cn(
            "absolute hidden size-6 items-center justify-center rounded-full border bg-ink-950 font-mono text-[0.55rem] transition-colors duration-300 lg:flex",
            badgeAt === "top" ? "top-0 left-1/2 -translate-1/2" : "top-[3%] left-[3%]",
            hot ? "border-brand-300/70 text-brand-200" : "border-white/15 text-steel-300",
          )}
        >
          {badge}
        </span>
      ) : null}
    </span>
  );
}

/** Progress through the whole film, like a video's chapter bar. Every stage is a jump target. */
function Scrubber({
  acts,
  timeline,
  active,
  onJump,
  onSkip,
}: {
  acts: readonly FilmAct[];
  timeline: Timeline;
  active: number;
  onJump: (index: number) => void;
  onSkip: () => void;
}) {
  const beat = timeline.beats[active];
  const currentAct = beat && "act" in beat ? beat.act : -1;
  const at = (slot: number) => `${(slot / timeline.lastSlot) * 100}%`;
  const x = (slot: number) => (slot / timeline.lastSlot) * 1000;
  // The climate loop's return path: from its last station back to the one it returns to.
  const loopAct = acts.findIndex((act) => act.returnTo !== undefined);
  const loop =
    loopAct >= 0
      ? {
          from: timeline.slots[loopAct][acts[loopAct].stages.length - 1],
          to: timeline.slots[loopAct][acts[loopAct].returnTo ?? 0],
        }
      : null;

  return (
    <nav
      aria-label="Tour of the systems"
      data-scrubber
      className="film-scrubber absolute inset-x-0 bottom-0 pb-(--scrub-pb)"
    >
      <Container className="flex items-end gap-5 sm:gap-10">
        <div className="relative h-12 min-w-0 flex-1">
          {acts.map((act, index) => (
            <span
              key={act.id}
              className={cn(
                "absolute top-0 -ml-1 font-mono text-[0.54rem] tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-500 sm:text-[0.6rem]",
                currentAct === index ? "text-brand-300" : "text-steel-500",
              )}
              style={{ left: at(timeline.slots[index][0]) }}
            >
              <span className="sm:hidden">{act.shortTitle}</span>
              <span className="hidden sm:inline">
                {pad(index + 1)} {act.title}
              </span>
            </span>
          ))}

          <div className="absolute inset-x-0 top-8 h-px bg-white/12">
            <div className="film-fill h-full bg-linear-to-r from-brand-600 via-brand-400 to-brand-300" />
          </div>

          {loop ? (
            <>
              <svg
                aria-hidden
                viewBox="0 0 1000 14"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-8 h-3.5 w-full overflow-visible text-brand-300"
              >
                <path
                  d={`M ${x(loop.from)} 0 C ${x(loop.from)} 13, ${x(loop.to)} 13, ${x(loop.to)} 0`}
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.2}
                  className="film-loop"
                />
              </svg>
              <span
                aria-hidden
                className="film-loop-head absolute top-[2.45rem] size-0 -translate-x-1/2 border-x-4 border-b-[5px] border-x-transparent border-b-brand-300"
                style={{ left: at(loop.to) }}
              />
            </>
          ) : null}

          {acts.map((act, actPosition) =>
            act.stages.map((stage, position) => {
              const target = timeline.beats.findIndex(
                (item) => item.kind === "stage" && item.act === actPosition && item.stage === position,
              );
              const state = target === active ? "active" : target < active ? "done" : "next";
              return (
                <button
                  key={`${act.id}-${stage.title}`}
                  type="button"
                  onClick={() => onJump(target)}
                  aria-label={`${act.title}, stage ${position + 1}: ${stage.title}`}
                  aria-current={state === "active" ? "step" : undefined}
                  className="group absolute top-8 flex size-6 -translate-1/2 items-center justify-center rounded-full"
                  style={{ left: at(timeline.slots[actPosition][position]) }}
                >
                  <span
                    className={cn(
                      "block size-3 rounded-full transition-[scale,background-color,box-shadow] duration-500 ease-out-expo",
                      state === "active" &&
                        "scale-100 bg-brand-300 shadow-[0_0_0_4px_rgb(63_176_226/0.22),0_0_18px_rgb(63_176_226/0.85)]",
                      state === "done" && "scale-[0.62] bg-brand-400",
                      state === "next" && "scale-[0.62] bg-ink-950 ring-[1.5px] ring-white/35 group-hover:ring-white/70",
                    )}
                  />
                  <span className="pointer-events-none absolute bottom-full mb-2 hidden rounded-md bg-ink-800 px-2 py-1 text-[0.68rem] whitespace-nowrap text-steel-100 opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block">
                    {stage.title}
                  </span>
                </button>
              );
            }),
          )}
        </div>

        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip the tour"
          className="mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[0.56rem] tracking-[0.14em] text-steel-300 uppercase transition-colors duration-300 hover:border-white/30 hover:text-white sm:text-[0.6rem]"
        >
          Skip<span className="hidden sm:inline"> the tour</span>
          <ChevronsDown aria-hidden className="size-3" />
        </button>
      </Container>
    </nav>
  );
}
