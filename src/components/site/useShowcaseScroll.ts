"use client";

import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/gsap-client";

/**
 * Scroll-linked motion for the rise-from-below showcases.
 *
 * The left blocks stay in normal page flow. This hook only:
 *  - marks the block crossing the viewport centre as active,
 *  - reveals each block's words/meta as it rises into view,
 *  - writes continuous, lerped CSS variables on the section
 *    (--showcase-progress 0..1 across all blocks, --showcase-parallax px,
 *     --showcase-tilt deg, --showcase-glow 0..1) so the sticky visual,
 *    progress fill and background glow move with the scroll itself,
 *    not just on discrete active changes.
 *
 * Transform/opacity only, one rAF loop that runs only while the section
 * is near the viewport, and fully inert under prefers-reduced-motion.
 */
export function useShowcaseScroll(
  sectionRef: RefObject<HTMLElement | null>,
  itemRefs: RefObject<Array<HTMLElement | null>>,
  total: number,
  setActive: (index: number) => void,
) {
  useEffect(() => {
    const section = sectionRef.current;
    const items = (itemRefs.current ?? []).filter(Boolean) as HTMLElement[];
    if (!section || items.length === 0) return;

    const reduce = prefersReducedMotion();
    section.classList.add("showcase-js");

    /* Active block = the one crossing the viewport centre. */
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.index ?? 0));
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    items.forEach((item) => activeObserver.observe(item));

    /* Reveal words/meta as each block rises from below (once). */
    const revealTargets = Array.from(
      section.querySelectorAll<HTMLElement>("[data-showcase-reveal]"),
    );
    let revealObserver: IntersectionObserver | null = null;
    if (reduce) {
      revealTargets.forEach((el) => el.classList.add("is-inview"));
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-inview");
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -4% 0px", threshold: 0 },
      );
      revealTargets.forEach((el) => revealObserver?.observe(el));
    }

    if (reduce) {
      section.style.setProperty("--showcase-progress", "0");
      return () => {
        activeObserver.disconnect();
        revealObserver?.disconnect();
        section.classList.remove("showcase-js");
      };
    }

    /* Continuous scroll-linked values, smoothed with lerp. */
    let frame = 0;
    let running = false;
    let progress = 0;
    let parallax = 0;
    let tilt = 0;

    const measure = () => {
      const vh = window.innerHeight || 1;
      const centre = vh / 2;
      // Fractional position across blocks: 0 = first centred,
      // total-1 = last centred, interpolated between neighbours.
      let fractional = 0;
      let nearest = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const distance = rect.top + rect.height / 2 - centre;
        if (Math.abs(distance) < Math.abs(nearestDistance)) {
          nearestDistance = distance;
          nearest = index;
        }
      });
      const span = items[nearest]?.offsetHeight || vh;
      fractional = nearest - nearestDistance / Math.max(span, 1);
      fractional = Math.max(0, Math.min(total - 1, fractional));

      const targetProgress = total > 1 ? fractional / (total - 1) : 0;
      // Local offset of the active block from centre, -1..1.
      const local = Math.max(-1, Math.min(1, nearestDistance / (vh * 0.9)));
      return {
        progress: targetProgress,
        parallax: local * -26,
        tilt: local * -2.4,
      };
    };

    const tick = () => {
      if (!running) return;
      // Belt-and-braces reveal: fast scrolling can outrun observer
      // delivery, so also reveal anything that has risen into view.
      const revealLine = window.innerHeight * 0.94;
      revealTargets.forEach((el) => {
        if (!el.classList.contains("is-inview") && el.getBoundingClientRect().top < revealLine) {
          el.classList.add("is-inview");
        }
      });
      const target = measure();
      progress += (target.progress - progress) * 0.085;
      parallax += (target.parallax - parallax) * 0.085;
      tilt += (target.tilt - tilt) * 0.085;
      section.style.setProperty("--showcase-progress", progress.toFixed(4));
      section.style.setProperty("--showcase-parallax", `${parallax.toFixed(2)}px`);
      section.style.setProperty("--showcase-tilt", `${tilt.toFixed(3)}deg`);
      section.style.setProperty(
        "--showcase-glow",
        (0.35 + Math.abs(Math.sin(progress * Math.PI * Math.max(total - 1, 1))) * 0.65).toFixed(3),
      );
      frame = window.requestAnimationFrame(tick);
    };

    const visibility = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !running) {
          running = true;
          frame = window.requestAnimationFrame(tick);
        } else if (!visible && running) {
          running = false;
          window.cancelAnimationFrame(frame);
        }
      },
      { rootMargin: "60% 0px 60% 0px" },
    );
    visibility.observe(section);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      activeObserver.disconnect();
      revealObserver?.disconnect();
      visibility.disconnect();
      section.classList.remove("showcase-js");
    };
  }, [sectionRef, itemRefs, total, setActive]);
}
