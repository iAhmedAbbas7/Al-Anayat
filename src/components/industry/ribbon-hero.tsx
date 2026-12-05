import { ArrowDown, ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";

import { ButtonLink, Container, Eyebrow } from "@/components/ui/primitives";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";

import { AirRibbon } from "./air-ribbon";

/** Staggered CSS entrance (no JavaScript, so the hero never waits on hydration). */
const enter = (ms: number) => ({ ["--hero-delay" as string]: `${ms}ms` }) as CSSProperties;

/**
 * The first screen of the industry pages and their overview, the height of the screen: the
 * headline, and under it a ribbon of air flowing across the rest of the space. `id` must be unique
 * across pages (visited pages stay mounted): it names the heading and the ribbon.
 */
export function RibbonHero({
  id,
  trail,
  kicker,
  title,
  highlight,
  lead,
  quote,
  whatsapp,
  next,
}: {
  id: string;
  /** Breadcrumb after Home: earlier pages with their links, then the current page. */
  trail: readonly { label: string; href?: string }[];
  kicker: string;
  /** The H1 reads `title` then `highlight` (set in the brand gradient). */
  title: string;
  highlight: string;
  lead: string;
  /** Where "Request a quote" leads. */
  quote: string;
  /** The WhatsApp message the visitor starts with. */
  whatsapp: string;
  /** Id of the section the scroll cue leads to. */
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
        <div className="bg-grid-dark absolute inset-0 mask-[radial-gradient(ellipse_70%_45%_at_50%_12%,black_10%,transparent_75%)]" />
        <div className="absolute -top-96 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.18),transparent_62%)]" />
        {/* The light the ribbon flows through. */}
        <div className="absolute -bottom-1/4 left-1/2 h-[85%] w-[140%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgb(24_152_208/0.14),transparent)]" />
      </div>

      <Container className="pt-28 sm:pt-32">
        <nav aria-label="Breadcrumb" style={enter(0)} className="hero-in">
          <ol className="flex items-center gap-2.5 font-mono text-[0.68rem] tracking-[0.16em] text-steel-500 uppercase">
            <li>
              <Link href={routes.home} className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            {trail.map((crumb) => (
              <Fragment key={crumb.label}>
                <li aria-hidden className="text-steel-700">
                  /
                </li>
                {crumb.href ? (
                  <li>
                    <Link href={crumb.href} className="transition-colors hover:text-white">
                      {crumb.label}
                    </Link>
                  </li>
                ) : (
                  <li aria-current="page" className="text-steel-300">
                    {crumb.label}
                  </li>
                )}
              </Fragment>
            ))}
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <div style={enter(60)} className="hero-in">
              <Eyebrow tone="dark">{kicker}</Eyebrow>
            </div>
            <h1 id={titleId} style={enter(140)} className="hero-in type-hero mt-6 text-balance">
              {title}{" "}
              <span className="bg-linear-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
                {highlight}
              </span>
            </h1>
          </div>

          <div style={enter(220)} className="hero-in lg:col-span-5 lg:pb-1.5">
            <p className="type-lead max-w-xl text-pretty text-steel-300">{lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href={quote} size="lg">
                Request a quote
                <ArrowUpRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                />
              </ButtonLink>
              <ButtonLink
                href={`${site.whatsapp.href}?text=${encodeURIComponent(whatsapp)}`}
                variant="outlineDark"
                size="lg"
              >
                <MessageCircle aria-hidden className="size-4 text-[#4ade80]" />
                WhatsApp an engineer
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>

      {/* The ribbon fills the rest of the screen, with a minimum of its own on short screens. */}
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
