"use client";

import { useEffect, useRef, useState } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";

type ServiceItem = {
  title: string;
  description: string;
  tags: string[];
};

export default function ServicesAccordion({ services }: { services: ServiceItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  /* GSAP height + content animation on open/close. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-service-panel]"));
    if (prefersReducedMotion()) {
      panels.forEach((panel, i) => {
        panel.style.height = i === open ? "auto" : "0px";
        panel.style.opacity = i === open ? "1" : "0";
      });
      return;
    }
    let cancelled = false;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !rootRef.current) return;
      panels.forEach((panel, i) => {
        const inner = panel.firstElementChild as HTMLElement | null;
        if (i === open) {
          gsap.to(panel, {
            height: "auto",
            opacity: 1,
            duration: first.current ? 0 : 0.65,
            ease: "expo.out",
            onComplete: () => ScrollTrigger.refresh(),
          });
          if (inner && !first.current) {
            gsap.fromTo(inner, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, delay: 0.08, ease: "power3.out" });
            gsap.fromTo(
              inner.querySelectorAll("li"),
              { y: 14, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05, delay: 0.16, ease: "power2.out" },
            );
          }
        } else {
          gsap.to(panel, {
            height: 0,
            opacity: 0,
            duration: first.current ? 0 : 0.5,
            ease: "expo.inOut",
            onComplete: () => ScrollTrigger.refresh(),
          });
        }
      });
      first.current = false;
    });
    return () => { cancelled = true; };
  }, [open]);

  return (
    <div ref={rootRef} className="mt-10 border-t border-line">
      {services.map((service, index) => {
        const isOpen = open === index;
        const panelId = `service-panel-${index}`;
        return (
          <article
            key={service.title}
            data-service-row
            className="group/row relative border-b border-line"
          >
            <span
              aria-hidden
              className={`absolute left-0 top-0 h-px bg-accent transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isOpen ? "w-full" : "w-0 group-hover/row:w-1/3"
              }`}
            />
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={`${isOpen ? "Close" : "Open"} ${service.title}`}
                className="flex w-full items-center gap-3 py-5 text-left sm:gap-4 md:gap-8 md:py-7"
              >
                <span className="w-7 shrink-0 font-mono text-[11px] font-medium tracking-[0.16em] text-accent sm:w-8">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={`min-w-0 flex-1 font-display text-[clamp(1.15rem,5.2vw,3.4rem)] font-bold uppercase leading-[1.02] tracking-[-0.04em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover/row:translate-x-3 ${
                    isOpen ? "aurora-text" : "text-ink group-hover/row:text-accent"
                  }`}
                >
                  {service.title}
                </span>
                {/* Clean circular toggle: one clear + that rotates to × when open. */}
                <span
                  aria-hidden
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:scale-110 md:h-12 md:w-12 ${
                    isOpen
                      ? "border-accent bg-accent text-black shadow-[0_0_28px_-6px_rgba(251,191,36,0.75)]"
                      : "border-line-strong bg-white/[0.02] text-silver group-hover/row:border-accent group-hover/row:text-accent"
                  }`}
                >
                  <span
                    className={`relative block h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:h-4 md:w-4 ${
                      isOpen ? "rotate-45" : "rotate-0"
                    }`}
                  >
                    <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 rounded-full bg-current" />
                    <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-full bg-current" />
                  </span>
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              data-service-panel
              aria-hidden={!isOpen}
              className="service-panel"
              style={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
            >
              <div>
                <div className="grid gap-5 pb-8 pl-10 pr-1 sm:pl-12 md:grid-cols-[1fr_auto] md:items-end md:pl-16">
                  <p className="max-w-[56ch] text-[15px] leading-relaxed text-silver/90 md:text-base">
                    {service.description.split(/(?<=[.!?])\s+/)[0]}
                  </p>
                  <ul className="flex flex-wrap gap-2 md:justify-end">
                    {service.tags.slice(0, 4).map((tag) => (
                      <li
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-silver"
                      >
                        <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
