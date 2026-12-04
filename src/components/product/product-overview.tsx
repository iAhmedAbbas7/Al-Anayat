import { Phone } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";

import logoMark from "@/assets/images/brand/logo-mark.webp";
import { Container } from "@/components/ui/primitives";
import type { CatalogueEntry } from "@/content/catalogue";
import { getIndustry } from "@/content/industries";
import { site } from "@/content/site";
import type { Placement } from "@/content/systems";
import { cn } from "@/lib/cn";

interface Cell {
  label: string;
  value: string;
  /** Always takes a full row. */
  wide?: boolean;
}

/** Values longer than this take a full row of the title block. */
const LONG_VALUE = 26;

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;
const pad = (value: number) => String(value).padStart(2, "0");

/** Pairs cells two to a row; a long value, or a cell left without a partner, spans the full row. */
function toRows(cells: readonly Cell[]): (Cell & { full: boolean })[] {
  const laid: (Cell & { full: boolean })[] = [];
  let open: number | null = null;
  for (const cell of cells) {
    if (cell.wide || cell.value.length > LONG_VALUE) {
      if (open !== null) laid[open].full = true;
      open = null;
      laid.push({ ...cell, full: true });
    } else if (open === null) {
      open = laid.push({ ...cell, full: false }) - 1;
    } else {
      laid.push({ ...cell, full: false });
      open = null;
    }
  }
  if (open !== null) laid[open].full = true;
  return laid;
}

/**
 * The product in words: the client's description, its key features, and a datasheet drawn as an
 * engineering title block (published specifications only, plus where the product is used).
 */
export function ProductOverview({ entry, placement }: { entry: CatalogueEntry; placement: Placement | undefined }) {
  const { product, family, code } = entry;
  const titleId = `${product.slug}-overview-title`;
  const rows = toRows([
    { label: "Catalogue ref", value: code },
    { label: "Family", value: family.shortName },
    ...product.specs,
    {
      label: "Used in",
      value: product.industries.map((slug) => getIndustry(slug).shortName).join(" · "),
      wide: true,
    },
    ...(placement
      ? [
          { label: "System", value: placement.system.title },
          { label: "Stage", value: `${pad(placement.stageIndex + 1)} · ${placement.stage.title}` },
        ]
      : []),
  ]);

  return (
    <section aria-labelledby={titleId} className="relative isolate bg-white py-20 sm:py-24 lg:py-28">
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-grid-light absolute inset-x-0 top-0 h-96 mask-[linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -top-56 -right-40 size-176 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.07),transparent_65%)]" />
      </div>

      <Container className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <h2 id={titleId} className="reveal type-eyebrow inline-flex items-center gap-2.5 text-brand-700">
            <span aria-hidden className="size-1.5 rotate-45 bg-current" />
            Overview
          </h2>
          <p
            className="reveal mt-6 text-[clamp(1.2rem,1rem+0.7vw,1.6rem)] leading-[1.5] font-medium tracking-[-0.012em] text-pretty text-ink-950"
            style={delay(80)}
          >
            {product.description}
          </p>

          <div className="mt-12 lg:mt-14">
            <h3 className="reveal font-mono text-[0.64rem] tracking-[0.16em] text-steel-500 uppercase">Key features</h3>
            <ol className="mt-4 border-b border-line">
              {product.highlights.map((highlight, index) => (
                <li
                  key={highlight}
                  className="reveal relative flex items-baseline gap-5 py-4 sm:py-5"
                  style={delay(80 + index * 90)}
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
                  <span
                    aria-hidden
                    className="process-rule absolute inset-x-0 top-0 h-px bg-linear-to-r from-brand-500 via-brand-400/60 to-transparent"
                  />
                  <span className="font-mono text-[0.7rem] text-brand-700 tabular-nums">{pad(index + 1)}</span>
                  <span className="text-base font-medium text-pretty text-ink-950 sm:text-[1.05rem]">{highlight}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <div
            className="reveal overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-[0_40px_80px_-56px_rgb(8_17_28/0.45)]"
            style={delay(120)}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line bg-canvas/70 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h3 className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-700 uppercase">Datasheet</h3>
                <p className="mt-1 truncate font-display text-[1.1rem] font-semibold tracking-[-0.01em] text-ink-950 font-stretch-106%">
                  {product.name}
                </p>
              </div>
              <Image src={logoMark} alt="" sizes="48px" className="h-7 w-auto shrink-0" />
            </div>

            <dl className="grid grid-cols-2 gap-px bg-line">
              {rows.map((row) => (
                <div key={row.label} className={cn("bg-white px-5 py-4 sm:px-6", row.full && "col-span-2")}>
                  <dt className="font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase">{row.label}</dt>
                  <dd className="mt-1.5 text-[0.95rem] leading-snug font-medium text-pretty text-ink-950">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-5 py-4 sm:px-6">
              <p className="text-sm text-steel-600">Full technical data on request.</p>
              <a
                href={site.phones[0].href}
                className="inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap text-brand-700 transition-colors hover:text-ink-950"
              >
                <Phone aria-hidden className="size-3.5" />
                {site.phones[0].display}
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
