import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { Container, Eyebrow } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

import { StatusDrawing, type DrawingState } from "./status-drawing";

export interface StatusLink {
  readonly label: string;
  readonly description: string;
  readonly href: string;
}

/** What the drawing's title block reads. */
export interface DrawingSheet {
  readonly number: string;
  readonly title: string;
  readonly status: string;
}

/** Staggered CSS entrance, as in the heroes (no JavaScript, so it never waits on hydration). */
const enter = (ms: number) => ({ ["--hero-delay" as string]: `${ms}ms` }) as CSSProperties;
const pad = (value: number) => String(value).padStart(2, "0");

const CORNERS = [
  "-top-px -left-px rounded-tl-[1.75rem] border-t border-l",
  "-top-px -right-px rounded-tr-[1.75rem] border-t border-r",
  "-bottom-px -left-px rounded-bl-[1.75rem] border-b border-l",
  "-bottom-px -right-px rounded-br-[1.75rem] border-b border-r",
] as const;

/**
 * The screen shown when a page can't be: not found, failed, or not built yet. The site's dark
 * first screen, with the message and the way on to the left and, to the right, an engineering
 * drawing of a duct run in the same state (see StatusDrawing), its title block filled in.
 * Shared by server (not-found) and client (error) boundaries, so it holds no state. `id` must be
 * unique across pages (visited pages stay mounted).
 */
export function StatusScreen({
  id,
  eyebrow,
  title,
  highlight,
  lead,
  actions,
  links,
  linksLabel = "Where to next",
  drawing,
  sheet,
}: {
  id: string;
  eyebrow: string;
  /** The H1 reads `title` then `highlight` (set in the brand gradient). */
  title: string;
  highlight: string;
  lead: ReactNode;
  actions: ReactNode;
  links?: readonly StatusLink[];
  linksLabel?: string;
  drawing: DrawingState;
  sheet: DrawingSheet;
}) {
  const titleId = `${id}-title`;
  const hasLinks = Boolean(links?.length);

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate flex min-h-svh items-center overflow-hidden bg-ink-950 pt-28 pb-16 text-white sm:pt-32 lg:pb-20"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050a12_0%,#071523_55%,#050a12_100%)]" />
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_70%_55%_at_70%_45%,black_10%,transparent_75%)]" />
        <div className="absolute top-1/2 right-[-10%] size-200 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_62%)]" />
      </div>

      <Container className="grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-12">
        {/* With links, the message and the links keep together beside the drawing, centred on it. */}
        <div className={cn("lg:col-span-6", hasLinks ? "lg:self-end" : "lg:self-center")}>
          <div style={enter(0)} className="hero-in">
            <Eyebrow tone="dark">{eyebrow}</Eyebrow>
          </div>
          <h1 id={titleId} style={enter(80)} className="hero-in mt-6 type-hero text-balance">
            {title}{" "}
            <span className="bg-linear-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
              {highlight}
            </span>
          </h1>
          <p
            style={enter(160)}
            className="hero-in mt-6 max-w-xl type-lead text-pretty text-steel-300"
          >
            {lead}
          </p>
          <div
            style={enter(240)}
            className="hero-in mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
          >
            {actions}
          </div>
        </div>

        <figure
          style={enter(320)}
          className={cn(
            "hero-in relative rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-2.5 sm:p-3 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:self-center",
            hasLinks && "lg:row-span-2",
          )}
        >
          {CORNERS.map((corner) => (
            <span
              key={corner}
              aria-hidden
              className={cn("absolute size-7 border-brand-400/60", corner)}
            />
          ))}
          <div className="relative overflow-hidden rounded-[1.25rem] border border-white/[0.07] px-4 pt-8 pb-5 sm:px-8 sm:pt-12 sm:pb-8">
            <div
              aria-hidden
              className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_75%_70%_at_50%_45%,black,transparent)]"
            />
            <StatusDrawing state={drawing} className="relative block h-auto w-full" />
          </div>
          <figcaption>
            <dl className="mt-2.5 grid grid-cols-2 overflow-hidden rounded-[1.25rem] border border-white/[0.07] font-mono text-[0.58rem] tracking-[0.14em] uppercase sm:mt-3 sm:grid-cols-4">
              {[
                ["Drawing", sheet.number],
                ["Title", sheet.title],
                ["Status", sheet.status],
                ["Scale", "Not to scale"],
              ].map(([term, value], index) => (
                <div
                  key={term}
                  className={cn(
                    "min-w-0 border-white/[0.07] px-4 py-3",
                    index % 2 === 0 && "border-r",
                    index < 2 && "border-b sm:border-b-0",
                    index === 1 && "sm:border-r",
                  )}
                >
                  <dt className="text-steel-500">{term}</dt>
                  <dd className="mt-1.5 truncate text-steel-100">{value}</dd>
                </div>
              ))}
            </dl>
          </figcaption>
        </figure>

        {links && hasLinks ? (
          <nav
            aria-label={linksLabel}
            style={enter(320)}
            className="hero-in lg:col-span-6 lg:row-start-2 lg:self-start"
          >
            <p className="type-eyebrow text-steel-500">{linksLabel}</p>
            <ul className="mt-4 border-t border-white/10">
              {links.map((link, index) => (
                <li key={link.href} className="border-b border-white/10">
                  <StatusLinkRow link={link} index={index} />
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </Container>
    </section>
  );
}

function StatusLinkRow({ link, index }: { link: StatusLink; index: number }) {
  const content = (
    <>
      <span className="w-5 shrink-0 font-mono text-[0.62rem] tracking-[0.14em] text-brand-300">
        {pad(index + 1)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-white">{link.label}</span>
        <span className="mt-0.5 block truncate text-sm text-steel-400 transition-colors duration-300 group-hover:text-steel-300">
          {link.description}
        </span>
      </span>
      <ArrowUpRight
        aria-hidden
        className="size-4.5 shrink-0 text-steel-500 transition-[rotate,color] duration-300 group-hover:rotate-45 group-hover:text-white"
      />
    </>
  );
  const className = "group flex items-center gap-4 py-4";

  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className}>
        {content}
      </Link>
    );
  }
  const external = link.href.startsWith("http");
  return (
    <a
      href={link.href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}
