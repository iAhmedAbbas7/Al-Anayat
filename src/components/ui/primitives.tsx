import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { revealDelay } from "@/lib/motion";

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

export function SectionIntro({
  id,
  eyebrow,
  title,
  tone = "light",
  delay = 120,
  action,
  children,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  tone?: Tone;
  delay?: number;
  action?: ReactNode;
  children: ReactNode;
}) {
  const heading = (
    <SectionHeading id={id} eyebrow={eyebrow} title={title} tone={tone} className="lg:col-span-7" />
  );
  const text = tone === "dark" ? "text-steel-300" : "text-steel-700";
  const style = delay ? revealDelay(delay) : undefined;

  if (action) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
        {heading}
        <div
          className="reveal flex flex-col items-start gap-5 lg:col-span-5 lg:items-end lg:text-right"
          style={style}
        >
          <p className={cn("max-w-md text-pretty", text)}>{children}</p>
          {action}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
      {heading}
      <p
        className={cn("reveal max-w-xl type-lead text-pretty lg:col-span-5 lg:pb-1.5", text)}
        style={style}
      >
        {children}
      </p>
    </div>
  );
}

export function GradientText({ children }: { children: ReactNode }) {
  return (
    <span className="bg-linear-to-r from-brand-300 via-brand-400 to-brand-500 bg-clip-text text-transparent">
      {children}
    </span>
  );
}

const buttonVariants = {
  primary:
    "bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_10px_30px_-10px_rgb(24_152_208/0.7)] hover:bg-brand-700",
  outlineDark:
    "border border-white/20 bg-white/5 text-white backdrop-blur hover:border-white/40 hover:bg-white/10",
  outlineLight:
    "border border-ink-900/15 bg-white text-ink-950 hover:border-ink-900/30 hover:bg-steel-50",
  whatsapp: "bg-whatsapp-600 text-white hover:bg-whatsapp-700",
} as const;

const buttonSizes = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[0.95rem]",
} as const;

type ButtonVariant = keyof typeof buttonVariants;
type ButtonSize = keyof typeof buttonSizes;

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
