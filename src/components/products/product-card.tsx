import { ArrowUpRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import { cn } from "@/lib/cn";

/** Plain, serialisable card data (shaped on the server by `toCardData`). */
export interface ProductCardData {
  slug: string;
  name: string;
  summary: string;
  href: string;
  image: StaticImageData;
  imageAlt: string;
  /** Renders that ship with their own background are framed instead of floated. */
  boxed: boolean;
  maxDisplayWidth: number;
  /** Stable catalogue reference, e.g. "02.03" (family . position). */
  code: string;
  lead: { label: string; value: string };
  usedIn: string;
}

const CORNERS = [
  "top-3 left-3 border-t border-l",
  "top-3 right-3 border-t border-r",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
] as const;

/**
 * Catalogue card: the render on a studio stage, then a two-row datasheet. The link prefetches the
 * product itself (a static page), not just the shared shell, so opening a product is instant.
 */
export function ProductCard({ product, sizes }: { product: ProductCardData; sizes: string }) {
  return (
    <Link
      href={product.href}
      prefetch
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[translate,border-color,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:border-brand-300/80 hover:shadow-[0_28px_50px_-30px_rgb(13_101_145/0.5)] sm:rounded-[1.35rem]"
    >
      <div className="bg-stage-cool relative flex aspect-square items-center justify-center overflow-hidden p-[12%] sm:aspect-4/3 sm:py-[8.5%]">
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
          sizes={sizes}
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
        <p className="mt-1.5 truncate font-mono text-[0.58rem] tracking-widest text-steel-500 uppercase sm:hidden">
          {product.usedIn}
        </p>
      </div>
    </Link>
  );
}
