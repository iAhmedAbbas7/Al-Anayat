import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { AirflowLines } from "@/components/ui/airflow-lines";
import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { SplitWords, type WordSegment } from "@/components/ui/split-words";
import { enquirySteps } from "@/content/enquiry";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

const HEADLINE: readonly WordSegment[] = [
  { text: "Let's engineer" },
  { text: "the air", className: "text-brand-400" },
  { text: "in your mill." },
];

const CHANNELS: readonly {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}[] = [
  { icon: Phone, label: "Call sales", value: site.phones[0].display, href: site.phones[0].href },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Message our engineers",
    href: site.whatsapp.href,
    external: true,
  },
  {
    icon: Mail,
    label: "Email",
    value: site.emails[0].address,
    href: `mailto:${site.emails[0].address}`,
  },
];

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;
const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Closing call to action shared by every page. Pages stay mounted (hidden) after navigation, so each
 * page passes its own heading id to keep ids unique in the document.
 */
export function ContactCta({ titleId = "cta-title" }: { titleId?: string }) {
  return (
    <section aria-labelledby={titleId} className="bg-canvas px-3 pt-4 pb-3 sm:px-4 sm:pb-4">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink-950 text-white sm:rounded-[2.5rem]">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid-dark [mask-image:radial-gradient(ellipse_75%_70%_at_30%_30%,black,transparent)]" />
          <div className="absolute -top-1/3 left-[20%] size-[56rem] rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.3),transparent_62%)]" />
          <div className="absolute -right-40 -bottom-56 size-[40rem] rounded-full bg-[radial-gradient(circle,rgb(13_101_145/0.35),transparent_65%)]" />
          <AirflowLines className="opacity-45" />
        </div>

        <Container className="grid grid-cols-1 gap-14 py-20 sm:py-24 lg:grid-cols-12 lg:gap-12 lg:py-28">
          <div className="lg:col-span-7">
            <Eyebrow tone="dark" className="reveal">
              Start a project
            </Eyebrow>
            <h2
              id={titleId}
              className="reveal reveal-words mt-6 font-display text-[clamp(2.5rem,1.3rem+3.8vw,5.1rem)] leading-[1.01] font-semibold tracking-[-0.04em] text-balance [font-stretch:112%]"
            >
              <SplitWords segments={HEADLINE} />
            </h2>
            <p
              className="reveal mt-6 max-w-xl type-lead text-pretty text-steel-300"
              style={delay(300)}
            >
              Tell us about your halls and machinery. Our engineers will recommend the right system
              and prepare a detailed proposal.
            </p>
            <div className="reveal mt-9 flex flex-col gap-3 sm:flex-row" style={delay(400)}>
              <ButtonLink href={routes.quote} size="lg">
                Request a quote
                <ArrowUpRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                />
              </ButtonLink>
              <ButtonLink
                href={`${routes.contact}?topic=energy-audit#quote`}
                variant="outlineDark"
                size="lg"
              >
                Book an energy audit
              </ButtonLink>
            </div>

            <ol className="mt-14 grid grid-cols-1 gap-7 sm:grid-cols-3 sm:gap-6 lg:mt-16">
              {enquirySteps.map((step, index) => (
                <li
                  key={step.title}
                  className="reveal relative pt-6"
                  style={delay(450 + index * 130)}
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/10" />
                  <span
                    aria-hidden
                    className="process-rule absolute inset-x-0 top-0 h-px bg-gradient-to-r from-brand-400 to-transparent"
                  />
                  <span className="font-mono text-[0.66rem] tracking-[0.16em] text-brand-300">
                    STEP {pad(index + 1)}
                  </span>
                  <h3 className="mt-2.5 font-semibold text-white">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-pretty text-steel-400">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col justify-center gap-3 lg:col-span-5 lg:pl-6">
            <p className="reveal type-eyebrow text-steel-500">Talk to us directly</p>
            {CHANNELS.map((channel, index) => (
              <a
                key={channel.label}
                href={channel.href}
                {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="reveal group flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition-[background-color,border-color] duration-500 ease-out-expo hover:border-brand-400/50 hover:bg-white/[0.07] sm:p-6"
                style={delay(200 + index * 120)}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/10 text-brand-300 transition-colors duration-300 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white">
                  <channel.icon aria-hidden className="size-5" strokeWidth={1.7} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-steel-400">{channel.label}</span>
                  <span className="mt-0.5 block truncate text-lg font-semibold text-white">
                    {channel.value}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-5 shrink-0 text-steel-500 transition-[rotate,color] duration-300 group-hover:rotate-45 group-hover:text-white"
                />
              </a>
            ))}
            <p
              className="reveal mt-3 flex items-center gap-2 text-sm text-steel-400"
              style={delay(560)}
            >
              <MapPin aria-hidden className="size-4 text-brand-300" />
              Head office {site.offices[0].city} · Office {site.offices[1].city}
            </p>
          </div>
        </Container>
      </div>
    </section>
  );
}
