"use client";

import { FileText, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { routes } from "@/content/navigation";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/** Thumb-reach contact bar for phones, shown once the visitor scrolls past the hero. */
export function MobileActionBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const item = "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[0.7rem] font-medium";

  return (
    <nav
      aria-label="Quick contact"
      className={cn(
        "quick-bar fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex gap-1 rounded-2xl border border-white/10 bg-ink-950/90 p-1.5 text-white shadow-2xl backdrop-blur-xl transition-[translate,opacity] duration-500 ease-out-expo md:hidden",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[150%] opacity-0",
      )}
    >
      <a href={site.phones[0].href} className={cn(item, "hover:bg-white/10")} tabIndex={visible ? 0 : -1}>
        <Phone aria-hidden className="size-4.5 text-brand-300" />
        Call
      </a>
      <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer" className={cn(item, "hover:bg-white/10")} tabIndex={visible ? 0 : -1}>
        <MessageCircle aria-hidden className="size-4.5 text-[#4ade80]" />
        WhatsApp
      </a>
      <Link href={routes.quote} className={cn(item, "bg-brand-600")} tabIndex={visible ? 0 : -1}>
        <FileText aria-hidden className="size-4.5" />
        Get a quote
      </Link>
    </nav>
  );
}
