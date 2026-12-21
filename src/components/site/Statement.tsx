"use client";

import { useEffect, useRef } from "react";

export default function Statement({ text }: { text: string }) {
  const root = useRef<HTMLDivElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;

    import("gsap").then(async ({ gsap }) => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      if (!root.current) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-word]",
          { color: "rgba(245,245,245,0.16)" },
          {
            color: "rgba(245,245,245,1)",
            stagger: 0.06,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top 78%",
              end: "bottom 58%",
              scrub: 0.6,
            },
          },
        );
      }, element);

      cleanup = () => ctx.revert();
    });

    return () => cleanup?.();
  }, []);

  return (
    <section ref={root} className="relative border-y border-line bg-[#050B12] py-16 md:py-20">
      <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-30" />
      <div className="shell relative">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <p className="eyebrow shrink-0 md:pt-3">The statement</p>
          <p className="mono-label max-w-[220px] text-[10px] leading-relaxed md:text-right">
            Design, engineering and motion treated as one discipline.
          </p>
        </div>
        <h2 className="display mt-6 max-w-[18ch] text-[clamp(2.6rem,7vw,6.8rem)] leading-[0.9]">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} data-word className="inline-block text-ink/15">
              {word}
              {index < words.length - 1 ? "\u00A0" : ""}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
