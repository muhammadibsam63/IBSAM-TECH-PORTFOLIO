"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";

const FLOW = [
  {
    number: "01",
    label: "USER",
    caption: "The real need",
    icon: "fa-solid fa-user",
  },
  {
    number: "02",
    label: "INTENT",
    caption: "Clear direction",
    icon: "fa-solid fa-bullseye",
  },
  {
    number: "03",
    label: "IMPACT",
    caption: "Work that helps",
    icon: "fa-solid fa-chart-line",
  },
];

const PRINCIPLES = [
  {
    number: "01",
    label: "The approach",
    titleLead: "THOUGHTFUL",
    titleAccent: "design.",
    body: "Every screen starts from the user's task, not from decoration.",
    icon: "fa-solid fa-pen-ruler",
  },
  {
    number: "02",
    label: "The vision",
    titleLead: "REAL",
    titleAccent: "impact.",
    body: "A portfolio should show working software, not claims about it.",
    icon: "fa-solid fa-chart-line",
  },
  {
    number: "03",
    label: "The method",
    titleLead: "USER",
    titleAccent: "first.",
    body: "Fast, clear and easy to use — for the user and the people behind it.",
    icon: "fa-solid fa-bolt",
  },
];

/** Development philosophy: editorial type reveal, an animated orbit diagram
 * and a set of glass principle cards with distinct hover states. */
export default function PhilosophySection() {
  const root = useRef<HTMLElement>(null);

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
          .from("[data-philosophy-eyebrow]", { x: -20, autoAlpha: 0, duration: 0.65 }, 0)
          .from(
            "[data-philosophy-line]",
            { yPercent: 114, autoAlpha: 0, duration: 1.05, stagger: 0.09 },
            0.05,
          )
          .from("[data-philosophy-aside]", { y: 26, autoAlpha: 0, duration: 0.9 }, 0.3)
          .from(
            "[data-philosophy-item]",
            { y: 36, autoAlpha: 0, duration: 0.85, stagger: 0.1 },
            0.42,
          )
          .from(
            "[data-philosophy-icon]",
            { scale: 0.5, autoAlpha: 0, duration: 0.65, stagger: 0.1, ease: "back.out(1.7)" },
            0.58,
          )
          .from(
            "[data-philosophy-node]",
            { scale: 0.6, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: "back.out(1.7)" },
            0.6,
          );

        // Flat signal line draws across as the section enters the viewport.
        gsap.fromTo(
          "[data-philosophy-flow]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              end: "center 50%",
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
      id="philosophy"
      className="relative overflow-hidden border-b border-line bg-bg py-20 md:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_10%,rgba(53,20,90,0.5),transparent_54%),radial-gradient(circle_at_6%_88%,rgba(25,13,39,0.9),transparent_56%)]" />
        <div className="absolute inset-0 bg-grid-fine opacity-[0.09]" />
        <p className="pointer-events-none absolute -left-[2vw] top-[4%] select-none whitespace-nowrap font-display text-[21vw] font-bold leading-none tracking-[-0.075em] text-outline opacity-[0.04]">
          MINDSET
        </p>
        <div className="ambient-drift absolute right-[4%] top-[8%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.24),transparent_66%)] blur-3xl" />
        <span className="absolute right-[15%] top-[6%] hidden h-28 w-28 rounded-full border border-dashed border-accent/20 lg:block" />
      </div>

      <div className="shell relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p data-philosophy-eyebrow className="eyebrow !text-silver/85">
            Development philosophy <span className="text-accent">/ 05</span>
          </p>
          <p className="hidden items-center gap-2 font-mono text-[8px] uppercase tracking-[0.24em] text-muted md:inline-flex">
            <i className="fa-solid fa-asterisk text-[9px] text-accent" aria-hidden />
            IBSAM® / Principles <span className="text-accent">/ 03</span>
          </p>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2.5rem,6.5vw,5.8rem)] leading-[0.9]">
              <span className="block overflow-hidden pb-1">
                <span data-philosophy-line className="block">
                  BUILDING
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span
                  data-philosophy-line
                  className="editorial-italic block font-normal normal-case tracking-[-0.025em] text-accent"
                >
                  human-centered
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-philosophy-line className="block">
                  DIGITAL EXPERIENCES<span className="text-accent">.</span>
                </span>
              </span>
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9px] uppercase tracking-[0.22em] text-silver/75">
              <span className="inline-flex items-center gap-2">
                <i className="fa-solid fa-compass-drafting text-[11px] text-accent" aria-hidden />
                Design
              </span>
              <span className="h-1 w-1 rounded-full bg-accent/60" aria-hidden />
              <span className="inline-flex items-center gap-2">
                <i className="fa-solid fa-code text-[11px] text-accent" aria-hidden />
                Engineering
              </span>
              <span className="h-1 w-1 rounded-full bg-accent/60" aria-hidden />
              <span className="inline-flex items-center gap-2">
                <i
                  className="fa-solid fa-wand-magic-sparkles text-[11px] text-accent"
                  aria-hidden
                />
                Motion
              </span>
            </div>
          </div>

          <aside
            data-philosophy-aside
            className="philosophy-panel relative overflow-hidden p-7 md:p-9"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.55),transparent_68%)] blur-2xl"
            />
            <i
              aria-hidden
              className="fa-solid fa-quote-left pointer-events-none absolute right-7 top-7 text-[64px] leading-none text-accent/[0.07]"
            />
            <div className="relative flex items-center justify-between gap-4">
              <p className="inline-flex items-center gap-2.5 font-mono text-[8px] uppercase tracking-[0.24em] text-accent">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-accent/30 bg-accent/10">
                  <i className="fa-solid fa-quote-left text-[9px]" aria-hidden />
                </span>
                Operating principle
              </p>
              <span className="inline-flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                Philosophy
              </span>
            </div>

            <p className="relative mt-5 max-w-[36ch] font-editorial text-[clamp(1.25rem,1.85vw,1.65rem)] italic leading-snug text-ink">
              “Design, engineering and motion treated as one discipline — built
              around the person using it.”
            </p>

            {/* Flat editorial flow: user → intent → impact */}
            <div className="relative mt-8">
              <div
                aria-hidden
                className="pointer-events-none absolute left-[16.6%] right-[16.6%] top-[26px] h-px bg-line-strong"
              >
                <span
                  data-philosophy-flow
                  className="block h-px w-full origin-left bg-gradient-to-r from-accent/50 via-accent to-accent/50 shadow-[0_0_12px_rgba(185,154,239,0.6)]"
                />
              </div>

              <ol className="relative grid grid-cols-3 gap-2">
                {FLOW.map((step) => (
                  <li key={step.label} className="flex flex-col items-center text-center">
                    <span
                      data-philosophy-node
                      className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full border border-accent/40 bg-[#120a1f] text-[16px] text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_0_34px_-14px_rgba(113,57,184,0.95)]"
                    >
                      <i className={step.icon} aria-hidden />
                    </span>
                    <p className="mt-4 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.2em] text-accent sm:tracking-[0.24em]">
                      {step.number} — {step.label}
                    </p>
                    <p className="mt-1.5 font-editorial text-[14px] italic leading-snug text-silver/80 sm:text-[15px]">
                      {step.caption}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-line pt-4 font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
                <span className="inline-flex items-center gap-2">
                  <i className="fa-solid fa-compass-drafting text-[9px] text-accent/80" aria-hidden />
                  Think
                </span>
                <span className="h-px flex-1 bg-line" aria-hidden />
                <span className="inline-flex items-center gap-2">
                  <i className="fa-solid fa-code text-[9px] text-accent/80" aria-hidden />
                  Build
                </span>
                <span className="h-px flex-1 bg-line" aria-hidden />
                <span className="inline-flex items-center gap-2">
                  <i className="fa-solid fa-wand-magic-sparkles text-[9px] text-accent/80" aria-hidden />
                  Refine
                </span>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3 md:gap-5">
          {PRINCIPLES.map((item) => (
            <article
              key={item.number}
              data-philosophy-item
              className="philosophy-card group p-7 md:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-2 -top-5 select-none font-display text-[7.5rem] font-bold leading-none tracking-[-0.07em] text-outline opacity-25 transition-opacity duration-500 group-hover:opacity-60"
              >
                {item.number}
              </span>

              <div className="relative flex items-center justify-between gap-4">
                <span
                  data-philosophy-icon
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/35 bg-accent/[0.09] text-[17px] text-accent shadow-[0_0_30px_-14px_rgba(113,57,184,0.9)] transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-bg"
                >
                  <i className={item.icon} aria-hidden />
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-silver/80">
                  <span className="text-accent">{item.number}</span>
                  <span className="h-px w-4 bg-accent/50" aria-hidden />
                  {item.label}
                </span>
              </div>

              <h3 className="relative mt-9 font-display text-[clamp(1.55rem,2.4vw,2.15rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
                {item.titleLead}{" "}
                <span className="editorial-italic font-normal normal-case tracking-[-0.02em] text-accent">
                  {item.titleAccent}
                </span>
              </h3>
              <p className="relative mt-4 max-w-[34ch] text-[14px] leading-relaxed text-silver/85">
                {item.body}
              </p>

              <div className="relative mt-7 flex items-center justify-between border-t border-line pt-4">
                <span className="inline-flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                  <i className="fa-solid fa-asterisk text-[8px] text-accent/80" aria-hidden />
                  IBSAM® / Principle
                </span>
                <span
                  aria-hidden
                  className="h-px w-10 bg-line-strong transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-20 group-hover:bg-accent"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
