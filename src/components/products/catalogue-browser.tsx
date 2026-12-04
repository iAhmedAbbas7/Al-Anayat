"use client";

import { ArrowUpRight, Check, ChevronDown, Phone, SlidersHorizontal, X } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent } from "react";

import { Container } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

export interface CatalogueFamily {
  slug: string;
  name: string;
  shortName: string;
  summary: string;
}

export interface CatalogueApplication {
  slug: string;
  label: string;
}

export interface CatalogueProduct {
  slug: string;
  name: string;
  summary: string;
  href: string;
  image: StaticImageData;
  imageAlt: string;
  /** Renders that ship with their own background are framed instead of floated. */
  boxed: boolean;
  maxDisplayWidth: number;
  family: string;
  industries: readonly string[];
  /** Stable catalogue reference, e.g. "02.03" (family . position). */
  code: string;
  lead: { label: string; value: string };
  usedIn: string;
}

interface SpyState {
  /** Index (in `families`) of the family crossing the reading line. */
  index: number;
  /** 0–1: how far the reader is through that family. */
  progress: number;
}

interface Indicator {
  left: number;
  width: number;
}

interface MenuOption {
  slug: string;
  label: string;
  count: number;
}

const ALL = "all";
/** Page-specific ids: visited pages stay mounted, so ids must not depend on tree position. */
const MENU_ID = "catalogue-application-menu";

const CORNERS = [
  "top-3 left-3 border-t border-l",
  "top-3 right-3 border-t border-r",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");
const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;
const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The full catalogue, grouped by family. One sticky bar serves every screen size: family tabs whose
 * underline slides to the family being read and fills with progress through it, and an application
 * menu. Filtering re-runs the reveal so results arrive, not just appear.
 */
export function CatalogueBrowser({
  families,
  products,
  applications,
  help,
}: {
  families: readonly CatalogueFamily[];
  products: readonly CatalogueProduct[];
  applications: readonly CatalogueApplication[];
  help: { label: string; href: string };
}) {
  const [application, setApplication] = useState(ALL);
  const [spy, setSpy] = useState<SpyState>({ index: 0, progress: 0 });
  const [indicator, setIndicator] = useState<Indicator | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLUListElement>(null);

  const visible =
    application === ALL ? products : products.filter((product) => product.industries.includes(application));
  const groups = families.map((family, index) => ({
    family,
    index,
    items: visible.filter((product) => product.family === family.slug),
  }));
  const activeLabel = applications.find((option) => option.slug === application)?.label;
  const options: MenuOption[] = [
    { slug: ALL, label: "All applications", count: products.length },
    ...applications.map((option) => ({
      ...option,
      count: products.filter((product) => product.industries.includes(option.slug)).length,
    })),
  ];
  const status = activeLabel
    ? `Showing ${visible.length} of ${products.length} products for ${activeLabel}`
    : `Showing all ${products.length} products`;

  // Scroll spy: the family crossing 38% of the viewport is active, with progress through it.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const sections = root.querySelectorAll<HTMLElement>("[data-family-section]");
      if (!sections.length) return;
      const line = window.innerHeight * 0.38;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section;
      }
      const rect = current.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (line - rect.top) / rect.height));
      const index = Number(current.dataset.index);
      setSpy((previous) =>
        previous.index === index && Math.abs(previous.progress - progress) < 0.004 ? previous : { index, progress },
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [application]);

  // Slide the underline to the active tab; re-measure when labels resize (fonts, counts, viewport).
  useEffect(() => {
    const list = tabsRef.current;
    if (!list) return;
    const measure = () => {
      const label = list.querySelector<HTMLElement>(`[data-tab="${spy.index}"]`);
      if (!label) return;
      const next = { left: label.offsetLeft, width: label.offsetWidth };
      setIndicator((previous) =>
        previous && previous.left === next.left && previous.width === next.width ? previous : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [spy.index, application]);

  // On narrow screens the tabs scroll: keep the active one centred.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const label = tabsRef.current?.querySelector<HTMLElement>(`[data-tab="${spy.index}"]`);
    if (!scroller || !label || scroller.scrollWidth <= scroller.clientWidth) return;
    const left = label.offsetLeft - (scroller.clientWidth - label.offsetWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, left), behavior: motionOk() ? "smooth" : "auto" });
  }, [spy.index]);

  const choose = (next: string) => {
    setApplication(next);
    // If the reader is deep in the catalogue, bring the first results into view.
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({ behavior: motionOk() ? "smooth" : "auto", block: "start" });
    }
  };

  return (
    <div ref={rootRef} className="scroll-mt-16">
      <div className="sticky top-16 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl backdrop-saturate-150">
        <Container className="flex items-center gap-3 sm:gap-8">
          <nav aria-label="Catalogue families" className="-ml-3 min-w-0 flex-1 sm:-ml-3.5">
            <div
              ref={scrollerRef}
              className="overflow-x-auto mask-[linear-gradient(to_right,black_82%,transparent)] [scrollbar-width:none] sm:mask-none [&::-webkit-scrollbar]:hidden"
            >
              <div className="relative w-max">
                <ul ref={tabsRef} className="flex">
                  {groups.map(({ family, index, items }) => {
                    const active = items.length > 0 && spy.index === index;
                    const label = (
                      <span data-tab={index} className="flex items-center gap-2">
                        {family.shortName}
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-px font-mono text-[0.62rem] leading-4 tabular-nums transition-colors duration-300",
                            active ? "bg-ink-950 text-white" : "bg-steel-200/60 text-steel-600",
                            !items.length && "bg-steel-100 text-steel-400",
                          )}
                        >
                          {items.length}
                        </span>
                      </span>
                    );
                    return (
                      <li key={family.slug}>
                        {items.length ? (
                          <a
                            href={`#${family.slug}`}
                            aria-current={active ? "location" : undefined}
                            className={cn(
                              "flex h-14 items-center px-3 text-[0.86rem] font-medium whitespace-nowrap transition-colors duration-300 sm:h-16 sm:px-3.5 sm:text-[0.9rem]",
                              active ? "text-ink-950" : "text-steel-500 hover:text-ink-950",
                            )}
                          >
                            {label}
                          </a>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="flex h-14 items-center px-3 text-[0.86rem] font-medium whitespace-nowrap text-steel-300 sm:h-16 sm:px-3.5 sm:text-[0.9rem]"
                          >
                            {label}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute bottom-0 left-0 h-0.5 overflow-hidden rounded-full bg-brand-500/15 transition-[translate,width,opacity] duration-500 ease-out-expo",
                    indicator ? "opacity-100" : "opacity-0",
                  )}
                  style={indicator ? { width: indicator.width, translate: `${indicator.left}px 0` } : undefined}
                >
                  <span
                    className="block h-full rounded-full bg-brand-500 transition-[width] duration-200 ease-out"
                    style={{ width: `${spy.progress * 100}%` }}
                  />
                </span>
              </div>
            </div>
          </nav>

          <ApplicationMenu
            options={options}
            value={application}
            activeLabel={activeLabel}
            total={products.length}
            help={help}
            onChange={choose}
          />
        </Container>
      </div>

      <Container className="pt-10 sm:pt-12 lg:pt-16">
        <p aria-live="polite" className="sr-only">
          {status}
        </p>
        {activeLabel ? (
          <p className="mb-10 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-steel-600 lg:mb-12">
            <span>
              Showing <strong className="font-semibold text-ink-950">{visible.length}</strong> of {products.length}{" "}
              products for <strong className="font-semibold text-ink-950">{activeLabel}</strong>
            </span>
            <button
              type="button"
              onClick={() => choose(ALL)}
              className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-4 transition-colors hover:text-ink-950"
            >
              Show all products
            </button>
          </p>
        ) : null}

        <div className="flex flex-col gap-16 sm:gap-20 lg:gap-24">
          {groups.map(({ family, index, items }) =>
            items.length ? (
              // Keyed by the filter so a new selection re-runs the scroll reveal.
              <FamilySection
                key={`${family.slug}:${application}`}
                family={family}
                index={index}
                total={families.length}
                items={items}
              />
            ) : null,
          )}
        </div>
      </Container>
    </div>
  );
}

/**
 * Disclosure menu for the application filter. Each option shows how much of the range it covers, so
 * the menu doubles as a quick read of where the products are used.
 */
function ApplicationMenu({
  options,
  value,
  activeLabel,
  total,
  help,
  onChange,
}: {
  options: readonly MenuOption[];
  value: string;
  activeLabel: string | undefined;
  total: number;
  help: { label: string; href: string };
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);

  const optionButtons = () => Array.from(wrapRef.current?.querySelectorAll<HTMLButtonElement>("[data-option]") ?? []);

  // Close on a click outside; when opened from the keyboard, move focus to the selected option.
  useEffect(() => {
    if (!open) return;
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      const buttons = optionButtons();
      (buttons.find((button) => button.getAttribute("aria-pressed") === "true") ?? buttons[0])?.focus();
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const select = (slug: string) => {
    onChange(slug);
    close(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      close(true);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (!open) {
      focusOnOpen.current = true;
      setOpen(true);
      return;
    }
    const buttons = optionButtons();
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const last = buttons.length - 1;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? last
          : event.key === "ArrowDown"
            ? current < 0 || current === last
              ? 0
              : current + 1
            : current <= 0
              ? last
              : current - 1;
    buttons[next]?.focus();
  };

  // Tabbing away closes the menu (pointer clicks outside are handled above).
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (open && next instanceof Node && !event.currentTarget.contains(next)) setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative shrink-0" onKeyDown={onKeyDown} onBlur={onBlur}>
      <div
        className={cn(
          "flex items-center rounded-full ring-1 transition-colors duration-300",
          activeLabel ? "bg-ink-950 text-white ring-ink-950" : "bg-white text-ink-950 ring-line hover:ring-steel-300",
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={() => setOpen((previous) => !previous)}
          className="inline-flex h-10 items-center gap-2 rounded-full pr-3 pl-3.5 text-[0.84rem] font-medium sm:gap-2.5 sm:pr-3.5 sm:pl-4"
        >
          <SlidersHorizontal aria-hidden className={cn("size-3.5", activeLabel ? "text-brand-300" : "text-steel-600")} />
          {activeLabel ? (
            <span className="max-w-32 truncate sm:max-w-none">{activeLabel}</span>
          ) : (
            <>
              <span className="sm:hidden">Filter</span>
              <span className="hidden sm:inline">
                <span className="text-steel-500">Application:</span> All
              </span>
            </>
          )}
          <span className="sr-only">, change application filter</span>
          <ChevronDown
            aria-hidden
            className={cn(
              "size-3.5 transition-transform duration-300",
              open && "rotate-180",
              activeLabel ? "text-steel-400" : "text-steel-500",
            )}
          />
        </button>
        {activeLabel ? (
          <button
            type="button"
            aria-label={`Clear the ${activeLabel} filter`}
            onClick={() => select(ALL)}
            className="mr-1 flex size-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X aria-hidden className="size-3.5" />
          </button>
        ) : null}
      </div>

      <div
        id={MENU_ID}
        inert={!open}
        className={cn(
          "absolute top-full right-0 mt-3 w-[min(21rem,calc(100vw-2.5rem))] origin-top-right rounded-[1.35rem] bg-white p-2 shadow-[0_32px_64px_-28px_rgb(8_17_28/0.4)] ring-1 ring-line duration-300 ease-out-expo",
          // Visible at once when opening (so focus can move in); hidden only after the fade when closing.
          open
            ? "visible translate-y-0 scale-100 opacity-100 transition-[opacity,scale,translate]"
            : "invisible -translate-y-1 scale-[0.97] opacity-0 transition-[opacity,scale,translate,visibility]",
        )}
      >
        <p className="px-3 pt-2.5 pb-2 font-mono text-[0.62rem] tracking-[0.16em] text-steel-500 uppercase">
          Filter by application
        </p>
        <ul aria-label="Applications">
          {options.map((option) => {
            const checked = option.slug === value;
            return (
              <li key={option.slug}>
                <button
                  type="button"
                  data-option
                  aria-pressed={checked}
                  onClick={() => select(option.slug)}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors duration-200 outline-none focus-visible:bg-canvas",
                    checked ? "bg-brand-50" : "hover:bg-canvas",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                      checked ? "bg-brand-600 text-white" : "ring-1 ring-steel-300 group-hover:ring-steel-400",
                    )}
                  >
                    {checked ? <Check className="size-3" strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={cn("text-[0.9rem] font-medium", checked ? "text-brand-800" : "text-ink-950")}>
                        {option.label}
                      </span>
                      <span className="font-mono text-[0.66rem] text-steel-500 tabular-nums">
                        {option.count}
                        <span className="sr-only"> products</span>
                      </span>
                    </span>
                    <span aria-hidden className="mt-1.5 block h-1 overflow-hidden rounded-full bg-steel-100">
                      <span
                        className={cn(
                          "block h-full rounded-full transition-colors duration-200",
                          checked ? "bg-brand-500" : "bg-steel-300 group-hover:bg-brand-300",
                        )}
                        style={{ width: `${(option.count / total) * 100}%` }}
                      />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-1.5 flex items-center justify-between gap-3 border-t border-line px-3 pt-3.5 pb-2">
          <p className="text-[0.8rem] text-steel-600">Not sure which fits?</p>
          <a
            href={help.href}
            className="inline-flex items-center gap-2 text-[0.82rem] font-semibold whitespace-nowrap text-brand-700 transition-colors hover:text-ink-950"
          >
            <Phone aria-hidden className="size-3.5" />
            {help.label}
          </a>
        </div>
      </div>
    </div>
  );
}

function FamilySection({
  family,
  index,
  total,
  items,
}: {
  family: CatalogueFamily;
  index: number;
  total: number;
  items: readonly CatalogueProduct[];
}) {
  const titleId = `${family.slug}-title`;
  return (
    <section
      id={family.slug}
      data-family-section
      data-index={index}
      aria-labelledby={titleId}
      className="scroll-mt-36"
    >
      <header className="reveal flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between md:gap-12">
        <div>
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-brand-700 uppercase">
            {pad(index + 1)} / {pad(total)} · {items.length} {items.length === 1 ? "product" : "products"}
          </p>
          <h2
            id={titleId}
            className="mt-3 font-display text-[clamp(1.75rem,1.25rem+1.5vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-ink-950 font-stretch-110%"
          >
            {family.name}
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-pretty text-steel-600 md:text-right">{family.summary}</p>
      </header>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {items.map((product, position) => (
          <li key={product.slug} className="reveal" style={delay((position % 3) * 90)}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProductCard({ product }: { product: CatalogueProduct }) {
  return (
    <Link
      href={product.href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[translate,border-color,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:border-brand-300/80 hover:shadow-[0_28px_50px_-30px_rgb(13_101_145/0.5)] sm:rounded-[1.35rem]"
    >
      <div className="bg-stage-cool relative flex aspect-square items-center justify-center overflow-hidden p-[12%] sm:aspect-[4/3] sm:py-[8.5%]">
        {CORNERS.map((corner) => (
          <span key={corner} aria-hidden className={cn("absolute hidden size-3 border-steel-400/45 sm:block", corner)} />
        ))}
        <span className="absolute top-3 left-3.5 font-mono text-[0.58rem] tracking-[0.14em] text-steel-500 sm:top-4 sm:left-5 sm:text-[0.62rem]">
          {product.code}
        </span>
        <span
          aria-hidden
          className="absolute bottom-[13%] left-1/2 h-4 w-[46%] -translate-x-1/2 rounded-[100%] bg-ink-900/20 blur-lg"
        />
        <Image
          src={product.image}
          alt={product.imageAlt}
          sizes="(min-width: 1376px) 26rem, (min-width: 1024px) 30vw, 46vw"
          style={{ maxWidth: product.maxDisplayWidth }}
          className={cn(
            "relative transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]",
            product.boxed
              ? "h-auto w-full rounded-lg shadow-[0_18px_30px_-12px_rgb(8_17_28/0.45)]"
              : "size-full object-contain drop-shadow-[0_18px_18px_rgb(8_17_28/0.22)]",
          )}
        />
      </div>

      <div className="flex flex-1 flex-col border-t border-line p-3.5 sm:p-5 lg:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[0.88rem] leading-snug font-semibold text-ink-950 sm:font-display sm:text-[1.08rem] sm:tracking-[-0.01em] sm:font-stretch-106%">
            {product.name}
          </h3>
          <ArrowUpRight
            aria-hidden
            className="mt-0.5 hidden size-5 shrink-0 text-steel-400 transition-[color,rotate] duration-300 group-hover:rotate-45 group-hover:text-brand-600 sm:block"
          />
        </div>
        <p className="mt-2 hidden text-sm leading-relaxed text-steel-600 sm:line-clamp-2">{product.summary}</p>
        <dl className="mt-auto hidden gap-2 pt-4 sm:grid">
          {[product.lead, { label: "Used in", value: product.usedIn }].map((spec) => (
            <div key={spec.label} className="flex items-baseline justify-between gap-4 border-t border-line pt-2.5">
              <dt className="shrink-0 font-mono text-[0.6rem] tracking-[0.14em] text-steel-500 uppercase">{spec.label}</dt>
              <dd className="text-right text-xs text-pretty text-steel-800">{spec.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-1.5 truncate font-mono text-[0.58rem] tracking-[0.1em] text-steel-500 uppercase sm:hidden">
          {product.usedIn}
        </p>
      </div>
    </Link>
  );
}
