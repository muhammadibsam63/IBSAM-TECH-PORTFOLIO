"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import type { Project } from "@/lib/queries";

const RING = 2 * Math.PI * 17;

export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const initial = useRef(true);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  /* Pinned scroll: one project per viewport of travel on desktop. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || projects.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (cancelled || !sectionRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: sectionRef.current!,
            start: "top top",
            end: () => `+=${projects.length * window.innerHeight * 0.9}`,
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              const idx = Math.min(
                projects.length - 1,
                Math.floor(self.progress * projects.length),
              );
              setActive(idx);
              setProgress(Math.round(self.progress * 1000) / 1000);
            },
          });
        }, sectionRef.current!);
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [projects]);

  /* GSAP swap animation for the copy and the screenshot when the index changes. */
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = sectionRef.current;
    if (!scope) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-proj-line]",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.055, ease: "power3.out" },
        );
        gsap.fromTo(
          "[data-proj-image='active']",
          { clipPath: "inset(0% 0% 0% 100%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "expo.out" },
        );
        gsap.fromTo(
          "[data-proj-index]",
          { yPercent: 40, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out" },
        );
      }, scope);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [active]);

  const current = projects[active] ?? projects[0];
  if (!current) return null;

  const jumpTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const span = projects.length * window.innerHeight * 0.9;
    window.scrollTo({
      top: section.offsetTop + (index / projects.length) * span + 8,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative isolate overflow-hidden border-y border-line bg-[#0a0418] py-16 md:py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:pb-0 lg:pt-[72px]"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_38%,rgba(70,32,128,0.7),transparent_55%),radial-gradient(circle_at_4%_88%,rgba(40,16,80,0.8),transparent_52%)]" />
        <div className="absolute inset-0 bg-grid-fine opacity-20" />
        <p
          aria-hidden
          data-parallax="18"
          className="absolute -bottom-12 right-0 whitespace-nowrap font-display text-[24vw] font-bold leading-none tracking-[-0.07em] text-outline opacity-[0.14]"
        >
          WORKS
        </p>
      </div>

      <div className="shell relative w-full">
        <div className="flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-end md:justify-between md:pb-8">
          <div className="max-w-3xl">
            <p className="eyebrow" data-motion="body">
              Selected work / 2024 — 2026
            </p>
            <h2
              data-motion="title"
              className="display mt-5 text-[clamp(2.6rem,6.4vw,5.6rem)]"
            >
              SELECTED
              <br />
              <span className="text-violet-gradient">WORK.</span>
            </h2>
          </div>
          <p
            data-motion="body"
            className="max-w-[34ch] text-[14px] leading-relaxed text-muted md:pb-2 md:text-right"
          >
            Six live products. Scroll to move through the index — each one opens
            in the browser.
          </p>
        </div>

        {/* Desktop cinematic index */}
        <div className="mt-10 hidden gap-14 lg:grid lg:grid-cols-[0.94fr_1.06fr] lg:items-center">
          <div className="relative min-w-0">
            <div className="relative flex items-center gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="h-px w-8 bg-line-strong" aria-hidden />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                {current.category}
              </span>
              <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                {current.year}
              </span>
            </div>

            <h3
              className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4.8rem)] leading-[0.9] tracking-[-0.04em] text-ink"
              data-proj-line
            >
              {current.title}
            </h3>

            <p
              className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted"
              data-proj-line
            >
              {current.description}
            </p>

            <div className="mt-7 border-t border-line pt-5" data-proj-line>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                Stack &amp; architecture
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {current.technologies.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5" data-proj-line>
              <a
                href={current.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-3"
              >
                <span className="font-display text-[clamp(1.1rem,1.6vw,1.5rem)] text-ink transition-colors group-hover:text-accent">
                  Open live project
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent/70 group-hover:bg-accent group-hover:text-bg">
                  <ArrowUpRight size={17} aria-hidden />
                </span>
              </a>
            </div>

            {/* Progress */}
            <div className="mt-9 flex items-center gap-5 border-t border-line pt-5">
              <div className="relative flex h-11 w-11 items-center justify-center">
                <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="20"
                    cy="20"
                    r="17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-line-strong"
                  />
                  <circle
                    cx="20"
                    cy="20"
                    r="17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray={RING}
                    strokeDashoffset={RING * (1 - progress)}
                    className="text-accent transition-[stroke-dashoffset] duration-200"
                  />
                </svg>
                <span className="font-mono text-[9px] tabular-nums tracking-[0.04em] text-accent">
                  {String(active + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-1 items-center gap-2">
                {projects.map((project, index) => (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => jumpTo(index)}
                    aria-label={`Show ${project.title}`}
                    aria-current={index === active ? "true" : undefined}
                    className={`h-[3px] flex-1 transition-colors duration-300 ${
                      index === active ? "bg-accent" : "bg-line-strong hover:bg-accent/50"
                    }`}
                  />
                ))}
              </div>

              <span className="font-mono text-[10px] tabular-nums tracking-[0.18em] text-muted">
                {String(projects.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              <span className="inline-flex items-center gap-2 text-accent">
                <span className="inline-block h-3 w-px animate-pulse bg-accent" aria-hidden />
                Scroll for next
              </span>
              <span className="max-w-[62%] truncate text-right text-ink/80">
                {active < projects.length - 1
                  ? `Next — ${projects[active + 1].title}`
                  : "End of the index"}
              </span>
            </div>
          </div>

          {/* Layered screenshot deck */}
          <div className="relative">
            <span
              aria-hidden
              data-proj-index
              className="pointer-events-none absolute -top-14 right-2 select-none font-display text-[8rem] font-bold leading-none tracking-[-0.08em] text-outline opacity-20"
            >
              {String(active + 1).padStart(2, "0")}
            </span>
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-12 -z-10 violet-aura blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 translate-x-5 translate-y-5 border border-accent/20"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-3 translate-y-8 border border-line"
            />

            <div className="group relative aspect-[16/11] overflow-hidden border border-line-strong bg-[#08030f] shadow-[0_50px_140px_-60px_rgba(0,0,0,0.95)]">
              <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-2 border-b border-line bg-[#120926]/92 px-4 py-2.5 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#523475]" aria-hidden />
                <span className="h-2 w-2 rounded-full bg-[#40285c]" aria-hidden />
                <span className="h-2 w-2 rounded-full bg-[#321f4a]" aria-hidden />
                <span className="ml-3 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {current.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </span>
                <span className="ml-auto hidden items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-accent sm:inline-flex">
                  <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                  Live
                </span>
              </div>

              {projects.map((project, index) => (
                <div
                  key={project.slug}
                  data-proj-image={index === active ? "active" : undefined}
                  className={`absolute inset-0 top-9 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    index === active
                      ? "scale-100 opacity-100"
                      : "scale-[1.03] opacity-0"
                  }`}
                >
                  <SafeImage
                    src={project.thumbnail}
                    alt={project.title}
                    fill
                    sizes="(min-width: 1024px) 52vw, 92vw"
                    className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]"
                    priority={index === 0}
                  />
                </div>
              ))}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#08030f]/85 to-transparent" />
              <span className="absolute bottom-4 left-4 z-20 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/80">
                {current.deployment}
              </span>
              <span className="absolute bottom-4 right-4 z-20 font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
                {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
              <span>Click a bar to jump</span>
              <span className="text-accent">IBSAM® / Index</span>
            </div>
          </div>
        </div>

        {/* Mobile stack */}
        <div className="mt-10 grid gap-6 lg:hidden">
          {projects.map((project, index) => (
            <article
              key={project.slug}
              className="group relative overflow-hidden border border-line bg-[#150b2a]"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-[#08030f]">
                <SafeImage
                  src={project.thumbnail}
                  alt={project.title}
                  fill
                  sizes="92vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08030f]/70 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 border border-line bg-bg/80 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-accent backdrop-blur">
                  {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                </span>
              </div>
              <div className="p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
                  {project.category} · {project.year}
                </p>
                <h3 className="mt-2 font-display text-2xl text-ink">{project.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{project.description}</p>
                <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-silver/70">
                  {project.technologies.join(" / ")}
                </p>
                <div className="mt-5 flex items-center gap-4">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
                  >
                    Open Live Project
                    <ArrowUpRight size={13} aria-hidden />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
