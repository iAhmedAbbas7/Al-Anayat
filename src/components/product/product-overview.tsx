import { Phone } from "lucide-react";
import Image from "next/image";

import logoMark from "@/assets/images/brand/logo-mark.webp";
import type { ProductSectionProps } from "@/components/product/section-props";
import { Container } from "@/components/ui/primitives";
import { RevealRule } from "@/components/ui/reveal-rule";
import { productIndustryNames } from "@/content/products";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";
import { revealDelay } from "@/lib/motion";

interface Cell {
  label: string;
  value: string;
  wide?: boolean;
}

const LONG_VALUE = 26;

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

export function ProductOverview({ entry, placement }: ProductSectionProps) {
  const { product, family, code } = entry;
  const titleId = `${product.slug}-overview-title`;
  const rows = toRows([
    { label: "Catalogue ref", value: code },
    { label: "Family", value: family.shortName },
    ...product.specs,
    {
      label: "Used in",
      value: productIndustryNames(product),
      wide: true,
    },
    ...(placement
      ? [
          { label: "System", value: placement.system.title },
          {
            label: "Stage",
            value: `${twoDigits(placement.stageIndex + 1)} · ${placement.stage.title}`,
          },
        ]
      : []),
  ]);

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate bg-white py-20 sm:py-24 lg:py-28 pointer-coarse:content-auto"
    >
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-96 bg-grid-light mask-[linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -top-56 -right-40 size-176 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.07),transparent_65%)]" />
      </div>

      <Container className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <h2
            id={titleId}
            className="reveal inline-flex items-center gap-2.5 type-eyebrow text-brand-700"
          >
            <span aria-hidden className="size-1.5 rotate-45 bg-current" />
            Overview
          </h2>
          <p
            className="reveal mt-6 text-[clamp(1.2rem,1rem+0.7vw,1.6rem)] leading-normal font-medium tracking-[-0.012em] text-pretty text-ink-950"
            style={revealDelay(80)}
          >
            {product.description}
          </p>

          <div className="mt-12 lg:mt-14">
            <h3 className="reveal font-mono text-[0.64rem] tracking-[0.16em] text-steel-600 uppercase">
              Key features
            </h3>
            <ol className="mt-4 border-b border-line">
              {product.highlights.map((highlight, index) => (
                <li
                  key={highlight}
                  className="reveal relative flex items-baseline gap-5 py-4 sm:py-5"
                  style={revealDelay(80 + index * 90)}
                >
                  <RevealRule />
                  <span className="font-mono text-[0.7rem] text-brand-700 tabular-nums">
                    {twoDigits(index + 1)}
                  </span>
                  <span className="text-base font-medium text-pretty text-ink-950 sm:text-[1.05rem]">
                    {highlight}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <div
            className="reveal overflow-hidden rounded-3xl border border-line bg-white shadow-[0_40px_80px_-56px_rgb(8_17_28/0.45)]"
            style={revealDelay(120)}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line bg-canvas/70 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h3 className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-700 uppercase">
                  Datasheet
                </h3>
                <p className="mt-1 font-display text-[1.1rem] font-semibold tracking-[-0.01em] text-balance text-ink-950 font-stretch-106%">
                  {product.name}
                </p>
              </div>
              <Image src={logoMark} alt="" sizes="48px" className="h-7 w-auto shrink-0" />
            </div>

            <dl className="grid grid-cols-2 gap-px bg-line">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className={cn("bg-white px-5 py-4 sm:px-6", row.full && "col-span-2")}
                >
                  <dt className="font-mono text-[0.6rem] tracking-[0.16em] text-steel-600 uppercase">
                    {row.label}
                  </dt>
                  <dd className="mt-1.5 text-[0.95rem] leading-snug font-medium text-pretty text-ink-950">
                    {row.value}
                  </dd>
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
