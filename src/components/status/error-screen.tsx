"use client";

import { ArrowLeft, RotateCw } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId } from "react";

import { ButtonLink, buttonClass } from "@/components/ui/primitives";
import { site } from "@/content/site";

import { StatusScreen, type StatusLink } from "./status-screen";

interface WayBack {
  readonly label: string;
  readonly href: string;
}

const HOME: WayBack = { label: "Back to home", href: "/" };
const PRODUCTS: WayBack = { label: "Browse products", href: "/products" };

const CHANNELS: readonly StatusLink[] = [
  {
    label: `Call ${site.phones[0].label.toLowerCase()}`,
    description: site.phones[0].display,
    href: site.phones[0].href,
  },
  { label: "WhatsApp", description: "Message our engineers", href: site.whatsapp.href },
  { label: "Email", description: site.emails[0].address, href: `mailto:${site.emails[0].address}` },
];

/** The hash Next.js gives an error thrown on the server; it matches the entry in the server logs. */
function digestOf(error: unknown): string | undefined {
  if (error instanceof Error && "digest" in error && typeof error.digest === "string")
    return error.digest;
  return undefined;
}

/**
 * The screen for a page that failed (the error boundaries): the duct run with its damper shut. Try
 * again re-renders the failed part; the way back never points at the page that failed, and the
 * channels below reach a person. A server error's reference goes in the lead and the title block.
 */
export function ErrorScreen({
  error,
  retry,
  subject = "This page",
  back,
  hard = false,
}: {
  error: unknown;
  retry: () => void;
  /** What failed, as the headline names it. */
  subject?: string;
  /** The section's own index, offered before home. */
  back?: WayBack;
  /** Leave with a full page load (the global boundary: the app shell itself failed). */
  hard?: boolean;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const id = useId();
  const pathname = usePathname();
  const digest = digestOf(error);
  const way = [back, HOME, PRODUCTS].find((link) => link !== undefined && link.href !== pathname);

  return (
    <StatusScreen
      id={id}
      eyebrow="Something went wrong"
      title={subject}
      highlight="hit a fault."
      lead={
        <>
          Something failed while it was loading. Trying again usually clears it; if it doesn&apos;t,
          call or message us
          {digest ? (
            <>
              {" "}
              and quote reference{" "}
              <span className="font-mono text-[0.9em] text-white">{digest}</span>
            </>
          ) : null}
          .
        </>
      }
      actions={
        <>
          <button type="button" onClick={() => retry()} className={buttonClass("primary", "lg")}>
            <RotateCw
              aria-hidden
              className="size-4 transition-transform duration-500 ease-out-expo group-hover/button:rotate-180"
            />
            Try again
          </button>
          {way ? (
            hard ? (
              // A full page load: the client router is part of what failed.
              <a href={way.href} className={buttonClass("outlineDark", "lg")}>
                <ArrowLeft aria-hidden className="size-4" />
                {way.label}
              </a>
            ) : (
              <ButtonLink href={way.href} variant="outlineDark" size="lg">
                <ArrowLeft aria-hidden className="size-4" />
                {way.label}
              </ButtonLink>
            )
          ) : null}
        </>
      }
      links={CHANNELS}
      linksLabel="Or reach us directly"
      drawing="fault"
      sheet={{ number: "AA-500", title: "Page error", status: digest ? `Ref ${digest}` : "Fault" }}
    />
  );
}
