import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ClientLogo } from "@/components/ui/client-logo";
import { Container, SectionIntro } from "@/components/ui/primitives";
import { clients } from "@/content/clients";
import { routes } from "@/content/routes";
import { projects } from "@/content/projects";
import { revealDelay } from "@/lib/motion";
import type { LogoSlot } from "@/lib/optical-size";

const LOGO_SLOT: LogoSlot = { area: 5400, maxWidth: 160, maxHeight: 62, maxUpscale: 1.25 };

function cities() {
  const counts = new Map<string, number>();
  for (const { location } of projects) {
    const city = location.split(",").at(-1)?.trim() ?? location;
    if (city === "Pakistan") continue;
    counts.set(city, (counts.get(city) ?? 0) + 1);
  }
  const names = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([city]) => city);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
}

export function ClientsWall() {
  return (
    <section
      id="about-clients"
      aria-labelledby="about-clients-title"
      className="bg-white py-20 sm:py-24 lg:py-32 pointer-coarse:content-auto"
    >
      <Container>
        <SectionIntro
          id="about-clients-title"
          eyebrow="Our clients"
          title="The mills that trust us with their air."
        >
          {projects.length} reference projects in {cities()}, for some of Pakistan&apos;s leading
          textile mills.
        </SectionIntro>

        <ul
          className="reveal mt-12 grid grid-cols-3 gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line md:grid-cols-5 lg:mt-16 lg:grid-cols-6"
          style={revealDelay(200)}
        >
          {clients.map((client) => (
            <li
              key={client.slug}
              className="group/logo flex aspect-3/2 items-center justify-center bg-white p-2.5 sm:p-6 lg:aspect-16/10"
            >
              <ClientLogo
                logo={client.logo}
                name={client.name}
                slot={LOGO_SLOT}
                className="h-auto max-h-full w-auto max-w-full object-contain opacity-60 grayscale transition-[opacity,filter] duration-500 ease-out-expo group-hover/logo:opacity-100 group-hover/logo:grayscale-0 [@media(hover:none)]:opacity-90"
              />
            </li>
          ))}
          <li className="relative aspect-3/2 bg-ink-950 lg:aspect-16/10">
            <Link
              href={routes.projects}
              className="group/projects absolute inset-0 flex flex-col justify-between p-3 text-white -outline-offset-4 transition-colors duration-500 hover:bg-ink-800 sm:p-5 lg:p-6"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-display text-[clamp(1.35rem,1.05rem+1.1vw,2.1rem)] leading-none font-semibold tracking-[-0.03em] font-stretch-110%">
                  <span className="sr-only">All </span>
                  {projects.length}
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-brand-300 transition-transform duration-300 group-hover/projects:translate-x-0.5 group-hover/projects:-translate-y-0.5 sm:size-5"
                />
              </span>
              <span className="font-mono text-[0.58rem] leading-none tracking-[0.16em] text-brand-300 uppercase sm:text-[0.62rem]">
                Projects
              </span>
            </Link>
          </li>
        </ul>
      </Container>
    </section>
  );
}
