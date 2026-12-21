"use client";

import { useEffect, useRef, useState } from "react";
import { LabControlGroup, RangeControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

const WORDS = ["MAGNETIC", "TYPE."];

/**
 * 06 — Magnetic Typography. Character positions are read once per frame with
 * offsetLeft/offsetTop and written straight to transform, so React never
 * re-renders during pointer movement.
 */
export default function MagneticType() {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [strength, setStrength] = useState(34);
  const [radius, setRadius] = useState(190);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    if (reduced) {
      element.querySelectorAll<HTMLElement>("[data-magnet]").forEach((character) => {
        character.style.transform = "";
      });
      return;
    }

    const characters = Array.from(element.querySelectorAll<HTMLElement>("[data-magnet]"));
    const offsets = characters.map(() => ({ x: 0, y: 0 }));
    const pointer = { x: -9999, y: -9999, active: false };
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("pointerleave", onLeave);

    const tick = () => {
      characters.forEach((character, index) => {
        const centerX = character.offsetLeft + character.offsetWidth / 2;
        const centerY = character.offsetTop + character.offsetHeight / 2;
        const dx = centerX - pointer.x;
        const dy = centerY - pointer.y;
        const distance = Math.hypot(dx, dy);
        let targetX = 0;
        let targetY = 0;

        if (pointer.active && distance < radius) {
          const force = (1 - distance / radius) ** 2 * strength;
          targetX = (dx / (distance || 1)) * force;
          targetY = (dy / (distance || 1)) * force;
        }

        const spring = offsets[index];
        spring.x += (targetX - spring.x) * 0.14;
        spring.y += (targetY - spring.y) * 0.14;
        character.style.transform = `translate3d(${spring.x.toFixed(2)}px, ${spring.y.toFixed(
          2,
        )}px, 0)`;
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, [radius, strength, reduced]);

  return (
    <div>
      <div
        ref={stage}
        className="relative overflow-hidden border border-line bg-[#050B12] px-5 py-16 sm:px-10 sm:py-24"
      >
        <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-25" />
        <div className="relative flex flex-col items-center">
          {WORDS.map((word, wordIndex) => (
            <div
              key={word}
              className="flex whitespace-nowrap font-display font-bold uppercase leading-[0.78] tracking-[-0.05em]"
              style={{ fontSize: "clamp(3rem, 11vw, 8.5rem)" }}
              aria-hidden
            >
              {Array.from(word).map((letter, index) => (
                <span
                  key={`${letter}-${index}`}
                  data-magnet
                  className={`inline-block will-change-transform ${
                    wordIndex === 0 ? "text-transparent [-webkit-text-stroke:1px_rgba(245,245,245,0.5)]" : "text-accent"
                  }`}
                >
                  {letter}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="relative mt-10 text-center font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
          {reduced ? "Reduced motion — type is static" : "Move your pointer through the letterforms"}
        </p>
      </div>
      <LabControlGroup>
        <RangeControl label="Field strength" value={strength} min={0} max={90} step={1} suffix="px" onChange={setStrength} />
        <RangeControl label="Field radius" value={radius} min={60} max={360} step={10} suffix="px" onChange={setRadius} />
        <div className="sm:col-span-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Implementation</p>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            Distance-field displacement, spring-smoothed in a single requestAnimationFrame loop with
            direct transform writes.
          </p>
        </div>
        <ResetControl
          onReset={() => {
            setStrength(34);
            setRadius(190);
          }}
        />
      </LabControlGroup>
    </div>
  );
}
