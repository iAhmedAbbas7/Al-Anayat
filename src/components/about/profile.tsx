import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import mark from "@/assets/images/brand/logo-mark.webp";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitWords, type WordSegment } from "@/components/ui/split-words";
import { disciplines, profile } from "@/content/about";
import { catalogue } from "@/content/catalogue";
import { products } from "@/content/products";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

const STATEMENT: readonly WordSegment[] = [
  { text: "Four disciplines of air," },
  { text: "under one roof.", className: "text-brand-600" },
];

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

/**
 * Who the company is: its own introduction, beside a title block, the panel in the corner of an
 * engineering drawing that names the job. Here it names the company: who, since when, where, what
 * it does and for whom.
 */
export function Profile() {
  return (
    <section
      id="about-profile"
      aria-labelledby="about-profile-title"
      className="scroll-mt-16 bg-white py-20 sm:py-24 lg:py-32"
    >
      <Container className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-6 lg:pr-4 xl:col-span-7 xl:pr-12">
          <Eyebrow className="reveal">Company profile</Eyebrow>
          <h2
            id="about-profile-title"
            className="reveal reveal-words mt-6 type-h2 text-balance text-ink-950"
          >
            <SplitWords segments={STATEMENT} />
          </h2>
          {profile.paragraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={cn(
                "reveal max-w-2xl type-lead text-pretty text-steel-700",
                index === 0 ? "mt-8" : "mt-5",
              )}
              style={delay(140 + index * 90)}
            >
              {paragraph}
            </p>
          ))}
        </div>

        <TitleBlock className="lg:col-span-6 xl:col-span-5" />
      </Container>
    </section>
  );
}

/** The company's particulars, laid out like a drawing's title block: labelled cells on a hairline grid. */
function TitleBlock({ className }: { className?: string }) {
  const [head, branch] = site.offices;
  return (
    <div className={cn("reveal", className)} style={delay(200)}>
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[0_40px_90px_-60px_rgb(5_10_18/0.45)]">
        <div className="flex items-center justify-between gap-4 border-b border-line bg-canvas px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Image src={mark} alt="" sizes="48px" className="h-8 w-auto shrink-0" />
            <span className="truncate text-sm font-semibold text-ink-950">{site.groupName}</span>
          </div>
          {/* The section's own eyebrow says as much on a phone, where the group's name needs the room. */}
          <span className="hidden shrink-0 font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase sm:inline">
            Company profile
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-px bg-line">
          <Cell label="Company" wide>
            {site.legalName}
          </Cell>
          <Cell label="Established">
            <span className="block font-display text-[clamp(2.4rem,1.9rem+1.4vw,3.1rem)] leading-none font-semibold tracking-[-0.04em] [font-stretch:116%]">
              {site.foundingYear}
            </span>
          </Cell>
          <Cell label="Motto">
            <span className="block font-display text-[clamp(1.3rem,1.15rem+0.5vw,1.6rem)] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
              {site.tagline}
            </span>
          </Cell>
          <Cell label="Head office">
            {head.city}, {head.region}
          </Cell>
          <Cell label="Office">
            {branch.city}, {branch.region}
          </Cell>
          <Cell label="Disciplines" wide>
            {/* Two columns from a small tablet up, the second on the line of the cells above. */}
            <ul className="grid grid-cols-1 gap-y-1.5 sm:grid-cols-2 sm:gap-x-14">
              {disciplines.map((discipline) => (
                <li key={discipline}>{discipline}</li>
              ))}
            </ul>
          </Cell>
          <Cell label="Industries" wide>
            Textiles, power houses, paper mills and tyre manufacturing
          </Cell>
          <Cell label="Range">
            {products.length} products in {catalogue.length} families
          </Cell>
          <Cell label="Reference projects">{projects.length}</Cell>
        </dl>
      </div>
    </div>
  );
}

function Cell({
  label,
  wide = false,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("bg-white px-5 py-4.5 sm:px-7 sm:py-5", wide && "col-span-2")}>
      <dt className="font-mono text-[0.6rem] tracking-[0.16em] text-steel-500 uppercase">
        {label}
      </dt>
      <dd className="mt-2 text-[0.95rem] leading-snug font-semibold text-pretty text-ink-950">
        {children}
      </dd>
    </div>
  );
}
