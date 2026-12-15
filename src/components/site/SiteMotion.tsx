"use client";

import { useEffect, useRef } from "react";

/**
 * One GSAP layer for the whole site: a scroll progress line, heading and list
 * reveals, background parallax and magnetic buttons. Everything reverts on
 * unmount and stays off when reduced motion is requested.
 */
export default function SiteMotion() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: { revert: () => void } | null = null;
    let cleanup: (() => void) | null = null;
    let cancelled = false;

    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          if (barRef.current) {
            gsap.fromTo(
              barRef.current,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: document.documentElement,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.4,
                },
              },
            );
          }

          gsap.utils.toArray<HTMLElement>("[data-motion='title']").forEach((el) => {
            gsap.from(el, {
              yPercent: 22,
              opacity: 0,
              duration: 1.05,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-motion='body']").forEach((el) => {
            gsap.from(el, {
              y: 24,
              opacity: 0,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-motion='list']").forEach((el) => {
            gsap.from(Array.from(el.children), {
              y: 30,
              opacity: 0,
              duration: 0.8,
              stagger: 0.07,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            const distance = Number(el.dataset.parallax ?? 10);
            gsap.to(el, {
              yPercent: distance,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            });
          });
        });

        if (window.matchMedia("(pointer: fine)").matches) {
          const buttons = Array.from(document.querySelectorAll<HTMLElement>(".btn"));
          const listeners: Array<() => void> = [];

          buttons.forEach((button) => {
            const move = (event: PointerEvent) => {
              const rect = button.getBoundingClientRect();
              const x = (event.clientX - rect.left - rect.width / 2) * 0.14;
              const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
              gsap.to(button, {
                x: Math.max(-6, Math.min(6, x)),
                y: Math.max(-4, Math.min(4, y)),
                duration: 0.4,
                ease: "power2.out",
              });
            };
            const leave = () => {
              gsap.to(button, { x: 0, y: 0, duration: 0.5, ease: "power3.out" });
            };
            button.addEventListener("pointermove", move);
            button.addEventListener("pointerleave", leave);
            listeners.push(() => {
              button.removeEventListener("pointermove", move);
              button.removeEventListener("pointerleave", leave);
            });
          });

          cleanup = () => {
            listeners.forEach((off) => off());
            gsap.set(buttons, { x: 0, y: 0 });
          };
        }
      });
    });

    return () => {
      cancelled = true;
      cleanup?.();
      ctx?.revert();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[linear-gradient(90deg,#6b3fb3,#b98cff_55%,#e0c8ff)]"
      ref={barRef}
      style={{ transform: "scaleX(0)" }}
    />
  );
}
