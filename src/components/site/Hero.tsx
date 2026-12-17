"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import Signature from "./Signature";
import SafeImage from "@/components/ui/SafeImage";
import { focalToPosition } from "@/lib/images";
import { site } from "@/lib/content";
import {
  LOADER_EVENT,
  loaderHasFinished,
  loadGsap,
  prefersReducedMotion,
} from "@/lib/gsap-client";

const MARQUEE_ITEMS = [
  "Full-Stack Development",
  "React",
  "Next.js",
  "Node.js",
  "MongoDB",
  "GSAP",
  "TypeScript",
  "Tailwind CSS",
];

function IntroWords({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((word, index, list) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <span data-copy-word className="inline-block">
            {word}
            {index < list.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </>
  );
}

function HeroMarquee() {
  return (
    <div
      data-hero-marquee
      aria-hidden
      className="relative mt-4 overflow-hidden border-y border-line bg-[#0c0714]/80 py-3"
    >
      <span className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-bg to-transparent md:w-28" />
      <span className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-bg to-transparent md:w-28" />
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 items-center gap-9 pr-9 font-mono text-[9px] uppercase tracking-[0.28em] text-silver/65"
          >
            {MARQUEE_ITEMS.map((item) => (
              <span key={item} className="inline-flex shrink-0 items-center gap-9">
                {item}
                <span className="h-1 w-1 rounded-full bg-accent/70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Editorial hero: oversized identity type, original portrait, violet lighting
 * and a GSAP entrance that starts on the LOADER_EVENT signal, under the lifting
 * preloader curtain.
 *
 * The portrait file is never modified: it is positioned and cropped with CSS
 * only, using the focal point stored in the profile.
 */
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
  const hasMetrics = metrics.length > 0;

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

          // 1 — ambient background reveal
          tl.fromTo(
            "[data-hero-bg]",
            { opacity: 0, scale: 1.04 },
            { opacity: 1, scale: 1, duration: 1.4 },
            0,
          );

          // 2 — top strip and kicker
          tl.from("[data-hero-top]", { y: -16, autoAlpha: 0, duration: 0.7 }, 0.08)
            .from("[data-hero-kicker]", { x: -26, autoAlpha: 0, duration: 0.8 }, 0.14)
            .fromTo(
              "[data-hero-kicker-line]",
              { scaleX: 0 },
              { scaleX: 1, duration: 1, transformOrigin: "left center" },
              0.14,
            );

          // 3 — oversized name typography (character stagger)
          tl.from(
            "[data-hero-signature] .signature-char",
            { yPercent: 122, autoAlpha: 0, duration: 1.15, stagger: 0.022 },
            0.18,
          );

          // 4 — portrait clip-path reveal
          tl.fromTo(
            "[data-hero-frame]",
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.45, ease: "expo.inOut" },
            0.24,
          )
            .fromTo(
              "[data-hero-portrait-img]",
              { scale: 1.1 },
              { scale: 1, duration: 1.8 },
              0.24,
            )
            .from(
              "[data-hero-portrait-meta]",
              { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 },
              0.86,
            )
            .from(
              "[data-hero-badge]",
              { y: 20, autoAlpha: 0, duration: 0.8 },
              0.92,
            )
            .fromTo(
              "[data-hero-frame-line]",
              { scaleY: 0 },
              { scaleY: 1, duration: 1.1, transformOrigin: "top center" },
              0.5,
            );

          // 5 — developer title
          tl.from(
            "[data-hero-role-line]",
            { yPercent: 115, autoAlpha: 0, duration: 1, stagger: 0.08 },
            0.52,
          );

          // 6 — supporting description stagger
          tl.from(
            "[data-hero-copy] [data-copy-word]",
            { yPercent: 110, autoAlpha: 0, duration: 0.8, stagger: 0.016 },
            0.68,
          );

          // 7 — CTA entrance
          tl.from(
            "[data-hero-cta] > *",
            { y: 22, autoAlpha: 0, duration: 0.85, stagger: 0.08 },
            0.86,
          );

          // 8 — social links
          tl.from(
            "[data-hero-social] > *",
            { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.05 },
            0.98,
          );

          // 9 — decorative rules, metrics, scroll cue and marquee
          tl.fromTo(
            "[data-hero-line]",
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.15,
              stagger: 0.07,
              transformOrigin: "left center",
            },
            0.56,
          );

          if (hasMetrics) {
            tl.from(
              "[data-hero-stats] > *",
              { y: 14, autoAlpha: 0, duration: 0.65, stagger: 0.06 },
              1.0,
            );
          }
          tl.from("[data-hero-scroll]", { y: 14, autoAlpha: 0, duration: 0.65 }, 1.05)
            .fromTo(
              "[data-hero-marquee]",
              { y: 24, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.85 },
              1.08,
            );

          // 10 — subtle ambient loops (transform-only, never blocking input)
          gsap.to("[data-hero-aura]", {
            x: 26,
            y: -20,
            scale: 1.08,
            duration: 9,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
          });
          gsap.to("[data-hero-ring]", {
            rotate: 360,
            duration: 90,
            repeat: -1,
            ease: "none",
          });
          gsap.to("[data-hero-marker]", {
            opacity: 0.35,
            scale: 0.7,
            duration: 1.6,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
          });
        }, scope);

        // Pointer parallax — fine pointers only, never on touch screens.
        if (window.matchMedia("(pointer: fine)").matches) {
          const word = scope.querySelector<HTMLElement>("[data-hero-word]");
          const frame = scope.querySelector<HTMLElement>("[data-hero-frame]");
          if (word && frame) {
            const wordX = gsap.quickTo(word, "x", { duration: 1.3, ease: "power3.out" });
            const wordY = gsap.quickTo(word, "y", { duration: 1.3, ease: "power3.out" });
            const frameX = gsap.quickTo(frame, "x", { duration: 1.1, ease: "power3.out" });
            const frameY = gsap.quickTo(frame, "y", { duration: 1.1, ease: "power3.out" });
            const onMove = (event: MouseEvent) => {
              const nx = event.clientX / window.innerWidth - 0.5;
              const ny = event.clientY / window.innerHeight - 0.5;
              wordX(nx * 26);
              wordY(ny * 14);
              frameX(nx * -10);
              frameY(ny * -7);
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
      // Failsafe if the preloader event is ever missed.
      fallback = window.setTimeout(start, 6500);
    }

    return () => {
      cancelled = true;
      window.removeEventListener(LOADER_EVENT, onLoaderDone);
      window.clearTimeout(fallback);
      detach?.();
      ctx?.revert();
    };
  }, [hasMetrics]);

  return (
    <section
      ref={root}
      className="hero-editorial relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[92px] md:pt-[104px]"
    >
      {/* Ambient background, beams, fine grid and oversized outlined word */}
      <div data-hero-bg className="pointer-events-none absolute inset-0 -z-10">
        <div
          data-hero-aura
          className="hero-aura -right-32 top-[-10%] h-[720px] w-[720px] opacity-85"
        />
        <div className="hero-aura -left-48 bottom-[-22%] h-[600px] w-[600px] opacity-45" />
        <div className="absolute -top-[24%] right-[4%] h-[130%] w-[34%] rotate-[20deg] bg-[linear-gradient(180deg,rgba(185,154,239,0.14),transparent_66%)] blur-3xl" />
        <div className="absolute -top-[20%] left-[22%] h-[90%] w-px rotate-[20deg] bg-[linear-gradient(180deg,rgba(185,154,239,0.28),transparent_72%)] opacity-60" />
        <div className="absolute inset-0 bg-grid opacity-[0.26]" />
        <div className="absolute inset-x-0 top-[104px] hidden h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.18),transparent)] md:block" />
        <div className="absolute left-[8%] top-0 hidden h-full w-px bg-[linear-gradient(180deg,transparent,rgba(185,154,239,0.12)_22%,rgba(185,154,239,0.12)_78%,transparent)] lg:block" />
        <div className="absolute right-[8%] top-0 hidden h-full w-px bg-[linear-gradient(180deg,transparent,rgba(185,154,239,0.1)_22%,rgba(185,154,239,0.1)_78%,transparent)] lg:block" />
        <p
          aria-hidden
          data-hero-word
          className="absolute left-1/2 top-[46%] hidden w-full -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-center font-display text-[25vw] font-bold leading-none tracking-[-0.075em] text-outline opacity-[0.14] lg:block"
        >
          IBSAM
        </p>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
        <div className="hero-ring" data-hero-ring style={{ left: "4%", bottom: "14%", width: 180, height: 180 }} />
        <div className="hero-ring right-[42%] top-[18%] hidden h-[120px] w-[120px] opacity-60 lg:block" />
      </div>

      {/* Top strip */}
      <div className="shell flex items-center justify-between gap-4">
        <p data-hero-top className="hero-pill">
          <span className="relative flex h-1.5 w-1.5" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
            <span
              data-hero-marker
              className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_14px_rgba(185,154,239,0.9)]"
            />
          </span>
          {availability}
        </p>
        <p
          data-hero-top
          className="hidden font-mono text-[9px] uppercase tracking-[0.24em] text-muted sm:block"
        >
          {role} <span className="mx-2 text-accent/60">/</span> {location ?? site.location}
        </p>
      </div>

      <div className="shell flex flex-1 items-center">
        <div className="flex w-full flex-col gap-y-8 py-7 lg:grid lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:items-center lg:gap-x-12 lg:gap-y-8 lg:py-2">
          {/* Identity block */}
          <div className="order-1 min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:self-end">
            <div
              data-hero-kicker
              className="mb-4 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.26em] text-muted"
            >
              <span
                data-hero-kicker-line
                className="inline-block h-px w-10 bg-accent"
                aria-hidden
              />
              Muhammad Ibsam <span className="text-accent">/</span> Portfolio 2026
            </div>

            <h1 data-hero-signature className="min-w-0">
              <Signature lines={nameLines} size="xl" classNames="signature-hero" />
            </h1>
          </div>

          {/* Portrait stage — the original photograph, positioned with CSS only. */}
          <div className="relative order-3 mx-auto w-full max-w-[330px] sm:max-w-[360px] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:max-w-[392px] lg:self-center lg:justify-self-end">
            <span
              data-hero-post-label
              aria-hidden
              className="pointer-events-none absolute -left-5 top-6 hidden select-none font-display text-[5.6rem] font-semibold leading-none tracking-[-0.06em] text-outline opacity-60 sm:block"
            >
              01
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-4 -z-10 rotate-[2.4deg] border border-accent/20 bg-[linear-gradient(140deg,rgba(53,20,90,0.5),rgba(8,5,13,0)_62%)]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[32px] bg-[radial-gradient(circle_at_55%_40%,rgba(113,57,184,0.48),transparent_66%)] blur-3xl"
            />
            <span aria-hidden className="hero-corner hero-corner-tl hidden lg:block" />
            <span aria-hidden className="hero-corner hero-corner-br hidden lg:block" />
            <span
              aria-hidden
              data-hero-frame-line
              className="absolute -right-6 top-6 hidden h-[72%] w-px bg-[linear-gradient(180deg,rgba(185,154,239,0.65),transparent)] lg:block"
            />
            <span
              aria-hidden
              data-hero-frame-line
              className="absolute -right-6 top-6 hidden h-px w-8 bg-[rgba(185,154,239,0.65)] lg:block"
            />

            {/* Floating glass location card */}
            <div
              data-hero-badge
              className="absolute -left-5 top-20 z-20 hidden items-center gap-3 border border-accent/25 bg-[#0d0716]/85 px-4 py-3 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
                <i className="fa-solid fa-location-dot text-[11px]" aria-hidden />
              </span>
              <span>
                <span className="block font-mono text-[7px] uppercase tracking-[0.24em] text-muted">
                  Based in
                </span>
                <span className="mt-1 block font-display text-[13px] font-medium leading-none tracking-[-0.01em] text-ink">
                  {location ?? site.location}
                </span>
              </span>
            </div>

            <div data-hero-frame className="hero-portrait aspect-[3/4] w-full">
              <div data-hero-portrait-img className="absolute inset-0">
                <SafeImage
                  src={portrait}
                  alt="Portrait of Muhammad Ibsam"
                  fill
                  priority
                  sizes="(min-width: 1024px) 32vw, 90vw"
                  className="object-cover"
                  style={{ objectPosition: focalToPosition(portraitFocus ?? "center") }}
                  fallbackLabel="Portrait"
                />
              </div>

              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-4 sm:p-5">
                <div data-hero-portrait-meta>
                  <p className="font-mono text-[8px] uppercase tracking-[0.24em] text-accent">
                    Full-Stack Developer
                  </p>
                  <p className="mt-1.5 font-display text-[clamp(1.05rem,1.7vw,1.45rem)] leading-none text-ink">
                    Muhammad Ibsam
                  </p>
                </div>
                <div data-hero-portrait-meta className="text-right">
                  <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-silver/80">
                    Karachi, PK
                  </p>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                    Portrait / 2026
                  </p>
                </div>
              </div>
            </div>

            <p
              data-hero-portrait-meta
              className="mt-4 hidden items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.24em] text-muted lg:flex"
            >
              <span>IBSAM® TECH</span>
              <span className="inline-flex items-center gap-2 text-accent">
                <span className="inline-block h-px w-6 bg-accent" aria-hidden />
                Original portrait
              </span>
            </p>

            <span
              aria-hidden
              className="absolute -left-9 top-1/2 hidden -translate-y-1/2 -rotate-90 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.34em] text-muted/70 lg:block"
            >
              Portrait — 2026
            </span>
          </div>

          {/* Role, supporting copy, CTA and social links */}
          <div className="order-2 min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:self-start">
            <div
              data-hero-line
              className="mb-5 h-px w-full bg-[linear-gradient(90deg,rgba(185,154,239,0.42),rgba(185,154,239,0.08)_70%,transparent)]"
            />

            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-[auto_1fr] sm:items-start">
              <p className="font-display text-[clamp(1.75rem,3.2vw,2.95rem)] font-semibold uppercase leading-[0.9] tracking-[-0.045em] text-ink">
                <span className="block overflow-hidden pb-1">
                  <span data-hero-role-line className="block">
                    Full-Stack
                  </span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span data-hero-role-line className="block text-accent">
                    <span className="font-editorial font-normal normal-case italic tracking-normal">
                      Developer
                    </span>
                    <span className="text-ink">.</span>
                  </span>
                </span>
              </p>

              <div className="min-w-0 sm:border-l sm:border-line sm:pl-6">
                <p
                  data-hero-copy
                  className="max-w-[46ch] text-[14px] leading-relaxed text-silver/80 md:text-[15px]"
                >
                  <IntroWords text={intro} />
                </p>
                <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                  React <span className="text-accent/70">/</span> Next.js{" "}
                  <span className="text-accent/70">/</span> Node.js{" "}
                  <span className="text-accent/70">/</span> MongoDB
                </p>
              </div>
            </div>

            <div data-hero-cta className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link href="#projects" className="btn btn-accent group h-[52px] w-full px-6 text-[11px] sm:w-auto">
                Explore selected work
                <i
                  className="fa-solid fa-arrow-down text-[10px] transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden
                />
              </Link>
              <Link href="#contact" className="btn btn-ghost group h-[52px] w-full px-6 text-[11px] sm:w-auto">
                Start a conversation
                <i
                  className="fa-solid fa-arrow-right text-[10px] transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
              <a
                href="/cv/download"
                download
                className="group inline-flex h-[52px] items-center justify-center gap-2 px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-silver/85 transition-colors hover:text-accent sm:justify-start"
              >
                <i className="fa-solid fa-file-arrow-down text-[11px] text-accent" aria-hidden />
                Download CV
              </a>
            </div>

            <ul
              data-hero-social
              className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5"
            >
              {[
                { href: socials?.github || site.github, icon: "fa-brands fa-github", label: "GitHub" },
                { href: socials?.linkedin || site.linkedin, icon: "fa-brands fa-linkedin-in", label: "LinkedIn" },
                { href: socials?.instagram || site.instagram, icon: "fa-brands fa-instagram", label: "Instagram" },
                {
                  href: socials?.whatsapp
                    ? `https://wa.me/${socials.whatsapp.replace(/[^0-9]/g, "")}`
                    : site.whatsappUrl,
                  icon: "fa-brands fa-whatsapp",
                  label: "WhatsApp",
                },
                { href: `mailto:${socials?.email || site.email}`, icon: "fa-solid fa-envelope", label: "Email" },
              ].map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target={social.href.startsWith("http") ? "_blank" : undefined}
                    rel={social.href.startsWith("http") ? "noreferrer noopener" : undefined}
                    className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-[#0f0818]/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-silver/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:text-ink"
                  >
                    <i
                      className={`${social.icon} fa-fw text-[13px] text-accent transition-transform duration-300 group-hover:-translate-y-0.5`}
                      aria-hidden
                    />
                    {social.label}
                  </a>
                </li>
              ))}
              <li className="ml-auto hidden items-center gap-2 pl-2 font-mono text-[9px] uppercase tracking-[0.2em] text-silver/70 sm:inline-flex">
                <i className="fa-solid fa-location-dot text-[10px] text-accent" aria-hidden />
                {location ?? site.location}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Metrics strip + scroll cue */}
      <div className="shell mt-auto">
        <div
          data-hero-line
          className="h-px w-full bg-[linear-gradient(90deg,rgba(185,154,239,0.3),rgba(185,154,239,0.08)_70%,transparent)]"
        />
        <div
          data-hero-foot
          className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          {hasMetrics ? (
            <dl
              data-hero-stats
              className="grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-9"
            >
              {metrics.map((metric) => {
                const icon =
                  metric.label === "Live projects"
                    ? "fa-solid fa-layer-group"
                    : metric.label === "Hackathons"
                      ? "fa-solid fa-trophy"
                      : metric.label === "Training"
                        ? "fa-solid fa-graduation-cap"
                        : "fa-solid fa-certificate";
                return (
                  <div key={metric.label} className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/25 bg-accent/[0.07] text-accent"
                    >
                      <i className={`${icon} fa-fw text-[12px]`} />
                    </span>
                    <span className="flex flex-col">
                      <dd className="font-display text-[clamp(1.35rem,2vw,1.9rem)] font-semibold leading-none tracking-[-0.04em] text-ink">
                        {metric.value}
                      </dd>
                      <dt className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-silver/75">
                        {metric.label}
                      </dt>
                    </span>
                  </div>
                );
              })}
            </dl>
          ) : (
            <span aria-hidden />
          )}

          <Link
            data-hero-scroll
            href="#about"
            className="group inline-flex w-fit items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-silver transition-colors hover:text-accent"
          >
            Scroll to explore
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
              <i className="fa-solid fa-arrow-down text-[8px]" aria-hidden />
            </span>
          </Link>
        </div>
      </div>

      <HeroMarquee />
    </section>
  );
}
