"use client";

import Image from "next/image";

import logo from "@/assets/images/brand/logo.webp";
import { ErrorScreen } from "@/components/status/error-screen";
import { site } from "@/content/site";

import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * Replaces the root layout when the layout itself fails, so it brings its own document, styles and
 * fonts: a bare header with the logo, then the error screen. Its links leave with a full page load.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body className="min-h-dvh bg-ink-950">
        <title>{`Something went wrong | ${site.name}`}</title>
        <header className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto flex h-18 max-w-344 items-center px-5 sm:px-8 lg:h-20 lg:px-12">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load: the app shell failed */}
            <a href="/" className="rounded-md" aria-label={`${site.name} — home`}>
              <Image
                src={logo}
                alt={site.name}
                className="h-8 w-auto sm:h-9 lg:h-10"
                sizes="240px"
                preload
              />
            </a>
          </div>
        </header>
        <main id="main">
          <ErrorScreen error={error} retry={retry} hard />
        </main>
      </body>
    </html>
  );
}
