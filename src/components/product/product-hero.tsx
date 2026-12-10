import { ArrowDown, MessageCircle } from "lucide-react";
import Image from "next/image";

import type { ProductSectionProps } from "@/components/product/section-props";
import { CornerMarks } from "@/components/ui/corner-marks";
import { HeroBreadcrumbs } from "@/components/ui/hero-heading";
import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { productIndustryNames } from "@/content/products";
import { routes } from "@/content/routes";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";
import { heroDelay } from "@/lib/motion";

function splitName(name: string): readonly [string, string | null] {
  const match = /^(.+?)\s+(\([^)]+\))$/.exec(name);
  return match ? [match[1], match[2]] : [name, null];
}

export function ProductHero({ entry, placement }: ProductSectionProps) {
  const { product, family } = entry;
  const [name, variant] = splitName(product.name);
  const titleId = `${product.slug}-title`;
  const usedIn = productIndustryNames(product);
  const whatsapp = `${site.whatsapp.href}?text=${encodeURIComponent(
    `Hello Al-Anayat, I'd like to know more about the ${product.name}.`,
  )}`;

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate overflow-hidden bg-ink-950 text-white"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050a12_0%,#071523_58%,#050a12_100%)]" />
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_62%_65%_at_70%_48%,black_15%,transparent_75%)]" />
        <div className="absolute top-[6%] -right-48 size-216 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.2),transparent_62%)]" />
        <div className="absolute -bottom-56 -left-40 size-144 rounded-full bg-[radial-gradient(circle,rgb(13_101_145/0.16),transparent_65%)]" />
      </div>

      <Container className="pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-24">
        <HeroBreadcrumbs
          compact
          trail={[
            { label: "Products", href: routes.products },
            { label: family.shortName, href: routes.productFamily(family.slug) },
            { label: product.name },
          ]}
        />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">
          <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-9">
            <div className="order-1">
              <div style={heroDelay(60)} className="hero-in">
                <Eyebrow tone="dark">{family.name}</Eyebrow>
              </div>
              <h1
                id={titleId}
                style={heroDelay(140)}
                className="hero-in mt-5 font-display text-[clamp(2.25rem,1.35rem+2.3vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance font-stretch-110%"
              >
                {name}
                {variant ? <span className="text-steel-400"> {variant}</span> : null}
              </h1>
            </div>

            <div className="order-3">
              <p
                style={heroDelay(220)}
                className="hero-in max-w-xl type-lead text-pretty text-steel-300"
              >
                {product.summary}
              </p>
              <p
                style={heroDelay(280)}
                className="hero-in mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[0.64rem] tracking-[0.16em] uppercase"
              >
                <span className="text-steel-500">Used in</span>
                <span className="text-steel-200">{usedIn}</span>
              </p>
              <div
                style={heroDelay(340)}
                className="hero-in mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
              >
                <ButtonLink href={routes.productQuote(product.slug)} size="lg">
                  Request a quote
                  <LinkArrow direction="out" />
                </ButtonLink>
                <ButtonLink href={whatsapp} variant="outlineDark" size="lg">
                  <MessageCircle aria-hidden className="size-4 text-whatsapp-400" />
                  WhatsApp an engineer
                </ButtonLink>
              </div>
            </div>
          </div>

          <div style={heroDelay(200)} className="hero-in order-2 lg:col-span-7">
            <ProductStage entry={entry} placement={placement} />
          </div>
        </div>
      </Container>
    </section>
  );
}

function ProductStage({ entry, placement }: ProductSectionProps) {
  const { product, family, code } = entry;
  const boxed = product.imageTreatment === "boxed";

  return (
    <div className="relative aspect-square overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(60%_55%_at_50%_44%,rgb(63_176_226/0.2),transparent_72%),linear-gradient(180deg,rgb(255_255_255/0.06),rgb(255_255_255/0.015))] sm:aspect-5/4 sm:rounded-4xl lg:aspect-4/3">
      <CornerMarks inset={4} className="size-5 border-brand-400/50" />
      <div
        aria-hidden
        className="absolute top-[45%] left-1/2 aspect-square h-[70%] -translate-1/2 rounded-full border border-white/7"
      />
      <div
        aria-hidden
        className="product-ring absolute top-[45%] left-1/2 aspect-square h-[88%] -translate-1/2 rounded-full border border-dashed border-white/10"
      />
      <div
        aria-hidden
        className="absolute inset-x-10 top-[79%] h-px bg-linear-to-r from-transparent via-white/15 to-transparent"
      />
      <div
        aria-hidden
        className="absolute bottom-[18%] left-1/2 h-10 w-[56%] -translate-x-1/2 rounded-[100%] bg-black/60 blur-2xl"
      />

      <div className="product-stage-in absolute inset-x-[12%] top-[14%] bottom-[27%] flex items-center justify-center sm:bottom-[23%]">
        <div className="motion-safe-only flex size-full animate-float items-center justify-center">
          <Image
            src={product.image}
            alt={product.imageAlt}
            preload
            fetchPriority="high"
            sizes="(min-width: 1376px) 36rem, (min-width: 1024px) 44vw, 78vw"
            style={{ maxWidth: `min(100%, ${product.maxDisplayWidth}px)` }}
            className={cn(
              "h-auto max-h-full w-auto",
              boxed
                ? "rounded-xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/10"
                : "object-contain drop-shadow-[0_36px_36px_rgb(0_0_0/0.5)]",
            )}
          />
        </div>
      </div>

      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 font-mono text-[0.64rem] tracking-[0.16em] uppercase sm:px-8 sm:pt-7">
        <span className="text-brand-300">Ref {code}</span>
        <span className="text-steel-400">{family.shortName}</span>
      </div>

      {placement ? (
        <a
          href={`#${product.slug}-system`}
          className="group absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-950/80 py-2.5 pr-2.5 pl-4 transition-colors duration-300 hover:border-brand-400/45 sm:inset-x-6 sm:bottom-6"
        >
          <span className="@container min-w-0 flex-1">
            <span className="block font-mono text-[0.58rem] tracking-[0.16em] text-steel-500 uppercase">
              <span className="@max-[13rem]:hidden">{placement.system.title}</span>
              <span className="@min-[13rem]:hidden">{placement.system.shortTitle}</span> · Stage{" "}
              {twoDigits(placement.stageIndex + 1)}
              <span className="max-sm:hidden"> of {twoDigits(placement.system.stages.length)}</span>
            </span>
            <span className="mt-0.5 block text-sm font-medium text-white">
              {placement.stage.title}
            </span>
          </span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-steel-300 transition-colors duration-300 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white">
            <ArrowDown aria-hidden className="size-4" />
            <span className="sr-only">See where it fits</span>
          </span>
        </a>
      ) : null}
    </div>
  );
}
