"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { focalToPosition } from "@/lib/images";
import { site } from "@/lib/content";
import { PORTRAIT_CUTOUT } from "@/lib/portrait-cutout";
import {
  LOADER_EVENT,
  loaderHasFinished,
  loadGsap,
  prefersReducedMotion,
} from "@/lib/gsap-client";

/**
 * Minimal, portrait-led hero (reference pattern, Muhammad's identity):
 * pure black, giant faint word behind a dominant centred portrait,
 * name left, short italic tagline right, huge role title bottom-right,
 * socials bottom-left, one short intro line in the bottom strip.
 * Stats live in a slim strip below the fold so the hero stays text-light.
 */

/** Aurora gradient sampled across a word so each letter carries one smooth step. */
function auroraCharColor(index: number, total: number) {
  const stops = [[245,158,11],[251,191,36],[217,119,6]];
  const t = total <= 1 ? 0 : index/(total-1);
  const seg = Math.min(1, Math.floor(t*2));
  const f = t*2-seg;
  const c = stops[seg].map((v,i)=>Math.round(v+(stops[seg+1][i]-v)*f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export default function Hero({
  availability,
  role,
  intro,
  portrait,
  portraitFocus,
  location,
  lines,
  metrics = [],
  socials,
}: {
  availability: string;
  role: string;
  intro: string;
  portrait: string | null;
  portraitFocus?: string;
  location?: string;
  lines?: string[];
  metrics?: { value: string; label: string }[];
  socials?: {
    github?: string;
    linkedin?: string;
    instagram?: string;
    email?: string;
    whatsapp?: string;
  };
}) {
  const root = useRef<HTMLElement>(null);
  const nameLines = lines && lines.length > 0 ? lines : ["MUHAMMAD", "IBSAM"];
  const firstName = nameLines[0] ?? "MUHAMMAD";
  const lastName = nameLines.slice(1).join(" ") || "IBSAM";
  // One short intro sentence only — the hero stays text-light.
  const isDefaultPortrait = Boolean(portrait?.startsWith("/images/portrait."));
  const heroPortrait = isDefaultPortrait ? PORTRAIT_CUTOUT : portrait;
  void intro;
  const shortIntro = "React · Next.js · Node · MongoDB";

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (prefersReducedMotion()) {
      element.dataset.heroReady = "true";
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let detach: (() => void) | null = null;
    let fallback = 0;
    let started = false;
    let cancelled = false;

    const start = () => {
      if (started || cancelled || !root.current) return;
      started = true;
      window.clearTimeout(fallback);
      loadGsap().then(({ gsap }) => {
        if (cancelled || !root.current) return;
        const scope = root.current;
        ctx = gsap.context(() => {
          const tl = gsap.timeline({
            defaults: { ease: "expo.out" },
            onComplete: () => {
              if (scope) scope.dataset.heroReady = "true";
            },
          });
          tl.fromTo("[data-hero-halo]",
              { autoAlpha: 0, scale: 0.55 },
              { autoAlpha: 1, scale: 1, duration: 1.9, ease: "power3.out" }, 0)
            .fromTo("[data-hero-word]",
              { autoAlpha: 0, scale: 1.12 },
              { autoAlpha: 1, scale: 1, duration: 1.9 }, 0)
            .from("[data-hero-word-char]",
              { yPercent: 46, autoAlpha: 0, rotateX: -72, transformOrigin: "50% 100%", duration: 1.25, stagger: 0.055 }, 0.05)
            .fromTo("[data-hero-portrait]",
              { autoAlpha: 0, y: 120, scale: 1.08, clipPath: "inset(100% 0% 0% 0%)" },
              { autoAlpha: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.65, ease: "power4.out" }, 0.22)
            .from("[data-hero-char]",
              { yPercent: 124, rotateX: -84, rotate: 5, transformOrigin: "50% 100%", duration: 1.05, stagger: 0.04, ease: "power4.out" }, 0.62)
            .fromTo("[data-hero-char]",
              { filter: "brightness(1)" },
              { filter: "brightness(1.9)", duration: 0.32, stagger: 0.04, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.08)
            .fromTo("[data-hero-name-line]",
              { scaleX: 0 }, { scaleX: 1, duration: 0.95, ease: "expo.out" }, 1.02)
            .from("[data-hero-reveal]",
              { y: 36, autoAlpha: 0, duration: 1, stagger: 0.1 }, 0.92)
            .from("[data-hero-tag-word]",
              { y: 22, autoAlpha: 0, filter: "blur(8px)", duration: 0.85, stagger: 0.07 }, 1.05)
            .from("[data-hero-badge]",
              { scale: 0.6, autoAlpha: 0, duration: 0.65, ease: "back.out(2.4)" }, 1.32)
            .from("[data-hero-role-line]",
              { yPercent: 118, skewY: 6, rotate: 2, duration: 1.25, stagger: 0.16, ease: "power4.out" }, 1.12)
            .from("[data-hero-social]",
              { y: 24, autoAlpha: 0, scale: 0.8, duration: 0.7, stagger: 0.12, ease: "back.out(1.9)" }, 1.5)
            .from("[data-hero-strip]",
              { y: 22, autoAlpha: 0, duration: 0.85 }, 1.55)
            .fromTo("[data-hero-scroll]",
              { autoAlpha: 0, y: -12 },
              { autoAlpha: 1, y: 0, duration: 0.65 }, 1.85)
            .add(() => {
              /* Ambient life after the intro: gentle portrait float + halo breath. */
              gsap.to("[data-hero-portrait-inner]", {
                y: -10, duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut",
                scrollTrigger: { trigger: scope, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
              });
              gsap.to("[data-hero-halo]", {
                scale: 1.07, autoAlpha: 0.82, duration: 3.8, yoyo: true, repeat: -1, ease: "sine.inOut",
                scrollTrigger: { trigger: scope, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
              });
            }, 2.05);
          /* Failsafe: never leave hero elements hidden. */
          window.setTimeout(() => {
            if (!cancelled && scope.dataset.heroReady !== "true") {
              tl.progress(1);
              scope.dataset.heroReady = "true";
            }
          }, 5200);
        }, scope);

        /* Giant word + portrait drift apart as the hero scrolls away. */
        loadGsap().then(({ gsap: g }) => {
          if (cancelled || !root.current) return;
          g.to("[data-hero-word]", {
            xPercent: -14,
            ease: "none",
            scrollTrigger: { trigger: scope, start: "top top", end: "bottom top", scrub: 0.6 },
          });
          g.to("[data-hero-portrait]", {
            yPercent: 9,
            scale: 1.05,
            ease: "none",
            scrollTrigger: { trigger: scope, start: "top top", end: "bottom top", scrub: 0.6 },
          });
        });

        if (window.matchMedia("(pointer: fine)").matches) {
          const word = scope.querySelector<HTMLElement>("[data-hero-word]");
          const frame = scope.querySelector<HTMLElement>("[data-hero-portrait]");
          if (word && frame) {
            const wordX = gsap.quickTo(word, "x", { duration: 1.4, ease: "power3.out" });
            const frameX = gsap.quickTo(frame, "x", { duration: 1.2, ease: "power3.out" });
            const frameY = gsap.quickTo(frame, "y", { duration: 1.2, ease: "power3.out" });
            const onMove = (event: MouseEvent) => {
              const nx = event.clientX / window.innerWidth - 0.5;
              const ny = event.clientY / window.innerHeight - 0.5;
              wordX(nx * 30);
              frameX(nx * -12);
              frameY(ny * -8);
            };
            window.addEventListener("mousemove", onMove, { passive: true });
            detach = () => window.removeEventListener("mousemove", onMove);
          }
        }
      });
    };

    const onLoaderDone = () => start();
    if (loaderHasFinished()) {
      start();
    } else {
      window.addEventListener(LOADER_EVENT, onLoaderDone, { once: true });
      fallback = window.setTimeout(start, 6500);
    }
    return () => {
      cancelled = true;
      window.removeEventListener(LOADER_EVENT, onLoaderDone);
      window.clearTimeout(fallback);
      detach?.();
      ctx?.revert();
    };
  }, []);

  return (
    <>
      <section
        ref={root}
        className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-black pt-[80px]"
      >
        {/* Giant faint word behind the portrait, cropped by the viewport */}
        <p
          aria-hidden
          data-hero-word
          className="pointer-events-none absolute left-1/2 top-[52%] -z-10 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display text-[21vw] font-bold uppercase leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_rgba(251,191,36,0.14)] lg:text-[19vw]"
        >
          {"Developer".split("").map((ch, i) => (
            <span key={i} data-hero-word-char className="inline-block">{ch}</span>
          ))}
        </p>
        {/* Aurora halo behind the portrait */}
        <div
          aria-hidden
          data-hero-halo
          className="pointer-events-none absolute left-1/2 top-[46%] -z-10 h-[72vmin] w-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_40%,rgba(245,158,11,0.34),transparent_55%),radial-gradient(circle_at_68%_62%,rgba(245,158,11,0.28),transparent_58%)] blur-2xl"
        />

        {/* Dominant centred portrait, blended into the black */}
        <div
          data-hero-portrait
          className="pointer-events-none absolute left-1/2 top-[196px] z-0 h-[50svh] w-[min(84vw,460px)] -translate-x-1/2 sm:top-[116px] sm:h-[60svh] lg:top-[52px] lg:h-[calc(100svh-140px)] lg:w-[min(42vw,600px)]"
        >
          <div data-hero-portrait-inner className={`${isDefaultPortrait ? "hero-portrait-cutout" : "hero-portrait-blend"} absolute inset-0`}>
            {isDefaultPortrait ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={heroPortrait ?? undefined}
                alt="Portrait of Muhammad Ibsam"
                className="absolute inset-0 h-full w-full object-contain"
                style={{ objectPosition: "50% 100%" }}
              />
            ) : (
            <SafeImage
              src={heroPortrait}
              alt="Portrait of Muhammad Ibsam"
              fill
              priority
              sizes="(min-width: 1024px) 44vw, 84vw"
              className="object-cover"
              style={{ objectPosition: isDefaultPortrait ? "50% 0%" : focalToPosition(portraitFocus ?? "50% 14%") }}
              fallbackLabel="Portrait"
            />
            )}
          </div>
          {/* Aurora grade so the photo sits in the aurora world */}
          {!isDefaultPortrait ? (
            <div
              aria-hidden
              className="hero-portrait-blend absolute inset-0 bg-[linear-gradient(180deg,rgba(69,26,3,0.16),transparent_38%,rgba(0,0,0,0.55)_92%)] mix-blend-multiply"
            />
          ) : null}
        </div>

        {/* Middle row: name left, tagline right */}
        <div className="shell relative z-10 flex flex-1 items-start justify-between gap-6 pt-6 lg:items-center lg:pt-0">
          <div data-hero-reveal className="min-w-0">
            <h1 aria-label={`${firstName} ${lastName}`} className="font-display text-[clamp(1.45rem,7.2vw,3.4rem)] font-bold uppercase leading-[0.95] tracking-[-0.03em]">
              <span aria-hidden className="inline-block overflow-hidden pb-1 align-bottom">
                {firstName.split("").map((ch, i) => (
                  <span key={i} data-hero-char className="inline-block" style={{ color: auroraCharColor(i, firstName.length) }}>{ch}</span>
                ))}
              </span>{" "}
              <span aria-hidden className="inline-block overflow-hidden pb-1 align-bottom">
                {lastName.split("").map((ch, i) => (
                  <span key={i} data-hero-char className="inline-block text-ink">{ch}</span>
                ))}
              </span>
            </h1>
            <span data-hero-name-line aria-hidden className="aurora-bg mt-3 block h-px w-[min(220px,60%)] origin-left" />
            <p className="mt-3 text-[13px] font-light tracking-wide text-silver/75 lg:text-sm">
              {role || "Full-Stack Developer"}
            </p>
            <p data-hero-badge className="mt-3 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-silver/60">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_rgba(251,191,36,0.9)]" aria-hidden />
              {availability}
            </p>
          </div>

          <p
            data-hero-reveal
            className="hidden max-w-[26ch] text-right font-editorial text-[clamp(1.05rem,1.7vw,1.45rem)] italic leading-snug text-silver/85 md:block"
          >
            {"Design that speaks.".split(" ").map((w, i) => (
              <span key={i} data-hero-tag-word className="inline-block">{w}&nbsp;</span>
            ))}
            <span className="mt-1 block font-sans text-[0.82em] font-light not-italic text-silver/60">
              {"Interfaces that convert.".split(" ").map((w, i) => (
                <span key={i} data-hero-tag-word className="inline-block">{w}&nbsp;</span>
              ))}
            </span>
          </p>
        </div>

        {/* Bottom row: socials left, huge role title right */}
        <div className="shell relative z-10 flex items-end justify-between gap-4 pb-6 lg:gap-6 lg:pb-9">
          <ul data-hero-reveal className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-7">
            {[
              { href: socials?.linkedin || site.linkedin, icon: "fa-brands fa-linkedin-in", label: "LinkedIn" },
              { href: socials?.github || site.github, icon: "fa-brands fa-github", label: "GitHub" },
            ].map((social) => (
              <li key={social.label} data-hero-social>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex min-h-11 items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-silver/85 transition-colors hover:text-ink"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/[0.06] text-[13px] text-ink transition-colors group-hover:bg-accent group-hover:text-black">
                    <i className={`${social.icon} fa-fw`} aria-hidden />
                  </span>
                  <span className="hidden min-[420px]:inline">{social.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <p
            data-hero-reveal
            className="text-right font-display text-[clamp(1.9rem,9vw,5.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.035em]"
          >
            <span className="block overflow-hidden pb-1"><span data-hero-role-line className="aurora-text block">Full-Stack</span></span>
            <span className="block overflow-hidden pb-1"><span data-hero-role-line className="block text-ink">Developer</span></span>
          </p>
        </div>

        {/* Scroll cue */}
        <div data-hero-scroll aria-hidden className="pointer-events-none absolute bottom-[118px] left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
          <span className="font-mono text-[8px] uppercase tracking-[0.34em] text-silver/55">Scroll</span>
          <span className="scroll-cue-line block h-10 w-px bg-gradient-to-b from-accent via-accent/50 to-transparent" />
          <i className="fa-solid fa-chevron-down scroll-cue-arrow text-[9px] text-accent" />
        </div>

        {/* Bottom strip: one short intro line + subtle actions */}
        <div data-hero-strip className="relative z-10 border-t border-white/10 bg-black/55 backdrop-blur-sm">
          <div className="shell flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-[72ch] text-[11px] font-light uppercase leading-relaxed tracking-[0.14em] text-silver/70 lg:text-xs">
              {shortIntro}
            </p>
            <div className="flex shrink-0 items-center gap-6 font-mono text-[10px] uppercase tracking-[0.22em]">
              <Link href="#projects" className="link-underline group inline-flex min-h-11 items-center gap-2 text-silver/85 transition-colors hover:text-accent">
                Explore work
                <i className="fa-solid fa-arrow-down text-[9px] text-accent transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
              </Link>
              <a href="/cv/download" download className="link-underline group inline-flex min-h-11 items-center gap-2 text-silver/85 transition-colors hover:text-accent">
                <i className="fa-solid fa-file-arrow-down text-[10px] text-accent" aria-hidden />
                CV
              </a>
              <span className="hidden items-center gap-2 text-silver/50 md:inline-flex">
                <i className="fa-solid fa-location-dot text-[10px] text-accent/80" aria-hidden />
                {location ?? site.location}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Slim stats strip below the fold */}
      {metrics.length > 0 ? (
        <div className="border-b border-line bg-black">
          <dl className="shell flex flex-wrap items-center gap-x-10 gap-y-3 py-5">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex items-baseline gap-2.5">
                <dd data-count-up className="font-display text-xl font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                  {metric.value}
                </dd>
                <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-silver/65">
                  {metric.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </>
  );
}
