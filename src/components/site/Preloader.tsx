"use client";

import { useEffect, useRef, useState } from "react";
import { LOADER_EVENT, loadGsap } from "@/lib/gsap-client";

const COUNT_DURATION = 1900;
const HOLD_AT_100 = 240;

/**
 * Minimal loading page: pure black, one huge percentage, a thin aurora-gradient
 * progress line, a letter-spaced tagline and a tiny credit line.
 *
 * The counter runs one continuous eased sweep from 1 to exactly 100 over
 * ~1.9s (rAF, the same float drives number and line, so nothing jumps),
 * holds briefly at 100, then lifts. On lift it emits LOADER_EVENT so the
 * hero and navbar begin their entrance under the curtain.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);
  const barRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const finishRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let closed = false;
    let cancelled = false;
    let frame = 0;
    let exitTimer = 0;
    let startedAt = 0;
    let ctx: { revert: () => void } | null = null;

    function announceAndHide() {
      if (cancelled) return;
      document.documentElement.classList.remove("is-loading");
      setDone(true);
    }

    function signalStart() {
      if (window.__ibsamLoaderDone) return;
      window.__ibsamLoaderDone = true;
      window.dispatchEvent(new CustomEvent(LOADER_EVENT));
    }

    function finish() {
      if (closed) return;
      closed = true;
      setProgress(100);
      barRef.current?.style.setProperty("--progress", "100%");

      if (reduce) {
        signalStart();
        announceAndHide();
        return;
      }

      signalStart();

      exitTimer = window.setTimeout(() => {
        if (cancelled || !element) return;
        loadGsap()
          .then(({ gsap }) => {
            if (cancelled || !element) return;
            const curtains = element.querySelectorAll("[data-curtain]");
            gsap
              .timeline({ onComplete: announceAndHide })
              .to("[data-preloader-percent]", { scale: 1.14, autoAlpha: 0, y: -34, duration: 0.55, ease: "power3.in" }, 0)
              .to("[data-preloader-fade]", { autoAlpha: 0, y: -20, duration: 0.4, stagger: 0.05, ease: "power2.in" }, 0.05)
              .fromTo("[data-curtain-line]", { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.7, ease: "expo.out" }, 0.1)
              .to(curtains, {
                  yPercent: -102,
                  skewY: -2.5,
                  borderBottomLeftRadius: "50% 6%",
                  borderBottomRightRadius: "50% 6%",
                  duration: 1.05,
                  stagger: 0.08,
                  ease: "expo.inOut",
                }, 0.32)
              .to("[data-curtain-line]", { autoAlpha: 0, duration: 0.3 }, 0.9);
          })
          .catch(announceAndHide);
      }, 0);
    }

    // The full 1 -> 100 count runs on every fresh page load / link open.
    // (Previously a sessionStorage flag skipped it after the first view,
    // flashing "1" and opening the portfolio immediately.)
    if (reduce) {
      signalStart();
      announceAndHide();
      return;
    }

    finishRef.current = finish;
    document.documentElement.classList.add("is-loading");

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !root.current) return;
        ctx = gsap.context(() => {
          gsap.from("[data-preloader-percent],[data-preloader-fade]", {
            y: 30,
            autoAlpha: 0,
            duration: 0.9,
            stagger: 0.09,
            ease: "expo.out",
          });
        }, element);
      })
      .catch(() => undefined);

    // One continuous eased sweep 1 -> 100. Frame time is clamped, so a
    // main-thread stall pauses the count briefly instead of jumping.
    let lastFrame = 0;
    let elapsed = 0;
    const tick = (now: number) => {
      if (!startedAt) {
        startedAt = now;
        lastFrame = now;
      }
      elapsed += Math.min(now - lastFrame, 50);
      lastFrame = now;
      const t = Math.min(1, elapsed / COUNT_DURATION);
      const easeInOut = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const eased = t * 0.5 + easeInOut * 0.5;
      const value = 1 + 99 * eased;

      barRef.current?.style.setProperty("--progress", `${value.toFixed(2)}%`);
      const shown = t >= 1 ? 100 : Math.max(1, Math.floor(value));
      setProgress((previous) => (previous === shown ? previous : shown));

      if (t >= 1) {
        exitTimer = window.setTimeout(finish, HOLD_AT_100);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    const escape = window.setTimeout(finish, 6000);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") finish();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      finishRef.current = null;
      window.clearTimeout(escape);
      window.clearTimeout(exitTimer);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.classList.remove("is-loading");
      ctx?.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      className="preloader !bg-black !p-0"
      role="progressbar"
      aria-label="Loading IBSAM TECH portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      onClick={() => finishRef.current?.()}
      title="Click or press Enter to skip"
    >
      {/* Black curtain panels that lift at the end. */}
      <div aria-hidden className="absolute inset-0 z-0 flex">
        <span data-curtain className="h-full flex-1 bg-black" />
        <span data-curtain className="h-full flex-1 bg-black" />
        <span data-curtain className="h-full flex-1 bg-black" />
      </div>

      {/* Centred minimal stack: number, line, tagline, credit. */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <p
          data-preloader-percent
          className="font-display text-[clamp(4.2rem,20vw,12.5rem)] font-bold leading-none tracking-[-0.04em] text-white tabular-nums"
        >
          {progress}
          <span className="aurora-text ml-2 align-baseline text-[0.32em] font-medium tracking-normal">
            %
          </span>
        </p>

        <div
          ref={barRef}
          data-preloader-fade
          aria-hidden
          className="relative mt-8 h-px w-[min(520px,72vw)] bg-white/15"
          style={{ ["--progress" as string]: "1%" }}
        >
          <span
            className="aurora-bg absolute inset-y-0 left-0 shadow-[0_0_14px_rgba(251,191,36,0.8)]"
            style={{ width: "var(--progress)" }}
          />
        </div>

        <p
          data-preloader-percent
          className="mt-8 font-mono text-[10px] uppercase tracking-[0.42em] text-silver/85 sm:text-[11px]"
        >
          Engineering digital experiences
        </p>
        <p
          data-preloader-percent
          className="mt-3 font-mono text-[9px] uppercase tracking-[0.3em] text-accent/80"
        >
          Muhammad Ibsam © 2026
        </p>
      </div>
      <span data-curtain-line aria-hidden className="aurora-bg absolute bottom-0 left-0 z-20 h-[3px] w-full origin-left scale-x-0 opacity-0 shadow-[0_0_24px_rgba(251,191,36,0.95)]" />
    </div>
  );
}
