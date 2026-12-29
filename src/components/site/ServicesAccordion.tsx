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
                className="flex w-full items-center gap-3 py-5 pr-1.5 text-left sm:gap-4 md:gap-8 md:py-8 md:pr-2"
              >
                <span className="w-7 shrink-0 font-mono text-[10px] tracking-[0.16em] text-accent sm:w-8">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={`flex-1 font-display text-[clamp(1.2rem,5.4vw,3.9rem)] font-bold uppercase leading-[0.95] tracking-[-0.045em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover/row:translate-x-4 ${
                    isOpen ? "aurora-text" : "text-ink group-hover/row:text-accent"
                  }`}
                >
                  {service.title}
                </span>
                <span
                  aria-hidden
                  className={`relative flex h-11 w-11 shrink-0 sm:h-12 sm:w-12 items-center justify-center rounded-full border transition-all duration-500 md:h-14 md:w-14 ${
                    isOpen
                      ? "border-accent bg-accent text-bg shadow-[0_0_36px_-8px_rgba(251,191,36,0.8)]"
                      : "border-line-strong text-silver group-hover/row:border-accent group-hover/row:bg-accent group-hover/row:text-bg"
                  }`}
                >
                  <i
                    className={`fa-solid fa-fw text-[14px] transition-transform duration-500 ${
                      isOpen ? "fa-minus rotate-180" : "fa-plus"
                    }`}
                  />
                  <i className="fa-solid fa-arrow-up-right-from-square absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-line-strong bg-bg text-[7px] text-accent" />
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
                <div className="grid gap-5 pb-8 pl-10 sm:pl-12 md:grid-cols-[1fr_auto] md:items-end md:pl-16">
                  <p className="max-w-[58ch] font-editorial text-[clamp(1.15rem,1.9vw,1.5rem)] italic leading-snug text-silver/85">
                    {service.description.split(/(?<=[.!?])\s+/)[0]}
                  </p>
                  <ul className="flex flex-wrap gap-2 md:justify-end">
                    {service.tags.slice(0, 4).map((tag) => (
                      <li key={tag} className="chip">
                        <i className="fa-solid fa-circle text-[4px] text-accent" aria-hidden />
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
