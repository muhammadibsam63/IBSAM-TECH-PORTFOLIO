"use client";

import { useEffect, useRef } from "react";
import ServicesAccordion from "./ServicesAccordion";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";
import type { ServiceRecord } from "@/lib/queries";

/** Services section with a distinct typographic reveal and row stagger. */
export default function ServicesSection({ services }: { services: ServiceRecord[] }) {
  const root = useRef<HTMLElement>(null);
  const list = services.slice(0, 6);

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
            scrollTrigger: { trigger: section, start: "top 74%", once: true },
          })
          .from("[data-services-eyebrow]", { x: -20, autoAlpha: 0, duration: 0.65 }, 0)
          .from(
            "[data-services-line]",
            { yPercent: 114, autoAlpha: 0, duration: 1.05, stagger: 0.09 },
            0.05,
          )
          .from("[data-services-copy]", { y: 22, autoAlpha: 0, duration: 0.8 }, 0.32)
          .from("[data-services-count]", { autoAlpha: 0, duration: 0.8 }, 0.38);

        gsap.from("[data-service-row]", {
          y: 34,
          autoAlpha: 0,
          duration: 0.85,
          stagger: 0.075,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-service-list]", start: "top 86%", once: true },
        });

        gsap.fromTo(
          "[data-services-rule]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: section,
              start: "top 72%",
              end: "bottom 72%",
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
      id="services"
      className="relative overflow-hidden bg-bg py-20 md:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.18),transparent_65%)] blur-2xl" />
        <div className="absolute inset-0 bg-grid-fine opacity-[0.08]" />
        <p className="pointer-events-none absolute -bottom-[4vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.075em] text-outline opacity-[0.035]">
          SERVICES
        </p>
      </div>

      <div className="shell relative">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              data-services-eyebrow
              className="eyebrow"
            >
              What I build <span className="text-accent">/ 02</span>
            </p>
            <h2 className="display mt-5 text-[clamp(2.4rem,5.8vw,5rem)] leading-[0.9]">
              <span className="block overflow-hidden pb-1">
                <span data-services-line className="block">
                  SERVICES, NOT
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-services-line className="block text-violet-gradient">
                  PROMISES.
                </span>
              </span>
            </h2>
          </div>

          <div className="flex flex-col gap-5 md:items-end md:pb-1">
            <p
              data-services-copy
              className="max-w-[34ch] text-[14px] leading-relaxed text-silver/70 md:text-right"
            >
              Design, build and ship — the work I do, without the noise. Open a
              row to see what each service includes.
            </p>
            <p
              data-services-count
              className="inline-flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.22em] text-muted"
            >
              <span className="inline-block h-1 w-1 rounded-full bg-accent" aria-hidden />
              {String(list.length).padStart(2, "0")} capabilities
            </p>
          </div>
        </div>

        <div data-service-list>
          <ServicesAccordion services={list} />
        </div>

        <div className="tech-ticker mt-12 py-4" aria-hidden>
          <div className="tech-ticker-track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 items-center gap-8 pr-8 font-mono text-[10px] uppercase tracking-[0.3em] text-silver/70"
              >
                {[
                  "React",
                  "Next.js",
                  "Node.js",
                  "MongoDB",
                  "TypeScript",
                  "Tailwind CSS",
                  "Express",
                  "PostgreSQL",
                  "GSAP",
                  "Three.js",
                ].map((tech) => (
                  <span key={tech} className="inline-flex shrink-0 items-center gap-8">
                    {tech}
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div
          aria-hidden
          data-services-rule
          className="mt-0 h-px w-full origin-left bg-[linear-gradient(90deg,rgba(185,154,239,0.5),rgba(113,57,184,0.18)_60%,transparent)]"
        />
      </div>
    </section>
  );
}
