"use client";

import { useEffect, useRef } from "react";
import ContactForm from "./ContactForm";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";

/** Contact section: editorial CTA reveal, SVG line draw and working actions. */
export default function ContactSection({
  email,
  phone,
  github,
  linkedin,
  instagram,
  location,
  availabilityText,
}: {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  instagram: string;
  location: string;
  availabilityText: string;
}) {
  const root = useRef<HTMLElement>(null);
  const socials = [
    { label: "GitHub", href: github, note: "Code and builds" },
    { label: "LinkedIn", href: linkedin, note: "Professional profile" },
    { label: "Instagram", href: instagram, note: "Behind the screens" },
  ].filter((social) => Boolean(social.href));

  useEffect(() => {
    const section = root.current;
    if (!section || prefersReducedMotion()) return;
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !root.current) return;
      ctx = gsap.context(() => {
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: section, start: "top 72%", once: true },
          })
          .from("[data-contact-eyebrow]", { x: -20, autoAlpha: 0, duration: 0.65 }, 0)
          .from(
            "[data-contact-line]",
            { yPercent: 114, autoAlpha: 0, duration: 1.05, stagger: 0.09 },
            0.05,
          )
          .from("[data-contact-copy]", { y: 22, autoAlpha: 0, duration: 0.8 }, 0.3)
          .from(
            "[data-contact-cta-item]",
            { y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.08 },
            0.38,
          )
          .from(
            "[data-contact-social]",
            { x: 24, autoAlpha: 0, duration: 0.75, stagger: 0.07 },
            0.36,
          )
          .from("[data-contact-details]", { y: 24, autoAlpha: 0, duration: 0.8 }, 0.56);

        gsap.fromTo(
          "[data-contact-draw]",
          { strokeDasharray: 1, strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 66%",
              end: "center 46%",
              scrub: 0.5,
            },
          },
        );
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
      id="contact"
      className="relative overflow-hidden border-t border-line bg-bg py-20 md:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_36%,rgba(53,20,90,0.58),transparent_58%),radial-gradient(circle_at_6%_90%,rgba(25,13,39,0.9),transparent_55%)]" />
        <div className="absolute inset-0 bg-grid-fine opacity-[0.11]" />
        <p className="pointer-events-none absolute -bottom-[5vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.075em] text-outline opacity-[0.04]">
          CONTACT
        </p>
      </div>

      <div className="shell relative">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line pb-6">
          <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-accent">
            <span className="relative flex h-1.5 w-1.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            {availabilityText}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            {location}
          </span>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          <div>
            <p data-contact-eyebrow className="eyebrow">
              Start a conversation <span className="text-accent">/ 06</span>
            </p>
            <h2 className="display mt-5 text-[clamp(2.8rem,7.6vw,6.6rem)] leading-[0.88]">
              <span className="block overflow-hidden pb-1">
                <span data-contact-line className="block">
                  LET&apos;S BUILD
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span
                  data-contact-line
                  className="editorial-italic block font-normal normal-case tracking-[-0.025em] text-accent"
                >
                  something.
                </span>
              </span>
            </h2>

            <svg
              viewBox="0 0 620 110"
              aria-hidden
              className="pointer-events-none mt-2 h-auto w-full max-w-[540px] overflow-visible"
            >
              <path
                data-contact-draw
                pathLength="1"
                d="M2 86 C96 12 184 106 282 54 C360 14 432 92 528 42 C560 26 588 26 616 38"
                fill="none"
                stroke="rgba(185,154,239,0.42)"
                strokeWidth="1"
              />
              <circle cx="2" cy="86" r="2.5" fill="#B99AEF" />
              <circle cx="616" cy="38" r="2.5" fill="#B99AEF" />
            </svg>

            <p
              data-contact-copy
              className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-silver/75"
            >
              Open to internships and entry-level full-stack roles. Have a
              project, a role or an idea? Tell me what you are building — I
              reply to every message.
            </p>

            <div
              data-contact-cta
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <span data-contact-cta-item className="inline-flex">
                <a href={`mailto:${email}`} className="btn btn-accent h-[50px] px-6 text-[11px]">
                  <i className="fa-solid fa-envelope text-[12px]" aria-hidden />
                  Email me
                </a>
              </span>
              <span data-contact-cta-item className="inline-flex">
                <a href={`tel:${phone}`} className="btn btn-ghost h-[50px] px-6 text-[11px]">
                  <i className="fa-solid fa-phone text-[12px]" aria-hidden />
                  Call
                </a>
              </span>
              <span data-contact-cta-item className="inline-flex">
                <a href="/cv/download" download className="btn btn-quiet h-[50px] px-4 text-[11px]">
                  <i className="fa-solid fa-download text-[10px]" aria-hidden />
                  Download CV
                </a>
              </span>
            </div>
          </div>

          <ul className="border-t border-line">
            {socials.map((social, index) => (
              <li key={social.label} data-contact-social className="border-b border-line">
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-center justify-between gap-4 py-4"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[9px] tracking-[0.18em] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[clamp(1.2rem,1.9vw,1.55rem)] leading-none text-ink transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-accent">
                        {social.label}
                      </span>
                      <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                        {social.note}
                      </span>
                    </span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
                    <i className="fa-solid fa-arrow-up-right-from-square text-[11px]" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
            <li data-contact-social className="py-4">
              <a
                href={`mailto:${email}`}
                className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-accent transition-colors hover:text-ink"
              >
                <i className="fa-solid fa-envelope text-[11px]" aria-hidden />
                {email}
              </a>
            </li>
          </ul>
        </div>

        <details data-contact-details className="group mt-12 max-w-3xl border-t border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink">
            <span>Or send a message</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-all duration-300 group-open:rotate-45 group-open:border-accent group-open:bg-accent group-open:text-bg">
              <i className="fa-solid fa-plus text-[10px]" aria-hidden />
            </span>
          </summary>
          <div className="pb-4">
            <ContactForm />
          </div>
        </details>
      </div>
    </section>
  );
}
