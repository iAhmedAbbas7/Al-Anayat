import { MapPin } from "lucide-react";
import Image from "next/image";

import { CountUp } from "@/components/ui/count-up";
import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container, SectionIntro } from "@/components/ui/primitives";
import { getClient, type ClientSlug } from "@/content/clients";
import { routes } from "@/content/routes";
import { getProduct } from "@/content/products";
import { projects, scopeLabels, type ProjectEntry } from "@/content/projects";
import type { ProjectScope } from "@/content/types";
import { cn } from "@/lib/cn";
import { revealDelay } from "@/lib/motion";

type Tone = "light" | "dark";

function findProject(clientSlug: ClientSlug, location?: string): ProjectEntry {
  const project = projects.find(
    (entry) => entry.clientSlug === clientSlug && (!location || entry.location === location),
  );
  if (!project) throw new Error(`No reference project for ${clientSlug}`);
  return project;
}

function headline(project: ProjectEntry) {
  if (project.looms) return { value: project.looms, unit: "looms" };
  if (project.plants)
    return { value: project.plants, unit: project.plcControlled ? "PLC plants" : "plants" };
  return null;
}

function LogoChip({ slug, className }: { slug: ClientSlug; className?: string }) {
  const client = getClient(slug);
  return (
    <span
      className={cn(
        "flex h-12 w-32 shrink-0 items-center justify-center rounded-xl bg-white px-3",
        className,
      )}
    >
      <Image
        src={client.logo}
        alt={client.name}
        sizes="112px"
        className="h-auto max-h-7 w-auto max-w-full object-contain"
      />
    </span>
  );
}

function Location({ location, tone = "light" }: { location: string; tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm",
        tone === "dark" ? "text-steel-300" : "text-steel-600",
      )}
    >
      <MapPin
        aria-hidden
        className={cn("size-4", tone === "dark" ? "text-brand-300" : "text-brand-600")}
      />
      {location}
    </span>
  );
}

function ScopeTags({ scopes, tone = "light" }: { scopes: readonly ProjectScope[]; tone?: Tone }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Scope">
      {scopes.map((scope) => (
        <li
          key={scope}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            tone === "dark"
              ? "border border-white/15 text-steel-200"
              : "border border-line bg-canvas text-steel-700",
          )}
        >
          {scopeLabels[scope]}
        </li>
      ))}
    </ul>
  );
}

function FeaturedCase({ project }: { project: ProjectEntry }) {
  const figure = headline(project);
  const washer = getProduct("air-washer");
  return (
    <article className="reveal relative isolate flex min-h-120 flex-col overflow-hidden rounded-4xl bg-ink-950 p-7 text-white sm:col-span-2 sm:p-10 lg:min-h-136 lg:p-12 xl:col-span-7 xl:row-span-2 xl:min-h-152">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_80%_70%_at_85%_85%,black,transparent)]" />
        <div className="absolute -right-32 -bottom-32 size-152 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.3),transparent_65%)]" />
      </div>
      <Image
        src={washer.image}
        alt=""
        sizes="(min-width: 1024px) 30rem, 70vw"
        className="pointer-events-none absolute -right-6 -bottom-6 -z-10 w-[70%] max-w-120 opacity-30 drop-shadow-[0_30px_40px_rgb(0_0_0/0.5)] md:w-[44%] md:opacity-85 lg:w-[42%] lg:opacity-95"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        {project.clientSlug ? <LogoChip slug={project.clientSlug} /> : null}
        <Location location={project.location} tone="dark" />
      </div>

      <div data-case-text className="mt-auto max-w-88 pt-16">
        <p className="type-eyebrow text-brand-300">Featured project</p>
        <h3 className="mt-3 font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.4rem)] leading-tight font-semibold tracking-tight font-stretch-108%">
          {project.clientName}
        </h3>
        {figure ? (
          <p className="mt-5 flex items-baseline gap-3">
            <CountUp
              value={figure.value}
              className="font-display text-[clamp(4rem,2.6rem+5vw,7rem)] leading-none font-semibold tracking-[-0.045em] font-stretch-116%"
            />
            <span className="font-mono text-sm tracking-[0.16em] text-brand-300 uppercase">
              {figure.unit}
            </span>
          </p>
        ) : null}
        <p className="mt-5 text-pretty text-steel-300">{project.summary}.</p>
        <div className="mt-6">
          <ScopeTags scopes={project.scopes} tone="dark" />
        </div>
      </div>
    </article>
  );
}

function CaseCard({ project, index }: { project: ProjectEntry; index: number }) {
  const figure = headline(project);
  return (
    <article
      className="reveal flex flex-col gap-6 rounded-4xl border border-line bg-white p-7 transition-[border-color,box-shadow] duration-500 ease-out-expo hover:border-brand-300 hover:shadow-[0_30px_60px_-30px_rgb(13_101_145/0.35)] sm:p-8 xl:col-span-5"
      style={revealDelay(120 + index * 120)}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {project.clientSlug ? (
          <LogoChip slug={project.clientSlug} className="border border-line" />
        ) : null}
        <Location location={project.location} />
      </div>
      {figure ? (
        <p className="flex items-baseline gap-2.5">
          <CountUp
            value={figure.value}
            className="font-display text-[3.4rem] leading-none font-semibold tracking-[-0.04em] text-ink-950 font-stretch-116%"
          />
          <span className="font-mono text-xs tracking-[0.16em] text-brand-700 uppercase">
            {figure.unit}
          </span>
        </p>
      ) : null}
      <div>
        <h3 className="text-lg font-semibold text-ink-950">{project.clientName}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-pretty text-steel-700">
          {project.summary}.
        </p>
      </div>
      <div className="mt-auto">
        <ScopeTags scopes={project.scopes} />
      </div>
    </article>
  );
}

export function Projects() {
  const featured = findProject("mekotex", "Karachi");
  const cases = [findProject("zaman-textile", "Karachi"), findProject("adamjee")];
  const index = [
    findProject("gul-ahmed"),
    findProject("sadiq-towel"),
    findProject("wintex"),
    findProject("international-textile"),
    findProject("anjum"),
  ];

  return (
    <section
      aria-labelledby="projects-title"
      className="bg-canvas py-20 sm:py-24 lg:py-28 pointer-coarse:content-auto"
    >
      <Container>
        <SectionIntro
          id="projects-title"
          eyebrow="Reference projects"
          title="Proven at Pakistan's leading mills."
          action={
            <ButtonLink href={routes.projects} variant="outlineLight">
              All {projects.length} reference projects
              <LinkArrow direction="forward" />
            </ButtonLink>
          }
        >
          Humidification plants, filtration and energy-saving fans for spinning, weaving and terry
          mills — from Karachi and Kotri to Nooriabad and Faisalabad.
        </SectionIntro>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-16 lg:gap-5 xl:grid-cols-12">
          <FeaturedCase project={featured} />
          {cases.map((project, position) => (
            <CaseCard
              key={`${project.clientName}-${project.location}`}
              project={project}
              index={position}
            />
          ))}
        </div>

        <div className="mt-16 lg:mt-20">
          <div className="reveal flex items-end justify-between gap-6 border-b border-line pb-4">
            <h3 className="type-eyebrow text-steel-600">More reference projects</h3>
            <span className="font-mono text-xs text-steel-600">{projects.length} in total</span>
          </div>
          <ul className="@container">
            {index.map((project, position) => {
              const figure = headline(project);
              return (
                <li
                  key={`${project.clientName}-${project.location}`}
                  className="reveal grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-5 transition-colors duration-300 hover:bg-white sm:grid-cols-[9rem_minmax(0,1fr)_7.5rem] sm:gap-8 sm:px-4 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1.5fr)_7.5rem] @max-xs:grid-cols-[6.5rem_minmax(0,1fr)] @max-xs:gap-y-1.5"
                  style={revealDelay(position * 70)}
                >
                  {project.clientSlug ? (
                    <LogoChip
                      slug={project.clientSlug}
                      className="h-11 w-26 border border-line sm:w-32 @max-xs:row-span-2"
                    />
                  ) : (
                    <span />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-pretty wrap-break-word text-ink-950">
                      {project.clientName}
                    </p>
                    <p className="mt-0.5">
                      <Location location={project.location} />
                    </p>
                  </div>
                  <p className="hidden text-sm leading-relaxed text-pretty text-steel-700 md:block">
                    {project.summary}.
                  </p>
                  <p className="text-right @max-xs:col-start-2 @max-xs:text-left">
                    {figure ? (
                      <>
                        <span className="font-display text-[1.65rem] leading-none font-semibold text-ink-950 font-stretch-112%">
                          {figure.value}
                        </span>{" "}
                        <span className="font-mono text-[0.62rem] tracking-[0.14em] text-brand-700 uppercase">
                          {figure.unit}
                        </span>
                      </>
                    ) : (
                      <span className="inline-block font-mono text-[0.62rem] tracking-[0.14em] text-brand-700 uppercase max-sm:w-min @max-xs:w-auto">
                        Energy upgrade
                      </span>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
