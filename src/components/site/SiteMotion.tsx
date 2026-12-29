"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";

/**
 * Signature GSAP layer for the whole public site.
 *
 * One place drives: the scroll progress line, a aurora glow that travels
 * with the scroll, film grain, giant outlined section words drifting
 * sideways, masked heading reveals, staggered lists, scrubbed word
 * brightening, line draws, magnetic buttons and 3D tilt cards.
 * Transform/opacity only; everything reverts on unmount and the whole
 * layer stays off under prefers-reduced-motion, so content is never
 * hidden when JS or GSAP is unavailable.
 */
export default function SiteMotion() {
  const barRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let ctx: { revert: () => void } | null = null;
    let cleanup: (() => void) | null = null;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        /* Scroll progress line + travelling aurora glow. */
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
                scrub: 0.35,
              },
            },
          );
        }
        if (glowRef.current) {
          gsap.fromTo(
            glowRef.current,
            { yPercent: -30, xPercent: -18, opacity: 0.5 },
            {
              yPercent: 130,
              xPercent: 22,
              opacity: 0.9,
              ease: "none",
              scrollTrigger: {
                trigger: document.documentElement,
                start: "top top",
                end: "bottom bottom",
                scrub: 1.2,
              },
            },
          );
        }

        /* Headings: clip-mask rise with a slight settle rotation. */
        gsap.utils.toArray<HTMLElement>("[data-motion='title']").forEach((el) => {
          gsap.from(el, {
            yPercent: 58,
            rotate: 1.6,
            scale: 0.97,
            autoAlpha: 0,
            clipPath: "inset(0 0 100% 0)",
            duration: 1.15,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-motion='body']").forEach((el) => {
          gsap.from(el, {
            y: 26,
            autoAlpha: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          });
        });

        /* Lists cascade in with a soft 3D tip. */
        gsap.utils.toArray<HTMLElement>("[data-motion='list']").forEach((el) => {
          gsap.from(Array.from(el.children), {
            y: 38,
            rotateX: -7,
            transformOrigin: "50% 100%",
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        /* Giant outlined section words drift sideways as you scroll. */
        gsap.utils.toArray<HTMLElement>("[data-giant-word]").forEach((el) => {
          const dir = el.dataset.giantWord === "right" ? 1 : -1;
          gsap.fromTo(
            el,
            { xPercent: dir * -4 },
            {
              xPercent: dir * 4,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });

        /* Vertical parallax helpers. */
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

        /* Hairlines that draw themselves across. */
        gsap.utils.toArray<HTMLElement>("[data-line-draw]").forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: "left center",
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 92%",
                end: "top 55%",
                scrub: 0.5,
              },
            },
          );
        });

        /* Word-by-word brightening tied to scroll position. */
        gsap.utils.toArray<HTMLElement>("[data-scrub-words]").forEach((el) => {
          const words = el.querySelectorAll("[data-scrub-word]");
          if (!words.length) return;
          gsap.fromTo(
            words,
            { opacity: 0.16 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.05,
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                end: "bottom 58%",
                scrub: 0.4,
              },
            },
          );
        });

        /* Numbers count up to their real value. */
        gsap.utils.toArray<HTMLElement>("[data-count-up]").forEach((el) => {
          const original = (el.textContent ?? "").trim();
          if (!/^\d+$/.test(original)) return;
          const end = Number(original);
          const padded = original.length > 1 && original.startsWith("0");
          const counter = { value: 0 };
          gsap.to(counter, {
            value: end,
            duration: 1.4,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onUpdate: () => {
              const printed = String(Math.round(counter.value));
              el.textContent = padded ? printed.padStart(original.length, "0") : printed;
            },
            onComplete: () => {
              el.textContent = original;
            },
          });
        });


        const isMobile = window.innerWidth < 768;

        /* Eyebrows slide in (only ones not already animated by their section). */
        gsap.utils
          .toArray<HTMLElement>(".eyebrow:not([data-motion])")
          .filter((el) => !Array.from(el.attributes).some((a) => a.name.startsWith("data-") && a.name.endsWith("-eyebrow")))
          .forEach((el) => {
            gsap.from(el, {
              x: -28, autoAlpha: 0, duration: 0.8, ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            });
          });

        /* Chips / small items pop in with a springy stagger. */
        gsap.utils.toArray<HTMLElement>("[data-motion='pop']").forEach((el) => {
          gsap.from(Array.from(el.children), {
            y: 24, scale: 0.82, autoAlpha: 0, duration: 0.65,
            stagger: { each: 0.045, from: "start" }, ease: "back.out(1.9)",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          });
        });

        /* Zoom-in panels. */
        gsap.utils.toArray<HTMLElement>("[data-motion='zoom']").forEach((el) => {
          gsap.from(el, {
            scale: 0.94, y: 44, autoAlpha: 0, duration: 1.05, ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        /* Images inside frames settle from a slow zoom as they enter. */
        gsap.utils.toArray<HTMLElement>("[data-motion='img-zoom'] img, .device-screen").forEach((el) => {
          gsap.fromTo(el, { scale: 1.14 }, {
            scale: 1, ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: 0.6 },
          });
        });

        /* Device mockups: laptop/phone/tablet float at different depths.
           Paused while off-screen so idle cost stays zero. */
        gsap.utils.toArray<HTMLElement>("[data-device]").forEach((el, i) => {
          const depth = Number(el.dataset.depth ?? 1);
          // Laptop is offset-positioned; no xPercent (it double-shifted with Tailwind translate).
          const amp = (isMobile ? 3 : 5.5) * depth;
          const tween = gsap.to(el, {
            y: -amp, rotation: depth > 2 ? -0.7 : 0.45,
            duration: 2.1 + depth * 0.55, ease: "sine.inOut",
            yoyo: true, repeat: -1, delay: (i % 3) * 0.35, paused: true,
          });
          ScrollTrigger.create({
            trigger: el, start: "top bottom", end: "bottom top",
            onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
          });
        });

        /* Marquees speed up with scroll velocity, then settle back. */
        const marqueeAnims = gsap.utils
          .toArray<HTMLElement>(".tech-ticker-track, .marquee-track")
          .flatMap((el) => el.getAnimations());
        if (marqueeAnims.length) {
          const speed = { value: 1 };
          ScrollTrigger.create({
            start: 0, end: "max",
            onUpdate: (self) => {
              const target = Math.min(4.5, 1 + Math.abs(self.getVelocity()) / 900);
              if (target > speed.value) {
                gsap.killTweensOf(speed);
                speed.value = target;
                marqueeAnims.forEach((a) => { a.playbackRate = speed.value; });
                gsap.to(speed, {
                  value: 1, duration: 1.1, ease: "power2.out", delay: 0.15,
                  onUpdate: () => marqueeAnims.forEach((a) => { a.playbackRate = speed.value; }),
                });
              }
            },
          });
        }


        ScrollTrigger.refresh();
      });

      /* Pointer micro-interactions: magnetic buttons + tilt cards. */
      if (window.matchMedia("(pointer: fine)").matches) {
        const listeners: Array<() => void> = [];

        const magnets = Array.from(
          document.querySelectorAll<HTMLElement>(".btn, [data-magnetic]"),
        );
        magnets.forEach((el) => {
          const move = (event: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            const x = (event.clientX - rect.left - rect.width / 2) * 0.16;
            const y = (event.clientY - rect.top - rect.height / 2) * 0.26;
            gsap.to(el, {
              x: Math.max(-7, Math.min(7, x)),
              y: Math.max(-5, Math.min(5, y)),
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
            });
          };
          const leave = () =>
            gsap.to(el, { x: 0, y: 0, duration: 0.65, ease: "elastic.out(1, 0.45)" });
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          listeners.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });

        const tilts = Array.from(document.querySelectorAll<HTMLElement>("[data-tilt]"));
        tilts.forEach((el) => {
          gsap.set(el, { transformPerspective: 900 });
          const move = (event: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;
            gsap.to(el, {
              rotateY: nx * 7,
              rotateX: ny * -7,
              duration: 0.5,
              ease: "power2.out",
              overwrite: "auto",
            });
          };
          const leave = () =>
            gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "power3.out" });
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          listeners.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });


        /* Device mockup hover tilt + amber glow. */
        const mockups = Array.from(document.querySelectorAll<HTMLElement>("[data-device-mockup]"));
        mockups.forEach((el) => {
          gsap.set(el, { transformPerspective: 1100 });
          const move = (event: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;
            gsap.to(el, {
              rotateY: nx * 5, rotateX: ny * -5, scale: 1.012,
              duration: 0.55, ease: "power2.out", overwrite: "auto",
            });
          };
          const leave = () =>
            gsap.to(el, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, 0.55)" });
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          listeners.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });

        /* Amber cursor glow that trails the pointer (desktop only). */
        if (cursorGlowRef.current) {
          const glowEl = cursorGlowRef.current;
          gsap.set(glowEl, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
          const gx = gsap.quickTo(glowEl, "x", { duration: 0.65, ease: "power3.out" });
          const gy = gsap.quickTo(glowEl, "y", { duration: 0.65, ease: "power3.out" });
          const onMove = (event: PointerEvent) => {
            gx(event.clientX); gy(event.clientY);
            gsap.to(glowEl, { autoAlpha: 1, duration: 0.4, overwrite: "auto" });
          };
          const onLeave = () => gsap.to(glowEl, { autoAlpha: 0, duration: 0.5 });
          window.addEventListener("pointermove", onMove, { passive: true });
          document.documentElement.addEventListener("pointerleave", onLeave);
          listeners.push(() => {
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
          });
        }

        cleanup = () => {
          listeners.forEach((off) => off());
          gsap.set([...magnets, ...tilts, ...mockups], { x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 });
        };
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      ctx?.revert();
    };
  }, []);

  return (
    <>
      <div
        aria-hidden
        ref={glowRef}
        className="pointer-events-none fixed left-0 top-0 z-0 h-[62vmin] w-[62vmin] rounded-full opacity-0 mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle at 35% 40%, rgba(245,158,11,0.20), transparent 55%), radial-gradient(circle at 68% 62%, rgba(245,158,11,0.16), transparent 58%)",
          filter: "blur(28px)",
        }}
      />
      <div aria-hidden className="site-grain" />
      <div
        aria-hidden
        ref={cursorGlowRef}
        className="pointer-events-none fixed left-0 top-0 z-[1] hidden h-[340px] w-[340px] rounded-full opacity-0 mix-blend-screen md:block"
        style={{
          background: "radial-gradient(circle, rgba(245,158,11,0.16), rgba(245,158,11,0.05) 45%, transparent 68%)",
          filter: "blur(10px)",
        }}
      />
      <div
        aria-hidden
        ref={barRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[linear-gradient(90deg,#f59e0b,#fbbf24,#f59e0b)]"
        style={{ transform: "scaleX(0)" }}
      />
    </>
  );
}
