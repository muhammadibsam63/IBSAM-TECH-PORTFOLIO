"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LOADER_EVENT, loadGsap } from "@/lib/gsap-client";

/**
 * Native scrolling — the browser owns the wheel and touch input, so there is
 * no smoothing delay or wheel hijacking.
 *
 * This helper resets the page on navigation and asks ScrollTrigger to
 * re-measure after paint, after fonts load, and after the preloader curtain
 * clears (pinned sections depend on accurate measurements).
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let triggers: { refresh: () => void } | null = null;

    const refresh = () => {
      if (cancelled || !triggers) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => triggers?.refresh());
    };

    loadGsap().then(({ ScrollTrigger }) => {
      if (cancelled) return;
      triggers = ScrollTrigger;
      refresh();
      document.fonts?.ready.then(refresh).catch(() => undefined);
      window.addEventListener("load", refresh, { once: true });
      window.addEventListener(LOADER_EVENT, refresh);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("load", refresh);
      window.removeEventListener(LOADER_EVENT, refresh);
    };
  }, [pathname]);

  return null;
}
