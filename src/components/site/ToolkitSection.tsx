"use client";

import { useEffect, useRef, useState } from "react";
import { skillSections } from "@/lib/skillCatalog";

type ToolGroup = { title: string; items: string[] };

const ICONS = [
  "fa-solid fa-code",
  "fa-solid fa-server",
  "fa-solid fa-database",
  "fa-solid fa-link",
  "fa-solid fa-screwdriver-wrench",
];

/**
 * A discipline-switcher instead of five static columns: the left index selects
 * a domain, the panel shows its tools with a staggered GSAP reveal, and a
 * marquee of the full toolkit runs underneath.
 */
export default function ToolkitSection({ groups }: { groups: ToolGroup[] }) {
  const [active, setActive] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const initial = useRef(true);

  const meta = skillSections[active] ?? skillSections[0];
  const group = groups[active] ?? groups[0];
  const marquee = groups.flatMap((item) => item.items);

  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const panel = panelRef.current;
    if (!panel) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-tool-item]",
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.035, ease: "power2.out" },
        );
        gsap.fromTo(
          "[data-tool-heading]",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
        );
      }, panel);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [active]);

  return (
    <section
      id="skills"
      className="relative overflow-hidden border-y border-line bg-bg-soft py-20 md:py-28"
    >
      <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-[0.12]" />
      <div
        aria-hidden
        data-parallax="12"
        className="ambient-drift pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.3),transparent_66%)] blur-3xl"
      />

      <div className="shell relative">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
                          <p className="eyebrow" data-motion="body">
              Tech stack / disciplines <span className="text-accent">/ 04</span>
            </p>
            <h2 data-motion="title" className="display mt-5 text-[clamp(2.2rem,5.4vw,4.6rem)]">
              MY DIGITAL
              <br />
              <span className="text-violet-gradient">TOOLKIT.</span>
            </h2>
          </div>
          <p
            data-motion="body"
            className="max-w-[30ch] text-[14px] leading-relaxed text-muted md:pb-2 md:text-right"
          >
            Five disciplines, one stack. Pick a layer to see the tools inside it.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
          {/* Discipline index */}
          <div className="border-t border-line" data-motion="list">
            {groups.map((item, index) => {
              const isActive = index === active;
              const section = skillSections[index];
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-pressed={isActive}
                  className={`group relative flex w-full items-center gap-4 border-b border-line px-4 py-4 text-left transition-colors duration-300 md:px-5 ${
                    isActive ? "bg-accent/[0.07]" : "hover:bg-accent/[0.03]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-px transition-colors ${
                      isActive ? "bg-accent" : "bg-transparent"
                    }`}
                  />
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isActive
                        ? "border-accent/70 bg-accent/10 text-accent"
                        : "border-line text-muted group-hover:text-accent"
                    }`}
                  >
                    <i className={`${ICONS[index] ?? "fa-solid fa-cube"} text-[12px]`} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block font-display text-[clamp(1rem,1.5vw,1.25rem)] leading-tight transition-colors ${
                        isActive ? "text-accent" : "text-ink"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                      {section?.number ?? "00"} / {String(item.items.length).padStart(2, "0")} tools
                    </span>
                  </span>
                  <i
                    className={`fa-solid fa-arrow-right text-[10px] transition-all duration-300 ${
                      isActive
                        ? "translate-x-0 text-accent"
                        : "-translate-x-1 text-muted group-hover:translate-x-0"
                    }`}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>

          {/* Active discipline panel */}
          <div
            ref={panelRef}
            className="panel-violet relative overflow-hidden p-6 md:p-8"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-14 select-none font-display text-[11rem] font-bold leading-none tracking-[-0.08em] text-outline opacity-15"
            >
              {meta?.number ?? "01"}
            </div>

            <div className="relative" data-tool-heading>
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-accent">
                  Discipline / {meta?.number ?? "01"}
                </p>
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                  {String(active + 1).padStart(2, "0")} of {String(groups.length).padStart(2, "0")}
                </p>
              </div>
              <h3 className="mt-4 font-display text-[clamp(1.7rem,3vw,2.6rem)] leading-[0.95] text-ink">
                {group?.title}
                <span className="text-accent">.</span>
              </h3>
              <p className="mt-3 max-w-[48ch] text-[13.5px] leading-relaxed text-muted">
                {meta?.summary}
              </p>
            </div>

            <ul className="relative mt-6 grid gap-x-8 border-t border-line sm:grid-cols-2">
              {group?.items.map((item) => (
                <li
                  key={item}
                  data-tool-item
                  className="flex items-center justify-between gap-3 border-b border-line/70 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-silver/85"
                >
                  {item}
                  <span className="h-1 w-1 shrink-0 rounded-full bg-accent/60" aria-hidden />
                </li>
              ))}
            </ul>

            <div className="relative mt-6 flex items-center justify-between gap-4 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
              <span>{String(group?.items.length ?? 0).padStart(2, "0")} tools in use</span>
              <span className="inline-flex items-center gap-2 text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                Production
              </span>
            </div>
          </div>
        </div>

        {/* Full toolkit marquee */}
        <div className="mask-fade-x mt-12 overflow-hidden border-y border-line py-3.5">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {marquee.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className="flex items-center gap-4 pr-4 font-mono text-[10px] uppercase tracking-[0.24em] text-muted"
                  >
                    {item}
                    <span className="h-1 w-1 rounded-full bg-accent/60" aria-hidden />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
