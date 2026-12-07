import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("mx-auto w-full max-w-344 px-5 sm:px-8 lg:px-12", className)} {...props} />
  );
}

type Tone = "light" | "dark";

export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 type-eyebrow",
        tone === "dark" ? "text-brand-300" : "text-brand-700",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rotate-45 bg-current" />
      {children}
    </p>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  tone = "light",
  align = "start",
  className,
}: {
  /** Used as the target of the section's `aria-labelledby`. */
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "reveal flex max-w-3xl flex-col gap-5",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className={cn("type-h2 text-balance", tone === "dark" ? "text-white" : "text-ink-950")}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "max-w-2xl type-lead text-pretty",
            tone === "dark" ? "text-steel-300" : "text-steel-700",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

const buttonVariants = {
  primary:
    "bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_10px_30px_-10px_rgb(24_152_208/0.7)] hover:bg-brand-700",
  outlineDark:
    "border border-white/20 bg-white/5 text-white backdrop-blur hover:border-white/40 hover:bg-white/10",
  outlineLight:
    "border border-ink-900/15 bg-white text-ink-950 hover:border-ink-900/30 hover:bg-steel-50",
  whatsapp: "bg-[#1f9d55] text-white hover:bg-[#17864a]",
} as const;

const buttonSizes = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[0.95rem]",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

/** Classes for anything drawn as a button: links (see ButtonLink) and real <button>s alike. */
export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "group/button inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out-expo active:scale-[0.98]",
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

/**
 * A link styled as a button. Internal paths use next/link; tel:, mailto: and external URLs use <a>.
 */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  prefetch,
  className,
  children,
  ...props
}: Omit<ComponentProps<"a">, "href"> & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Internal links only: `true` loads the destination page itself ahead of the click. */
  prefetch?: boolean;
}) {
  const classes = buttonClass(variant, size, className);

  if (href.startsWith("/")) {
    return (
      <Link href={href} prefetch={prefetch} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
    </a>
  );
}

/** Small monospaced label used for specifications and tags. */
export function SpecChip({
  label,
  value,
  tone = "light",
  className,
}: {
  label?: string;
  value: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.7rem] leading-5 tracking-wide",
        tone === "dark"
          ? "border-white/10 bg-white/5 text-steel-200"
          : "border-line bg-white text-steel-700",
        className,
      )}
    >
      {label ? (
        <span className={cn("uppercase", tone === "dark" ? "text-brand-300" : "text-brand-700")}>
          {label}
        </span>
      ) : null}
      <span className="truncate">{value}</span>
    </span>
  );
}
