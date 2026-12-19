"use client";

import { useEffect, useRef, useState } from "react";
import { LOADER_EVENT, loadGsap } from "@/lib/gsap-client";

const COUNT_DURATION = 1900;
const HOLD_AT_100 = 240;
const SESSION_KEY = "ibsam-loader-seen";

const TECH_ICONS = [
  { icon: "fa-brands fa-react", label: "React" },
  { icon: "fa-brands fa-js", label: "JavaScript" },
  { icon: "fa-brands fa-node-js", label: "Node.js" },
  { icon: "fa-brands fa-css3-alt", label: "CSS3" },
  { icon: "fa-brands fa-github", label: "GitHub" },
];

function phaseFor(value: number) {
  if (value < 45) return "Loading";
  if (value < 90) return "Preparing";
  if (value < 100) return "Finishing";
  return "Ready";
}

/**
 * Cinematic loading curtain.
 *
 * The counter runs one continuous eased sweep from 1 to exactly 100 over
 * ~1.9s (rAF, same float drives number, bar and ring, so nothing jumps
 * or stutters), holds briefly at 100, then lifts. When the
 * curtains start to lift it emits LOADER_EVENT, so the hero and navbar begin
 * their entrance under the curtain with no static flash.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);
  const barRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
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
      // (assigned to finishRef below so a click/keypress can skip)
      closed = true;
      setProgress(100);
      barRef.current?.style.setProperty("--progress", "100%");
      if (ringRef.current) ringRef.current.style.strokeDashoffset = "0";

      if (reduce) {
        signalStart();
        announceAndHide();
        return;
      }

      // Start the hero and navbar while the curtains are still lifting.
      signalStart();

      exitTimer = window.setTimeout(() => {
        if (cancelled || !element) return;
        loadGsap()
          .then(({ gsap }) => {
            if (cancelled || !element) return;
            const curtains = element.querySelectorAll("[data-curtain]");
            gsap
              .timeline({ onComplete: announceAndHide })
              .to(
                "[data-preloader-bg]",
                { autoAlpha: 0, duration: 0.5, ease: "power2.out" },
                0,
              )
              .to(
                "[data-preloader-line], [data-preloader-intro], [data-preloader-char], [data-preloader-icon], [data-preloader-bar]",
                {
                  autoAlpha: 0,
                  y: -22,
                  duration: 0.38,
                  stagger: 0.015,
                  ease: "power2.in",
                },
                0,
              )
              .to(
                curtains,
                {
                  yPercent: -100,
                  borderBottomLeftRadius: "40px",
                  borderBottomRightRadius: "40px",
                  duration: 0.95,
                  stagger: 0.08,
                  ease: "expo.inOut",
                },
                0.2,
              );
          })
          .catch(announceAndHide);
      }, 0);
    }

    // Full cinematic intro only on the first page view of a session;
    // repeat entries go straight to the content.
    let seenThisSession = false;
    try {
      seenThisSession = window.sessionStorage.getItem(SESSION_KEY) === "1";
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      seenThisSession = false;
    }

    if (reduce || seenThisSession) {
      signalStart();
      announceAndHide();
      return;
    }

    finishRef.current = finish;
    document.documentElement.classList.add("is-loading");

    // Choreographed intro on the curtain itself.
    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !root.current) return;
        ctx = gsap.context(() => {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          // Transform-only intro: the loader is fully readable from the first
          // paint, even before GSAP finishes loading.
          tl.from(
              "[data-preloader-line]",
              { y: -16, duration: 0.75, stagger: 0.08 },
              0.05,
            )
            .from(
              "[data-preloader-intro]",
              { y: 26, duration: 0.85, stagger: 0.07 },
              0.1,
            )
            .from(
              "[data-preloader-char]",
              { yPercent: 118, duration: 1.15, stagger: 0.12 },
              0.14,
            )
            .from(
              "[data-preloader-icon]",
              {
                scale: 0.4,
                duration: 0.6,
                stagger: 0.045,
                ease: "back.out(1.7)",
              },
              0.5,
            );
        }, element);
      })
      .catch(() => undefined);

    // One continuous eased sweep 1 -> 100. The same float value drives
    // the number, the progress bar and the badge ring every frame, so
    // all three move together with no jumps or stutter.
    let lastFrame = 0;
    let elapsed = 0;
    const tick = (now: number) => {
      if (!startedAt) {
        startedAt = now;
        lastFrame = now;
      }
      // Accumulate clamped frame time: if the main thread stalls (fonts,
      // images, GSAP), the count pauses briefly instead of jumping ahead,
      // so the sweep always increments smoothly frame by frame.
      elapsed += Math.min(now - lastFrame, 50);
      lastFrame = now;
      const t = Math.min(1, elapsed / COUNT_DURATION);
      // Half linear, half ease-in-out: gentle start/end, never stalls.
      const easeInOut = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const eased = t * 0.5 + easeInOut * 0.5;
      const value = 1 + 99 * eased;

      barRef.current?.style.setProperty("--progress", `${value.toFixed(2)}%`);
      if (ringRef.current) {
        const circumference = 2 * Math.PI * 46;
        ringRef.current.style.strokeDashoffset = String(
          circumference * (1 - value / 100),
        );
      }
      const shown = t >= 1 ? 100 : Math.max(1, Math.floor(value));
      setProgress((previous) => (previous === shown ? previous : shown));

      if (t >= 1) {
        exitTimer = window.setTimeout(finish, HOLD_AT_100);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    // Safety: never keep a visitor behind the curtain.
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
      className="preloader"
      role="progressbar"
      aria-label="Loading IBSAM TECH portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      onClick={() => finishRef.current?.()}
      title="Click or press Enter to skip"
    >
      {/* Three curtain panels that lift at the end. */}
      <div aria-hidden className="absolute inset-0 z-0 flex">
        <span data-curtain className="preloader-curtain h-full flex-1" />
        <span data-curtain className="preloader-curtain h-full flex-1" />
        <span data-curtain className="preloader-curtain h-full flex-1" />
      </div>

      {/* Ambient background layers */}
      <div
        data-preloader-bg
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(900px_640px_at_78%_28%,rgba(53,20,90,0.55),transparent_64%),radial-gradient(720px_540px_at_6%_92%,rgba(25,13,39,0.92),transparent_62%)]" />
        <div className="absolute inset-0 bg-grid opacity-[0.16]" />
        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-editorial text-[42vw] italic leading-none tracking-[-0.04em] text-outline opacity-[0.07]">
          ibsam
        </p>
        <div className="ambient-drift absolute right-[6%] top-[10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.35),transparent_66%)] blur-3xl" />
        <div className="absolute bottom-[4%] left-[-6%] h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(53,20,90,0.6),transparent_66%)] blur-3xl" />
        <span className="scan-line absolute inset-x-0 top-[36%] h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.35),transparent)]" />
        <span className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.45),transparent)]" />
        <span className="absolute left-[7%] top-0 hidden h-full w-px bg-[linear-gradient(180deg,transparent,rgba(185,154,239,0.12)_24%,rgba(185,154,239,0.12)_76%,transparent)] lg:block" />
        <span className="absolute right-[7%] top-0 hidden h-full w-px bg-[linear-gradient(180deg,transparent,rgba(185,154,239,0.1)_24%,rgba(185,154,239,0.1)_76%,transparent)] lg:block" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col">
        {/* Top bar */}
        <div data-preloader-line className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-6 w-px bg-accent" aria-hidden />
            <span className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink">
              IBSAM<span className="mx-px align-super text-[8px] text-accent">®</span>
              <span className="ml-1.5 font-mono text-[10px] font-normal uppercase tracking-[0.2em] text-muted">
                TECH
              </span>
            </span>
          </div>
          <span className="hero-pill !px-3 !py-1.5 !text-[8px]">
            <span
              className="h-1 w-1 rounded-full bg-accent shadow-[0_0_10px_rgba(185,154,239,0.9)]"
              aria-hidden
            />
            Portfolio 2026
          </span>
        </div>

        {/* Center stage */}
        <div className="relative flex flex-1 flex-col justify-center py-6">
          <p
            data-preloader-intro
            className="inline-flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.34em] text-silver/70"
          >
            <i className="fa-solid fa-asterisk text-[10px] text-accent" aria-hidden />
            Hello, I am
          </p>

          <h1 className="mt-5 font-display font-bold uppercase leading-[0.8] tracking-[-0.06em]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span
                data-preloader-char
                className="block w-fit bg-[linear-gradient(100deg,#F9F7FC_0%,#DAD4E5_26%,#B99AEF_64%,#7139B8_100%)] bg-clip-text pb-[0.06em] pl-1 font-editorial text-[clamp(2.5rem,5.6vw,5.2rem)] font-normal normal-case italic leading-[0.86] tracking-[-0.02em] text-transparent"
              >
                Muhammad
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span
                data-preloader-char
                className="block text-[clamp(4rem,12.5vw,13.5rem)] text-ink"
              >
                IBSAM<span className="text-accent">.</span>
              </span>
            </span>
          </h1>

          <p
            data-preloader-intro
            className="mt-5 font-editorial text-[clamp(1.15rem,2vw,1.6rem)] italic leading-none text-silver/70"
          >
            Engineering <span className="text-accent">digital</span> experiences
          </p>

          {/* Rotating circular badge */}
          <div className="relative mx-auto mt-6 h-[112px] w-[112px] shrink-0 sm:mt-8 sm:h-[180px] sm:w-[180px] lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:h-[258px] lg:w-[258px] lg:-translate-y-1/2">
            <div data-preloader-intro className="relative h-full w-full">
              <div
                aria-hidden
                className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.42),transparent_66%)] blur-2xl"
              />
              <svg
                viewBox="0 0 200 200"
                aria-hidden
                className="preloader-spin absolute inset-0 h-full w-full"
              >
                <defs>
                  <path
                    id="preloader-orbit"
                    d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
                  />
                </defs>
                <text
                  fill="rgba(185,154,239,0.85)"
                  fontFamily="var(--font-mono), monospace"
                  fontSize="8.4"
                  letterSpacing="3"
                >
                  <textPath href="#preloader-orbit" startOffset="0%">
                    FULL-STACK DEVELOPER • IBSAM TECH •
                  </textPath>
                </text>
              </svg>
              <svg
                viewBox="0 0 200 200"
                aria-hidden
                className="preloader-spin-reverse absolute inset-[14%] h-[72%] w-[72%]"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="92"
                  fill="none"
                  stroke="rgba(185,154,239,0.32)"
                  strokeWidth="1"
                  strokeDasharray="2 7"
                />
              </svg>
              <svg
                viewBox="0 0 100 100"
                aria-hidden
                className="absolute inset-[19%] h-[62%] w-[62%] -rotate-90"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="rgba(185,154,239,0.16)"
                  strokeWidth="2.5"
                />
                <circle
                  ref={ringRef}
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#B99AEF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 46}
                  strokeDashoffset={2 * Math.PI * 46 * 0.99}
                  style={{ filter: "drop-shadow(0 0 6px rgba(185,154,239,0.8))" }}
                />
              </svg>
              <div className="absolute inset-[29%] flex flex-col items-center justify-center rounded-full border border-accent/35 bg-[#100819]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_60px_-18px_rgba(113,57,184,0.8)] backdrop-blur">
                <i
                  className="fa-solid fa-code text-[clamp(1.1rem,1.9vw,1.5rem)] text-accent"
                  aria-hidden
                />
                <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.28em] text-muted">
                  IBSAM®
                </p>
              </div>
              <span
                aria-hidden
                className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_16px_rgba(185,154,239,0.95)]"
              />
            </div>
          </div>
        </div>

        {/* Progress block */}
        <div data-preloader-line className="relative">
          <div className="flex items-end justify-between gap-6">
            <div className="flex items-end gap-5">
              <p className="font-display text-[clamp(3rem,6.5vw,5.4rem)] font-semibold leading-[0.78] tracking-[-0.055em] text-ink tabular-nums">
                {String(progress).padStart(3, "0")}
                <span className="ml-1 align-top text-[0.28em] font-medium tracking-normal text-accent">
                  %
                </span>
              </p>
              <p className="inline-flex items-center gap-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                <i className="fa-solid fa-circle-notch fa-spin text-[10px]" aria-hidden />
                {phaseFor(progress)}
              </p>
            </div>

            <ul aria-hidden className="flex items-center gap-2 pb-1.5">
              {TECH_ICONS.map((item) => (
                <li
                  key={item.label}
                  data-preloader-icon
                  title={item.label}
                  className={`h-9 w-9 items-center justify-center rounded-full border border-accent/20 bg-white/[0.03] text-[13px] text-silver/85 ${
                    item.label === "CSS3" || item.label === "GitHub"
                      ? "hidden sm:flex"
                      : "flex"
                  }`}
                >
                  <i className={item.icon} />
                </li>
              ))}
            </ul>
          </div>

          <div
            ref={barRef}
            data-preloader-bar
            className="preloader-bar mt-5 w-full origin-left"
            style={{ ["--progress" as string]: "1%" }}
          >
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
