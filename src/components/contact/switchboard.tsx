"use client";

import { ArrowUpRight, Check, Copy, MessageCircle, ScanLine } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";

import { cn } from "@/lib/cn";

export interface DirectLine {
  readonly label: string;
  readonly purpose: string;
  readonly display: string;
  readonly href: string;
  /** What the copy button copies. */
  readonly copy: string;
  /** A WhatsApp chat on this line, where it takes one. */
  readonly whatsapp?: string;
  /** What scanning the line's code opens on a phone. */
  readonly scan: { readonly opens: string; readonly caption: string };
}

const pad = (value: number) => String(value).padStart(2, "0");
const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const subscribeToClock = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(timer);
};
/** The time in Pakistan, to the minute; null while prerendering (the page can't know when it's read). */
const usePakistanTime = () =>
  useSyncExternalStore(
    subscribeToClock,
    () => clock.format(Date.now()),
    () => null,
  );

const iconButton =
  "group/icon relative flex size-10 items-center justify-center rounded-full border border-line bg-white text-steel-700 transition-[background-color,border-color,color] duration-300 hover:border-steel-300 hover:text-ink-950 lg:group-data-[active=true]/row:border-white/15 lg:group-data-[active=true]/row:bg-white/5 lg:group-data-[active=true]/row:text-white lg:group-data-[active=true]/row:hover:bg-white/10";

/**
 * The lines as a switchboard. On a wide screen the line in hand (pointed at, or focused) fills with
 * ink that runs into the panel beside it, where its QR code prints in under a scan line, ready to
 * scan from a phone. On a phone, each line is a number to tap, with its actions beside it.
 */
export function Switchboard({
  lines,
  qr,
}: {
  lines: readonly DirectLine[];
  /** Modules per side, and one path per line: its code without the finders (drawn once, here). */
  qr: { readonly size: number; readonly layers: readonly string[] };
}) {
  const [active, setActive] = useState(0);
  /** Counts the changes of line, so the scan line runs again on each (and not on arrival). */
  const [scans, setScans] = useState(0);
  const [copied, setCopied] = useState<number | null>(null);
  const time = usePakistanTime();

  useEffect(() => {
    if (copied === null) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const select = (index: number) => {
    if (index === active) return;
    setActive(index);
    setScans((count) => count + 1);
  };

  const copy = async (index: number) => {
    try {
      await navigator.clipboard.writeText(lines[index].copy);
      setCopied(index);
    } catch {
      // Refused (permissions, an older browser): the number is on screen to copy by hand.
    }
  };

  const line = lines[active];
  const view = `-2 -2 ${qr.size + 4} ${qr.size + 4}`;
  const finders = [
    [0, 0],
    [qr.size - 7, 0],
    [0, qr.size - 7],
  ] as const;

  return (
    <div
      className="reveal mt-12 overflow-clip rounded-[2rem] border border-line bg-white shadow-[0_30px_80px_-50px_rgb(5_10_18/0.35)] lg:mt-16 lg:grid lg:grid-cols-12"
      style={delay(120)}
    >
      <ul className="lg:col-span-8">
        {lines.map((item, index) => (
          <li
            key={item.label}
            data-active={index === active}
            onPointerEnter={() => select(index)}
            onFocus={() => select(index)}
            className="switch-row group/row relative isolate border-b border-line last:border-b-0"
          >
            {/*
              A phone reads name (with the actions), number, then what the line is for; from a
              tablet up each line is one row: name over purpose, number, actions. Placed by start
              and end lines only: a span shorthand at one breakpoint would reset the start line
              set at another.
            */}
            <div className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 px-5 py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:gap-x-4 sm:px-8 md:grid-cols-[2.5rem_minmax(0,1fr)_auto_5.5rem] md:gap-x-6 lg:grid-cols-[2rem_minmax(0,1fr)_auto_5.5rem] lg:gap-x-5 lg:px-9 lg:py-7 xl:gap-x-8 xl:px-11">
              <span className="col-start-1 row-start-1 font-mono text-[0.68rem] tracking-[0.14em] text-steel-500 transition-colors duration-500 md:row-end-3 lg:group-data-[active=true]/row:text-brand-300">
                {pad(index + 1)}
              </span>
              <h3 className="col-start-2 row-start-1 font-display text-[clamp(1.5rem,1.15rem+1vw,2.1rem)] leading-none font-semibold tracking-[-0.03em] text-ink-950 [font-stretch:110%] transition-colors duration-500 md:self-end lg:group-data-[active=true]/row:text-white">
                {item.label}
              </h3>
              <p className="col-start-2 col-end-4 row-start-3 mt-2 text-sm text-pretty text-steel-600 transition-colors duration-500 md:col-end-3 md:row-start-2 md:self-start lg:group-data-[active=true]/row:text-steel-400">
                {item.purpose}
              </p>
              <a
                href={item.href}
                // Full size from 360px; on the narrowest phones it scales down to stay in the row.
                className="group/number col-start-2 col-end-4 row-start-2 mt-3 inline-flex items-center gap-2 justify-self-start font-display text-[clamp(1.1rem,8vw-0.5rem,1.3rem)] font-semibold tracking-[-0.015em] whitespace-nowrap text-ink-950 [font-stretch:104%] tabular-nums transition-colors duration-500 sm:text-[clamp(1.3rem,1.1rem+0.65vw,1.65rem)] md:col-start-3 md:row-start-1 md:row-end-3 md:mt-0 lg:group-data-[active=true]/row:text-white"
              >
                {item.display}
                <ArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 text-steel-400 transition-[rotate,color] duration-300 group-hover/number:rotate-45 group-hover/number:text-brand-500"
                />
              </a>
              <div className="col-start-3 row-start-1 flex items-center justify-end gap-2 md:col-start-4 md:row-end-3">
                {item.whatsapp ? (
                  <a
                    href={item.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={iconButton}
                  >
                    <MessageCircle
                      aria-hidden
                      className="size-4 text-[#1f9d55] lg:group-data-[active=true]/row:text-[#4ade80]"
                    />
                    <Tip>WhatsApp</Tip>
                    <span className="sr-only">Message {item.label} on WhatsApp</span>
                  </a>
                ) : null}
                <button type="button" onClick={() => copy(index)} className={iconButton}>
                  {copied === index ? (
                    <Check aria-hidden className="size-4 text-brand-600" strokeWidth={2.6} />
                  ) : (
                    <Copy aria-hidden className="size-4" />
                  )}
                  <Tip shown={copied === index}>{copied === index ? "Copied" : "Copy"}</Tip>
                  <span className="sr-only">
                    Copy {item.label === "Email" ? "the email address" : `the ${item.label} number`}
                  </span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="relative hidden flex-col bg-ink-950 px-8 pt-8 pb-6 text-white lg:col-span-4 lg:flex xl:px-10 xl:pt-9">
        <p className="flex items-center gap-2.5 font-mono text-[0.62rem] tracking-[0.16em] text-steel-400 uppercase">
          <ScanLine aria-hidden className="size-3.5 text-brand-300" />
          Scan with your phone
        </p>

        <div className="flex flex-1 items-center justify-center py-6">
          <div
            role="img"
            aria-label={`QR code ${line.scan.caption}`}
            className="relative aspect-square w-full max-w-56 overflow-hidden rounded-2xl bg-white p-2.5 shadow-[0_0_0_6px_rgb(255_255_255/0.04),0_24px_60px_-24px_rgb(24_152_208/0.55)]"
          >
            <svg
              aria-hidden
              viewBox={view}
              shapeRendering="geometricPrecision"
              className="absolute inset-2.5 size-[calc(100%-1.25rem)]"
            >
              {finders.map(([x, y]) => (
                <g key={`${x}-${y}`}>
                  <rect
                    x={x + 0.5}
                    y={y + 0.5}
                    width={6}
                    height={6}
                    rx={1.6}
                    strokeWidth={1}
                    className="fill-none stroke-ink-950"
                  />
                  <rect
                    x={x + 2}
                    y={y + 2}
                    width={3}
                    height={3}
                    rx={0.8}
                    className="fill-brand-700"
                  />
                </g>
              ))}
            </svg>
            {qr.layers.map((layer, index) => (
              <svg
                key={layer}
                aria-hidden
                data-active={index === active}
                viewBox={view}
                shapeRendering="crispEdges"
                className="qr-layer absolute inset-2.5 size-[calc(100%-1.25rem)]"
              >
                <path d={layer} className="fill-ink-950" />
              </svg>
            ))}
            {scans > 0 ? (
              <span key={scans} aria-hidden className="qr-scan absolute inset-2.5" />
            ) : null}
          </div>
        </div>

        <p className="text-center text-sm text-pretty text-steel-300">
          Point your phone&rsquo;s camera here {line.scan.caption}.
        </p>
        <dl className="mt-6 grid grid-cols-3 border-t border-white/10 pt-4 font-mono text-[0.58rem] tracking-[0.14em] uppercase">
          {[
            ["Line", `${pad(active + 1)} ${line.label}`],
            ["Opens", line.scan.opens],
            ["Pakistan", `${time ?? "--:--"} PKT`],
          ].map(([label, value]) => (
            <div
              key={label}
              className="min-w-0 border-l border-white/10 pl-3 first:border-l-0 first:pl-0"
            >
              <dt className="text-steel-500">{label}</dt>
              <dd className="mt-1 truncate text-steel-100">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p aria-live="polite" className="sr-only">
        {copied === null ? "" : `Copied ${lines[copied].copy}`}
      </p>
    </div>
  );
}

/** A label over an icon button: on hover, or while `shown`. */
function Tip({ shown = false, children }: { shown?: boolean; children: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-ink-950 px-2 py-1 font-mono text-[0.58rem] tracking-[0.12em] whitespace-nowrap text-white uppercase opacity-0 transition-[opacity,translate] duration-300 group-hover/icon:opacity-100 lg:group-data-[active=true]/row:bg-white lg:group-data-[active=true]/row:text-ink-950",
        shown && "opacity-100",
      )}
    >
      {children}
    </span>
  );
}
