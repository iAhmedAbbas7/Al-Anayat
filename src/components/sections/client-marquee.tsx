import Image from "next/image";

import { Container } from "@/components/ui/primitives";
import { clients } from "@/content/clients";
import { projects } from "@/content/projects";
import type { Client } from "@/content/types";
import { cn } from "@/lib/cn";

/** Target visual area (px²) and bounds used to optically balance logos of very different shapes. */
const LOGO_AREA = 4400;
const MAX_WIDTH = 168;
const MAX_HEIGHT = 50;
/** Never enlarge a source logo beyond this factor (avoids soft, upscaled artwork). */
const MAX_UPSCALE = 1.25;

/**
 * Optical sizing: equal-area scaling so a 9:1 wordmark and a square emblem carry similar weight,
 * clamped to the slot and to the source resolution.
 */
function opticalSize({ width, height }: { width: number; height: number }) {
  const ratio = width / height;
  let displayHeight = Math.sqrt(LOGO_AREA / ratio);
  displayHeight = Math.min(displayHeight, MAX_HEIGHT, MAX_WIDTH / ratio, height * MAX_UPSCALE);
  return { width: Math.round(displayHeight * ratio), height: Math.round(displayHeight) };
}

function LogoItem({ client, decorative = false }: { client: Client; decorative?: boolean }) {
  const size = opticalSize(client.logo);
  return (
    <li className="flex h-16 shrink-0 items-center justify-center px-7 sm:px-10">
      <Image
        src={client.logo}
        alt={decorative ? "" : client.name}
        width={size.width}
        height={size.height}
        sizes={`${size.width}px`}
        className="object-contain opacity-55 grayscale transition-[opacity,filter] duration-500 ease-out-expo hover:opacity-100 hover:grayscale-0"
      />
    </li>
  );
}

/** One infinitely scrolling row; the list is duplicated (copy hidden from assistive tech) for a seamless loop. */
function MarqueeRow({ items, reverse = false }: { items: readonly Client[]; reverse?: boolean }) {
  return (
    <div className="group/marquee flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <div
        className={cn(
          "motion-safe-only flex w-max shrink-0 group-hover/marquee:[animation-play-state:paused]",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
      >
        <ul className="flex items-center">
          {items.map((client) => (
            <LogoItem key={client.slug} client={client} />
          ))}
        </ul>
        <ul className="flex items-center" aria-hidden>
          {items.map((client) => (
            <LogoItem key={client.slug} client={client} decorative />
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ClientMarquee() {
  const half = Math.ceil(clients.length / 2);
  return (
    <section aria-labelledby="clients-title" className="border-b border-line bg-white">
      <Container className="grid grid-cols-1 items-center gap-8 py-14 lg:grid-cols-12 lg:gap-0 lg:py-16">
        <div className="lg:col-span-3 lg:border-r lg:border-line lg:py-4 lg:pr-10">
          <p className="type-eyebrow text-brand-700">Our clients</p>
          <h2
            id="clients-title"
            className="mt-3 font-display text-xl leading-snug font-semibold tracking-tight text-balance text-ink-950 [font-stretch:106%] sm:text-2xl"
          >
            Trusted by {clients.length}+ of Pakistan&apos;s leading textile mills.
          </h2>
          <p className="mt-3 text-sm text-steel-600">{projects.length} reference projects and counting.</p>
        </div>
        <div className="-mx-5 flex flex-col gap-4 sm:-mx-8 lg:col-span-9 lg:mx-0 lg:pl-4">
          <MarqueeRow items={clients.slice(0, half)} />
          <MarqueeRow items={clients.slice(half)} reverse />
        </div>
      </Container>
    </section>
  );
}
