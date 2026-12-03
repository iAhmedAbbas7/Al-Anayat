import { ArrowUpRight, Cpu, DraftingCompass, Factory, Gauge, Wrench, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { ButtonLink, Container, SectionHeading } from "@/components/ui/primitives";
import { routes } from "@/content/navigation";

interface Step {
  phase: string;
  title: string;
  body: string;
  icon: LucideIcon;
}

const STEPS: readonly Step[] = [
  {
    phase: "Discover",
    title: "Energy audit & survey",
    body: "We study your halls, machinery and climate targets — and find where energy is being lost.",
    icon: Gauge,
  },
  {
    phase: "Design",
    title: "Custom engineering",
    body: "Every plant is designed for your capacity and configuration, never adapted from a catalogue.",
    icon: DraftingCompass,
  },
  {
    phase: "Build",
    title: "In-house manufacturing",
    body: "Air washers, fans, filters and control panels are fabricated by our own team.",
    icon: Factory,
  },
  {
    phase: "Deliver",
    title: "Installation & commissioning",
    body: "Our engineers install, balance and commission the complete system on site.",
    icon: Wrench,
  },
  {
    phase: "Operate",
    title: "Automation & support",
    body: "PLC control, AURA 5.0 monitoring and responsive after-sales support keep conditions on target.",
    icon: Cpu,
  },
];

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

function IconBadge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-line text-ink-900 transition-[background-color,border-color,color,scale] duration-500 ease-out-expo group-hover:scale-110 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white">
      <Icon aria-hidden className="size-5" strokeWidth={1.6} />
    </span>
  );
}

export function Process() {
  return (
    <section aria-labelledby="process-title" className="relative isolate bg-white pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pt-32 lg:pb-24">
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-56 -right-40 size-[44rem] rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.07),transparent_65%)]" />
        <div className="bg-grid-light absolute inset-x-0 top-0 h-96 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="process-title"
            eyebrow="How we deliver"
            title="One partner, from audit to automation."
            className="lg:col-span-7"
          />
          <p
            className="reveal type-lead max-w-md text-pretty text-steel-700 lg:col-span-5 lg:justify-self-end"
            style={delay(120)}
          >
            A single accountable team takes your project from the first measurement to a plant that runs
            itself.
          </p>
        </div>

        <ol className="mt-14 border-b border-line lg:mt-24">
          {STEPS.map((step, index) => (
            <li key={step.title} className="reveal group relative" style={delay(index * 70)}>
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
              <span
                aria-hidden
                className="process-rule absolute inset-x-0 top-0 h-px bg-gradient-to-r from-brand-500 via-brand-400/60 to-transparent"
              />
              <div className="grid grid-cols-1 gap-5 py-10 sm:py-12 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-14">
                <div className="flex items-center justify-between lg:col-span-2">
                  <span className="process-number font-display text-[3.4rem] leading-none font-semibold [font-stretch:118%] sm:text-[4rem] lg:text-[4.6rem]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="lg:hidden">
                    <IconBadge icon={step.icon} />
                  </span>
                </div>
                <div className="lg:col-span-4">
                  <p className="type-eyebrow text-brand-700">{step.phase}</p>
                  <h3 className="mt-3 font-display text-[clamp(1.45rem,1.25rem+0.6vw,1.85rem)] leading-tight font-semibold tracking-[-0.02em] text-ink-950 transition-colors duration-500 [font-stretch:108%] group-hover:text-brand-700">
                    {step.title}
                  </h3>
                </div>
                <p className="max-w-md leading-relaxed text-pretty text-steel-700 lg:col-span-5">{step.body}</p>
                <div className="hidden lg:col-span-1 lg:flex lg:justify-end">
                  <IconBadge icon={step.icon} />
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="reveal mt-12 flex flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-canvas p-7 sm:flex-row sm:items-center sm:p-9 lg:mt-20 lg:p-10">
          <div>
            <p className="font-display text-[1.45rem] leading-tight font-semibold tracking-[-0.02em] text-ink-950 [font-stretch:106%]">
              Start with an energy audit.
            </p>
            <p className="mt-2 max-w-xl text-pretty text-steel-700">
              See where your mill loses energy — and what it would take to win it back.
            </p>
          </div>
          <ButtonLink href={routes.quote} size="lg">
            Book an energy audit
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
            />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
