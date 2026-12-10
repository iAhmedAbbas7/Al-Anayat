import Link from "next/link";
import { Fragment } from "react";

import { Eyebrow, GradientText } from "@/components/ui/primitives";
import { routes } from "@/content/routes";
import { cn } from "@/lib/cn";
import { heroDelay } from "@/lib/motion";

interface Crumb {
  readonly label: string;
  readonly href?: string;
}

export function HeroBreadcrumbs({
  trail,
  compact = false,
}: {
  trail: readonly Crumb[];
  compact?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb" style={heroDelay(0)} className="hero-in">
      <ol className="flex items-center gap-2.5 font-mono text-[0.68rem] tracking-[0.16em] text-steel-500 uppercase">
        <li>
          <Link href={routes.home} className="transition-colors hover:text-white">
            Home
          </Link>
        </li>
        {trail.map((crumb) => (
          <Fragment key={crumb.label}>
            <li
              aria-hidden
              className={cn("text-steel-700", compact && !crumb.href && "hidden sm:block")}
            >
              /
            </li>
            {crumb.href ? (
              <li>
                <Link href={crumb.href} className="transition-colors hover:text-white">
                  {crumb.label}
                </Link>
              </li>
            ) : (
              <li
                aria-current="page"
                className={cn("text-steel-300", compact && "hidden min-w-0 truncate sm:block")}
              >
                {crumb.label}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

export function HeroTitle({
  id,
  kicker,
  title,
  highlight,
  delay = 60,
}: {
  id: string;
  kicker: string;
  title: string;
  highlight: string;
  delay?: number;
}) {
  return (
    <>
      <div style={heroDelay(delay)} className="hero-in">
        <Eyebrow tone="dark">{kicker}</Eyebrow>
      </div>
      <h1 id={id} style={heroDelay(delay + 80)} className="hero-in mt-6 type-hero text-balance">
        {title} <GradientText>{highlight}</GradientText>
      </h1>
    </>
  );
}
