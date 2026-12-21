"use client";

import { useEffect, useRef } from "react";
import type { JourneyItem } from "@/lib/queries";

const RAIL = "absolute left-[17px] top-2 h-[calc(100%-1.5rem)] w-px sm:left-[23px]";

/**
 * The development road: a gold rail with numbered milestones. Each entry opens
 * on demand so the list stays short on mobile, and the rail fills with the page.
 */
export default function Journey({ items }: { items: JourneyItem[] }) {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      if (!root.current) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-journey-line]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: element, start: "top 65%", end: "bottom 75%", scrub: 0.4 },
          },
        );
        gsap.from("[data-journey-node]", {
          scale: 0,
          opacity: 0,
          stagger: 0.12,
          duration: 0.55,
          ease: "back.out(2)",
          scrollTrigger: { trigger: element, start: "top 72%", once: true },
        });
      }, element);

      cleanup = () => ctx.revert();
    });

    return () => cleanup?.();
  }, []);

  return (
    <ol ref={root} className="relative">
      <span aria-hidden className={RAIL + " bg-line"} />
      <span
        data-journey-line
        aria-hidden
        className={RAIL + " bg-accent origin-top"}
      />

      {items.map((item, index) => {
        const steps = [
          "Learning",
          "Practising",
          "Building",
          "Shipping",
          "Testing ideas",
          "Going deeper",
        ];

        return (
          <li key={item.id} className="relative border-t border-line last:border-b-0">
            <div className="group grid gap-x-6 gap-y-5 py-8 sm:py-10 lg:grid-cols-[96px_1fr_auto]">
              <div className="flex items-start gap-4 lg:block lg:pt-1">
                <span
                  data-journey-node
                  aria-hidden
                  className="absolute left-[10px] top-9 h-[3.5rem] w-[3.5rem] -translate-x-1/2 rounded-full border border-accent bg-[#0A1A2E] sm:left-[14px]"
                />
                <span className="font-mono text-[11px] tracking-[0.16em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="hidden font-mono text-[9px] uppercase tracking-[0.16em] text-muted lg:block">
                  {steps[index] ?? "Milestone"}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {item.period ? (
                    <span className="border border-accent/35 bg-accent/5 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-accent">
                      {item.period}
                    </span>
                  ) : null}
                  {item.category ? (
                    <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                      {item.category}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 font-display text-[clamp(1.4rem,2.7vw,2.05rem)] leading-[1.05] tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-[#fff]">
                  {item.title}
                </h3>

                {item.organisation ? (
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#b5b5b5]">
                    {item.organisation}
                  </p>
                ) : null}

                <p className="mt-3 max-w-[64ch] text-[14px] leading-relaxed text-muted">
                  {item.description}
                </p>

                {item.details ? (
                  <p className="mt-4 max-w-[68ch] border-l-2 border-accent/40 bg-[#0A1E2A] px-4 py-3 text-[13px] leading-relaxed text-[#A8C4CE]">
                    {item.details}
                  </p>
                ) : null}
              </div>

              <span
                aria-hidden
                className="hidden h-px w-24 bg-line transition-colors duration-300 group-hover:bg-accent/40 lg:block"
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}