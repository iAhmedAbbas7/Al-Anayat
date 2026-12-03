"use client";

import { useEffect } from "react";

const SELECTOR = ".reveal";

/**
 * Reveals every `.reveal` element once it scrolls into view (see globals.css). Mounted once in the
 * root layout; a MutationObserver picks up elements rendered later (client navigation, tabs).
 */
export function RevealObserver() {
  useEffect(() => {
    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          intersection.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px 12% 0px", threshold: 0 },
    );

    const observeWithin = (scope: ParentNode) => {
      scope.querySelectorAll(SELECTOR).forEach((element) => {
        if (!element.classList.contains("is-revealed")) intersection.observe(element);
      });
    };

    observeWithin(document);
    document.documentElement.classList.add("reveal-ready");

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(SELECTOR)) intersection.observe(node);
          observeWithin(node);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      intersection.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
