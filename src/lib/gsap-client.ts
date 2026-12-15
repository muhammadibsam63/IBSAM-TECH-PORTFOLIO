"use client";

type GsapBundle = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

let cached: Promise<GsapBundle> | null = null;

/**
 * One shared GSAP + ScrollTrigger loader for browser components.
 * The plugin is registered once, so no component adds a duplicate copy.
 */
export function loadGsap(): Promise<GsapBundle> {
  if (!cached) {
    cached = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, triggerModule]) => {
        const gsap = gsapModule.gsap ?? gsapModule.default;
        const ScrollTrigger = triggerModule.ScrollTrigger ?? triggerModule.default;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      },
    );
  }
  return cached;
}

export const LOADER_EVENT = "ibsam:loader-done";

declare global {
  interface Window {
    __ibsamLoaderDone?: boolean;
  }
}

/** True when the visitor has asked for reduced motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** True when the preloader has finished its initial load. */
export function loaderHasFinished(): boolean {
  return typeof window !== "undefined" && window.__ibsamLoaderDone === true;
}
