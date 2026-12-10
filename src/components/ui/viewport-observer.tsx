"use client";

import { useEffect } from "react";

import { observeElements } from "@/lib/elements";

export function ViewportObserver() {
  useEffect(() => {
    const stopReveal = observeElements(
      ".reveal:not(.is-revealed)",
      { rootMargin: "0px 0px 12% 0px" },
      (entry, observer) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      },
    );
    const stopPause = observeElements(
      "main > section, body > footer",
      { rootMargin: "50% 0px" },
      (entry) => entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting),
    );
    document.documentElement.classList.add("reveal-ready");

    return () => {
      stopReveal();
      stopPause();
    };
  }, []);

  return null;
}
