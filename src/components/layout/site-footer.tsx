import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Container } from "@/components/ui/primitives";
import { footerNav } from "@/content/navigation";
import { routes } from "@/content/routes";
import { site } from "@/content/site";

const COPYRIGHT_YEAR = 2026;

const heading = "font-mono text-[0.66rem] tracking-[0.18em] text-steel-500 uppercase";
const bigLink =
  "link-draw w-fit pb-1 font-display text-[clamp(1.45rem,1.1rem+1vw,2rem)] leading-tight font-semibold tracking-tight text-white font-stretch-106%";
const chip =
  "group inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-steel-200 transition-[border-color,background-color,color] duration-300 hover:text-white";

export function SiteFooter() {
  const [primaryPhone] = site.phones;
  const [primaryEmail] = site.emails;

  return (
    <footer className="relative isolate overflow-hidden bg-ink-950 pb-24 text-steel-300 md:pb-0">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-400/50 to-transparent" />
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_70%_60%_at_15%_0%,black,transparent)]" />
        <div className="absolute -top-64 -left-40 size-176 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.14),transparent_65%)]" />
      </div>

      <Container>
        <div className="flex flex-col gap-10 border-b border-white/10 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20">
          <div className="max-w-2xl">
            <Link
              href={routes.home}
              className="inline-block rounded-md"
              aria-label={`${site.name} — home`}
            >
              <BrandLogo className="h-11 w-auto" />
            </Link>
            <p className="mt-8 font-display text-[clamp(1.5rem,1.1rem+1.3vw,2.25rem)] leading-[1.15] font-semibold tracking-tight text-balance text-white font-stretch-108%">
              Air humidification, ventilation, waste collection and industrial fans —{" "}
              <span className="text-brand-400">
                engineered in Pakistan since {site.foundingYear}.
              </span>
            </p>
          </div>
          <a
            href="#main"
            className="group inline-flex shrink-0 items-center gap-3 self-start text-sm font-medium text-steel-300 transition-colors hover:text-white lg:self-auto"
          >
            Back to top
            <span className="flex size-12 items-center justify-center rounded-full border border-white/15 transition-[border-color,background-color] duration-300 group-hover:border-brand-500 group-hover:bg-brand-500">
              <ArrowUp
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5"
              />
            </span>
          </a>
        </div>

        <div className="grid grid-cols-1 gap-16 py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
          <div className="lg:col-span-5">
            <h2 className={heading}>Get in touch</h2>
            <ul className="mt-7 flex flex-col gap-3">
              <li>
                <a href={`mailto:${primaryEmail.address}`} className={bigLink}>
                  {primaryEmail.address}
                </a>
              </li>
              <li>
                <a href={primaryPhone.href} className={bigLink}>
                  {primaryPhone.display}
                </a>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={site.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${chip} hover:border-whatsapp-600 hover:bg-whatsapp-600`}
              >
                <MessageCircle
                  aria-hidden
                  className="size-4 text-whatsapp-400 transition-colors group-hover:text-white"
                />
                WhatsApp
              </a>
              <Link href={routes.contact} className={`${chip} hover:border-white/35`}>
                <Phone aria-hidden className="size-4 text-brand-300" />
                All contact numbers
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-14 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className={heading}>{group.title}</h2>
                <ul className="mt-7 flex flex-col gap-4 text-[0.95rem]">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="link-draw pb-0.5 text-steel-300 hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <ul
          className="grid grid-cols-1 gap-5 border-t border-white/10 py-8 sm:grid-cols-2 sm:gap-8"
          aria-label="Offices"
        >
          {site.offices.map((office, index) => (
            <li key={office.name}>
              <a
                href={office.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-brand-300 transition-[border-color,background-color,color] duration-300 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white">
                  <MapPin aria-hidden className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-medium text-white">
                    {office.city}
                    <span className="font-mono text-[0.6rem] tracking-[0.16em] text-brand-300 uppercase">
                      {index === 0 ? "Head office" : "Regional office"}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-sm text-pretty text-steel-500 transition-colors group-hover:text-steel-300">
                    {office.address}
                    <span className="sr-only"> (opens Google Maps)</span>
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-steel-600 transition-[rotate,color] duration-300 group-hover:rotate-45 group-hover:text-white"
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3 border-t border-white/10 py-7 text-xs text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {COPYRIGHT_YEAR} {site.groupName}. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono tracking-[0.18em] whitespace-nowrap text-steel-400 uppercase">
              {site.tagline}
            </span>
            <span aria-hidden className="h-3 w-px bg-white/15" />
            <span>Engineering &amp; manufacturing since {site.foundingYear}</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
