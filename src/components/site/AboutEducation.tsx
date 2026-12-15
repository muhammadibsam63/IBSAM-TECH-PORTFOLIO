"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { focalToPosition } from "@/lib/images";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";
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
  certificates,
  location,
  availabilityText,
  stats,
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
  const root = useRef<HTMLElement>(null);
  const education = journey
    .filter((item) => ["Education", "Training"].includes(item.category))
    .slice(0, 3);
  const bio =
    "Full-stack developer from Karachi. I build clear interfaces with React and Next.js, and back them with Node.js and real databases.";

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
          .from("[data-about-cta] > *", { y: 20, autoAlpha: 0, duration: 0.75, stagger: 0.08 }, 0.35)
          .from(
            "[data-about-stat]",
            { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.07 },
            0.42,
          );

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
          yPercent: -7,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-about-portrait-wrap]",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });

        // Numeric stat transitions use the real values only.
        const statElements = gsap.utils.toArray<HTMLElement>("[data-stat-value]");
        statElements.forEach((el) => {
          const original = (el.dataset.statValue ?? el.textContent ?? "").trim();
          if (!/^\d+$/.test(original)) return;
          const endValue = Number(original);
          const padded = original.length > 1 && original.startsWith("0");
          const counter = { value: 0 };
          gsap.to(counter, {
            value: endValue,
            duration: 1.35,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onUpdate: () => {
              const printed = String(Math.round(counter.value));
              el.textContent = padded ? printed.padStart(original.length, "0") : printed;
            },
            onComplete: () => {
              el.textContent = original;
            },
          });
        });

        gsap.from("[data-about-edu] > li", {
          y: 30,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-about-edu]", start: "top 84%", once: true },
        });

        gsap.from("[data-about-certs] > *", {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-about-certs]", start: "top 88%", once: true },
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
      className="relative overflow-hidden border-y border-line bg-bg-soft py-20 md:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-fine opacity-[0.13]" />
      <div
        aria-hidden
        className="ambient-drift pointer-events-none absolute -right-40 top-10 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.2),transparent_66%)] blur-3xl"
      />

      <div className="shell relative grid gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-20">
        {/* Profile */}
        <div>
          <p data-about-eyebrow className="eyebrow">
            The profile <span className="text-accent">/ 01</span>
          </p>
          <h2 className="display mt-5 text-[clamp(2.8rem,6.4vw,5.3rem)] leading-[0.88]">
            <span className="block overflow-hidden pb-1">
              <span data-about-heading className="block">
                MUHAMMAD
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span data-about-heading className="block text-accent">
                IBSAM<span className="text-ink">.</span>
              </span>
            </span>
          </h2>

          <div className="mt-8 grid gap-6 sm:grid-cols-[150px_1fr] sm:items-start lg:grid-cols-[170px_1fr]">
            <div data-about-portrait-wrap className="relative w-[150px] sm:w-full">
              <div
                data-about-portrait
                className="relative aspect-[3/4] w-full overflow-hidden border border-line-strong bg-surface-2"
              >
                <div data-about-portrait-img className="absolute -inset-y-[7%] inset-x-0">
                  <SafeImage
                    src={portrait}
                    alt="Portrait of Muhammad Ibsam"
                    fill
                    sizes="170px"
                    className="scale-[1.06] object-cover"
                    style={{ objectPosition: focalToPosition(portraitFocus ?? "center") }}
                    fallbackLabel="Portrait"
                  />
                </div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgba(8,5,13,0.65))]"
                />
                <span className="absolute bottom-3 left-3 font-mono text-[8px] uppercase tracking-[0.2em] text-silver/80">
                  Original portrait
                </span>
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
                  Get in touch
                  <i
                    className="fa-solid fa-arrow-up-right-from-square text-[10px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <a href={cvPath} download className="btn btn-ghost h-[46px] px-5 text-[11px]">
                  <i className="fa-solid fa-download text-[10px]" aria-hidden />
                  Download CV
                </a>
              </div>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6">
            {stats.map(({ value, label }) => (
              <div key={label} data-about-stat>
                <dt className="sr-only">{label}</dt>
                <dd
                  data-stat-value
                  data-stat-original={value}
                  className="font-display text-[clamp(1.6rem,2.4vw,2.2rem)] leading-none text-ink tabular-nums"
                >
                  {value}
                </dd>
                <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                  {label}
                </p>
              </div>
            ))}
          </dl>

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
            <p className="eyebrow">Education &amp; training</p>
            <ul data-about-edu className="mt-6 border-t border-line">
              {education.map((item) => (
                <li key={item.id} className="border-b border-line py-5">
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

          <div className="mt-10">
            <div className="flex items-center justify-between gap-4">
              <p className="eyebrow">Certifications</p>
              <Link
                href="#certificates"
                className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-accent"
              >
                Open archive ↗
              </Link>
            </div>
            <div data-about-certs className="mt-5 grid gap-3 sm:grid-cols-2">
              {certificates.slice(0, 4).map((cert) => (
                <Link
                  key={cert.id}
                  href="#certificates"
                  className="group relative flex items-start justify-between gap-3 border border-line bg-bg/50 p-4 transition-colors hover:border-accent/50"
                >
                  <span className="min-w-0">
                    <span className="line-clamp-2 block font-display text-[13.5px] leading-snug text-ink">
                      {cert.title}
                    </span>
                    <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                      {cert.platform ? `${cert.issuer} / ${cert.platform}` : cert.issuer}
                    </span>
                  </span>
                  <i
                    className="fa-solid fa-arrow-up-right-from-square mt-1 shrink-0 text-[11px] text-accent/70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
