import { ArrowDown, MessageCircle } from "lucide-react";

import { HeroBreadcrumbs, HeroTitle } from "@/components/ui/hero-heading";
import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container } from "@/components/ui/primitives";
import type { HeroCopy } from "@/content/types";
import { site } from "@/content/site";
import { heroDelay } from "@/lib/motion";

import { AirRibbon } from "./air-ribbon";

export function RibbonHero({
  id,
  trail,
  copy,
  quote,
  whatsapp,
  next,
}: {
  id: string;
  trail: readonly { label: string; href?: string }[];
  copy: HeroCopy;
  quote: string;
  whatsapp: string;
  next: string;
}) {
  const titleId = `${id}-title`;

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink-950 text-white"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050a12_0%,#071523_55%,#050a12_100%)]" />
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_70%_45%_at_50%_12%,black_10%,transparent_75%)]" />
        <div className="absolute -top-96 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.18),transparent_62%)]" />
        <div className="absolute -bottom-1/4 left-1/2 h-[85%] w-[140%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgb(24_152_208/0.14),transparent)]" />
      </div>

      <Container className="pt-28 sm:pt-32">
        <HeroBreadcrumbs trail={trail} />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <HeroTitle
              id={titleId}
              kicker={copy.kicker}
              title={copy.headline}
              highlight={copy.highlight}
            />
          </div>

          <div style={heroDelay(220)} className="hero-in lg:col-span-5 lg:pb-1.5">
            <p className="max-w-xl type-lead text-pretty text-steel-300">{copy.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href={quote} size="lg">
                Request a quote
                <LinkArrow direction="out" />
              </ButtonLink>
              <ButtonLink
                href={`${site.whatsapp.href}?text=${encodeURIComponent(whatsapp)}`}
                variant="outlineDark"
                size="lg"
              >
                <MessageCircle aria-hidden className="size-4 text-whatsapp-400" />
                WhatsApp an engineer
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>

      <div className="relative mt-6 min-h-68 flex-1 sm:min-h-80 lg:mt-4 lg:min-h-64">
        <AirRibbon id={`${id}-ribbon`} />
      </div>

      <Container className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end pb-4 sm:pb-5">
        <a
          href={`#${next}`}
          className="group pointer-events-auto flex items-center gap-2 font-mono text-[0.58rem] tracking-[0.16em] text-steel-400 uppercase transition-colors hover:text-white sm:text-[0.62rem]"
        >
          Scroll
          <ArrowDown aria-hidden className="hero-cue size-3.5" />
        </a>
      </Container>
    </section>
  );
}
