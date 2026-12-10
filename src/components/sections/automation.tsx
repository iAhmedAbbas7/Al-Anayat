import { Activity, BarChart3, RefreshCw, Wifi, type LucideIcon } from "lucide-react";
import Image from "next/image";

import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container, SectionHeading } from "@/components/ui/primitives";
import { routes } from "@/content/routes";
import { getProduct, type ProductSlug } from "@/content/products";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";
import { revealDelay } from "@/lib/motion";

interface Capability {
  icon: LucideIcon;
  title: string;
  body: string;
}

const CAPABILITIES: readonly Capability[] = [
  { icon: Wifi, title: "Online connection", body: "Your plant's status, available from anywhere." },
  {
    icon: RefreshCw,
    title: "Automatic air-change control",
    body: "Air changes adjust to conditions without manual intervention.",
  },
  {
    icon: Activity,
    title: "Live plant graphics",
    body: "Fans, washers and filters visualised on one screen.",
  },
  {
    icon: BarChart3,
    title: "Data comparisons",
    body: "Compare performance over time to spot drift early.",
  },
];

const CONNECTED: readonly ProductSlug[] = [
  "air-washer",
  "axial-fan",
  "rotary-air-filter",
  "humidity-control",
  "automation-panel",
];

function CapabilityNode({
  capability,
  index,
  side,
}: {
  capability: Capability;
  index: number;
  side: "left" | "right";
}) {
  const Icon = capability.icon;
  return (
    <li className="reveal relative" style={revealDelay(200 + index * 90)}>
      <div className="relative h-full rounded-2xl border border-white/10 bg-white/4 p-5 transition-colors duration-500 hover:border-brand-400/40 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/10 text-brand-300">
            <Icon aria-hidden className="size-4.5" strokeWidth={1.7} />
          </span>
          <span className="font-mono text-[0.65rem] tracking-[0.16em] text-steel-500">
            {twoDigits(index + 1)}
          </span>
        </div>
        <h3 className="mt-5 font-semibold text-white">{capability.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-pretty text-steel-400">
          {capability.body}
        </p>
      </div>
      <span
        aria-hidden
        className={cn(
          "connector absolute top-1/2 hidden h-px w-14 lg:block",
          side === "left" ? "left-full" : "connector-reverse right-full",
        )}
      />
    </li>
  );
}

export function Automation() {
  const aura = getProduct("aura-5");
  const connected = CONNECTED.map(getProduct);

  return (
    <section
      aria-labelledby="automation-title"
      className="relative isolate overflow-hidden bg-ink-950 pt-16 pb-20 text-white sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28 pointer-coarse:content-auto"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_65%_55%_at_50%_55%,black,transparent)]" />
        <div className="absolute top-[58%] left-1/2 size-224 -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.22),transparent_62%)]" />
      </div>

      <Container>
        <SectionHeading
          id="automation-title"
          tone="dark"
          align="center"
          eyebrow="Controls & automation · AURA 5.0"
          title={
            <>
              Your whole plant, <span className="text-brand-400">online.</span>
            </>
          }
          description="AURA 5.0 connects Al-Anayat humidification and ventilation systems to one intelligent control layer — PLC automation, precision instruments and live data, working as a single system."
        />
        <div className="reveal mt-8 flex justify-center" style={revealDelay(120)}>
          <ButtonLink href={routes.product(aura.slug)} prefetch variant="outlineDark">
            Discover AURA 5.0
            <LinkArrow direction="forward" />
          </ButtonLink>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-4 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-14">
          <ul className="order-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1 lg:gap-6">
            {CAPABILITIES.slice(0, 2).map((capability, index) => (
              <CapabilityNode
                key={capability.title}
                capability={capability}
                index={index}
                side="left"
              />
            ))}
          </ul>

          <div className="reveal reveal-zoom relative order-1 mb-4 lg:order-2 lg:mb-0">
            <div
              aria-hidden
              className="absolute -inset-8 -z-10 rounded-[3rem] bg-brand-500/15 blur-3xl"
            />
            <div className="aura-frame rounded-[1.75rem] p-px shadow-[0_40px_120px_-40px_rgb(24_152_208/0.6)]">
              <div className="relative overflow-hidden rounded-[calc(1.75rem-1px)] bg-ink-900">
                <Image
                  src={aura.image}
                  alt={aura.imageAlt}
                  sizes="(min-width: 1024px) 44rem, 92vw"
                  className="h-auto w-full"
                />
                <div
                  aria-hidden
                  className="motion-safe-only pointer-events-none absolute inset-x-0 top-0 h-1/3 animate-[scan_5s_ease-in-out_infinite] bg-linear-to-b from-brand-300/20 to-transparent"
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink-950/70 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.16em] text-white uppercase backdrop-blur-md">
                    <span className="relative flex size-2">
                      <span
                        aria-hidden
                        className="motion-safe-only absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70"
                      />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                    </span>
                    Online
                  </span>
                  <span className="rounded-full border border-white/15 bg-ink-950/70 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.16em] text-brand-300 uppercase backdrop-blur-md">
                    AURA 5.0
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ul className="order-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
            {CAPABILITIES.slice(2).map((capability, index) => (
              <CapabilityNode
                key={capability.title}
                capability={capability}
                index={index + 2}
                side="right"
              />
            ))}
          </ul>
        </div>

        <div className="reveal mt-16 lg:mt-24">
          <p className="text-center type-eyebrow text-steel-500">One control layer for</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {connected.map((product) => (
              <li
                key={product.slug}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/3 p-3 pr-4"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[radial-gradient(circle,rgb(63_176_226/0.22),transparent_70%)] p-1.5">
                  <Image
                    src={product.image}
                    alt=""
                    sizes="56px"
                    className="h-auto max-h-full w-auto max-w-full object-contain"
                  />
                </span>
                <span className="text-sm leading-snug font-medium text-steel-200">
                  {product.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
