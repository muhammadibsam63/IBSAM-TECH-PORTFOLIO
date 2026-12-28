"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { focalToPosition } from "@/lib/images";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";
import { PORTRAIT_CUTOUT } from "@/lib/portrait-cutout";
import type { JourneyItem } from "@/lib/queries";
import type { CertificateRecord } from "@/lib/certificates";

function BioWords({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((word, index, list) => (
        <span key={`${word}-${index}`} data-about-word className="inline-block">
          {word}
          {index < list.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </>
  );
}

/**
 * The profile block: editorial copy, the original portrait (CSS crop only),
 * animated real stats, education and a concise certificate index.
 */
export default function AboutEducation({
  journey,
  certificates: _certificates,
  location,
  availabilityText,
  stats: _stats,
  cvPath,
  portrait,
  portraitFocus,
}: {
  journey: JourneyItem[];
  certificates: CertificateRecord[];
  location: string;
  availabilityText: string;
  stats: { value: string; label: string }[];
  cvPath: string;
  portrait: string | null;
  portraitFocus?: string;
}) {
  void _certificates;
  void _stats;
  const root = useRef<HTMLElement>(null);
  const education = journey
    .filter((item) => ["Education", "Training"].includes(item.category))
    .slice(0, 3);
  const bio = "Karachi-based. React + Next.js front. Node + real databases back.";

  useEffect(() => {
    const section = root.current;
    if (!section || prefersReducedMotion()) return;
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !root.current) return;
      ctx = gsap.context(() => {
        const enter = { trigger: section, start: "top 72%", once: true };

        gsap
          .timeline({ defaults: { ease: "expo.out" }, scrollTrigger: enter })
          .from("[data-about-eyebrow]", { x: -22, autoAlpha: 0, duration: 0.7 }, 0)
          .from(
            "[data-about-heading]",
            { yPercent: 112, autoAlpha: 0, duration: 1.05, stagger: 0.08 },
            0.05,
          )
          .from("[data-about-cta] > *", { y: 20, autoAlpha: 0, duration: 0.75, stagger: 0.08 }, 0.35);

        // Editorial body copy brightens as it scrolls through the viewport.
        gsap.fromTo(
          "[data-about-word]",
          { opacity: 0.28 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.04,
            scrollTrigger: {
              trigger: "[data-about-copy]",
              start: "top 84%",
              end: "bottom 64%",
              scrub: 0.4,
            },
          },
        );

        // Portrait clip reveal + controlled parallax (CSS-only crop).
        gsap.fromTo(
          "[data-about-portrait]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.25,
            ease: "expo.inOut",
            scrollTrigger: { trigger: "[data-about-portrait-wrap]", start: "top 84%", once: true },
          },
        );
        gsap.to("[data-about-portrait-img]", {
          yPercent: -2,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-about-portrait-wrap]",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });

        gsap.from("[data-about-edu] > li", {
          y: 30,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-about-edu]", start: "top 84%", once: true },
        });

      }, section);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id="about"
      className="relative overflow-hidden border-y border-line bg-bg-soft py-14 md:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-fine opacity-[0.13]" />
      <p aria-hidden data-giant-word className="pointer-events-none absolute -top-[2vw] right-0 select-none whitespace-nowrap font-display text-[19vw] font-bold leading-none tracking-[-0.06em] text-outline opacity-[0.05]">ABOUT</p>
      <div
        aria-hidden
        className="ambient-drift pointer-events-none absolute -right-40 top-10 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.2),transparent_66%)] blur-3xl"
      />

      <div className="shell relative grid gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-20">
        {/* Profile */}
        <div>
          <p data-about-eyebrow className="eyebrow">
            About <span className="text-accent">/ 01</span>
          </p>
          <h2 className="display mt-5 text-[clamp(1.95rem,8.6vw,5.3rem)] leading-[0.88]">
            <span className="block overflow-hidden pb-1">
              <span data-about-heading className="block">
                MUHAMMAD
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span data-about-heading className="aurora-text block">
                IBSAM<span className="text-ink">.</span>
              </span>
            </span>
          </h2>

          <div className="mt-8 grid gap-6 sm:grid-cols-[150px_1fr] sm:items-start lg:grid-cols-[170px_1fr]">
            <div data-about-portrait-wrap data-tilt className="relative w-[150px] sm:w-full">
              <div
                data-about-portrait
                className="relative aspect-[3/4] w-full overflow-hidden border border-line-strong bg-surface-2"
              >
                <div data-about-portrait-img className={portrait?.startsWith("/images/portrait.") ? "absolute inset-x-2 bottom-0 top-3" : "absolute -inset-y-[7%] inset-x-0"}>
                  <SafeImage
                    src={portrait?.startsWith("/images/portrait.") ? PORTRAIT_CUTOUT : portrait}
                    alt="Portrait of Muhammad Ibsam"
                    fill
                    sizes="170px"
                    className={portrait?.startsWith("/images/portrait.") ? "object-contain object-bottom" : "scale-[1.06] object-cover"}
                    style={{ objectPosition: portrait?.startsWith("/images/portrait.") ? "50% 100%" : focalToPosition(portraitFocus ?? "center") }}
                    fallbackLabel="Portrait"
                  />
                </div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgba(18,8,2,0.65))]"
                />
              </div>
              <span
                aria-hidden
                className="absolute -bottom-2 -right-2 hidden h-16 w-16 border-b border-r border-accent/50 sm:block"
              />
            </div>

            <div>
              <p
                data-about-copy
                className="max-w-[46ch] text-[15px] leading-relaxed text-silver/90"
              >
                <BioWords text={bio} />
              </p>

              <div data-about-cta className="mt-7 flex flex-wrap gap-3">
                <Link href="#contact" className="btn btn-accent group h-[46px] px-5 text-[11px]">
                  Contact
                  <i
                    className="fa-solid fa-arrow-up-right-from-square text-[10px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <a href={cvPath} download className="btn btn-ghost h-[46px] px-5 text-[11px]">
                  <i className="fa-solid fa-download text-[10px]" aria-hidden />
                  CV
                </a>
              </div>
            </div>
          </div>


          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            <span className="inline-flex items-center gap-2">
              <i className="fa-solid fa-location-dot text-[10px] text-accent" aria-hidden />
              {location}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              {availabilityText}
            </span>
          </p>
        </div>

        {/* Education and credentials */}
        <div className="lg:pt-9">
          <div>
            <p className="eyebrow">Education</p>
            <ul data-about-edu className="mt-6 border-t border-line">
              {education.map((item) => (
                <li key={item.id} className="group border-b border-line py-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
                      {item.period || "Milestone"}
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[clamp(1.15rem,1.9vw,1.45rem)] leading-tight tracking-[-0.025em] text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                    {item.organisation}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <a href="#certificates" data-magnetic className="mt-10 inline-flex min-h-11 items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
            Certificates
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/50"><i className="fa-solid fa-arrow-down text-[10px]" aria-hidden /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
