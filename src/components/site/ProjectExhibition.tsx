"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { safeImageSrc } from "@/lib/images";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";
import type { Project } from "@/lib/queries";

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((word, index, list) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
          <span data-word className="inline-block">
            {word}
            {index < list.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </>
  );
}

function cleanUrl(url: string) {
  return url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

/** Avoid repeating the italic subtitle at the start of the body paragraph. */
function conciseDescription(project: Project) {
  const description = project.description.trim();
  const subtitle = project.subtitle.trim().replace(/[.\s]+$/, "");
  if (!subtitle) return description;
  if (description.toLowerCase().startsWith(subtitle.toLowerCase())) {
    return description.slice(subtitle.length).replace(/^[\s—–.:-]+/, "").trim() || description;
  }
  return description;
}

function BrowserPreview({
  project,
  priority = false,
  sizes,
}: {
  project: Project;
  priority?: boolean;
  sizes: string;
}) {
  const shot = (
    <div
      data-frame
      className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-line bg-bg-soft shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]"
    >
      <SafeImage
        src={project.thumbnail}
        alt={`${project.title} live website screenshot`}
        fill
        priority={priority}
        unoptimized
        sizes={sizes}
        className="object-cover object-top transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/preview:scale-[1.025]"
        fallbackLabel={`${project.title} screenshot pending`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_0_0_1px_rgba(249,247,252,0.05)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity duration-500 group-hover/preview:opacity-100"
      />
    </div>
  );

  return (
    <div data-browser className="relative mx-auto w-full max-w-[730px]">
      <div
        aria-hidden
        className="ambient-drift pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(circle_at_55%_45%,rgba(113,57,184,0.5),transparent_66%)] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3 translate-x-2.5 translate-y-2.5 rounded-[16px] border border-accent/15"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -left-3 -top-3 hidden h-10 w-10 border-l border-t border-accent/60 lg:block"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-3 -right-3 hidden h-10 w-10 border-b border-r border-accent/60 lg:block"
      />

      <div className="browser-frame group/preview relative">
        <div className="browser-bar">
          <span className="browser-dot" aria-hidden />
          <span className="browser-dot" aria-hidden />
          <span className="browser-dot" aria-hidden />
          <span className="browser-url inline-flex items-center gap-1.5">
            <i className="fa-solid fa-lock text-[7px] text-accent/70" aria-hidden />
            {cleanUrl(project.liveUrl)}
          </span>
          <span className="ml-1 hidden items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.07] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-accent sm:inline-flex">
            <span className="relative flex h-1.5 w-1.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            Live
          </span>
        </div>

        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Open ${project.title} live website`}
            className="block cursor-pointer"
          >
            {shot}
          </a>
        ) : (
          shot
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent/80" aria-hidden />
          Live capture — 1440 × 900
        </span>
        <span className="text-silver/70">{cleanUrl(project.liveUrl)}</span>
      </div>
    </div>
  );
}

function ProjectInfo({ project, index }: { project: Project; index: number }) {
  return (
    <>
      <div data-meta className="flex items-end gap-4">
        <span
          className="font-display text-[clamp(3rem,4.6vw,4.4rem)] font-semibold leading-[0.72] tracking-[-0.06em] text-accent"
          style={{ textShadow: "0 0 42px rgba(185,154,239,0.35)" }}
          aria-hidden
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="flex flex-col gap-1.5 pb-0.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-silver/85">
            {project.category}
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
            <span className="h-px w-5 bg-accent/60" aria-hidden />
            {project.year}
          </span>
        </span>
      </div>

      <h3 className="mt-5 max-w-[14ch] font-display text-[clamp(2.6rem,5.2vw,5.4rem)] font-bold uppercase leading-[0.86] tracking-[-0.05em] text-ink">
        <Words text={project.title} />
      </h3>

      <p
        data-meta
        className="mt-2.5 max-w-[38ch] font-editorial text-[clamp(1.05rem,1.55vw,1.35rem)] italic leading-snug text-lavender"
      >
        {project.subtitle}
      </p>

      <p
        data-meta
        className="mt-3 line-clamp-2 max-w-[48ch] text-[13.5px] leading-relaxed text-silver/65"
      >
        {conciseDescription(project)}
      </p>

      <div data-meta className="mt-6 border-t border-line pt-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-muted">
          <i className="fa-solid fa-layer-group fa-fw mr-2 text-accent" aria-hidden />
          Stack &amp; Architecture
        </p>
        <p className="mt-2 font-mono text-[12px] uppercase leading-relaxed tracking-[0.14em] text-accent">
          {project.technologies.join("  ·  ")}
        </p>
      </div>

      <div data-meta className="mt-7 flex flex-wrap items-center gap-5">
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="group relative isolate inline-flex items-center gap-3 overflow-hidden rounded-full border border-accent/40 bg-[linear-gradient(120deg,rgba(185,154,239,0.16),rgba(113,57,184,0.08))] py-2 pl-6 pr-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink transition-colors duration-500 hover:border-accent hover:text-bg"
          >
            <span
              aria-hidden
              className="absolute inset-0 -z-10 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
            />
            <span className="relative">Explore Live Project</span>
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-accent text-bg transition-colors duration-500 group-hover:bg-bg group-hover:text-accent">
              <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[12px]" aria-hidden />
            </span>
          </a>
        ) : null}
        <Link
          href={`/projects/${project.slug}`}
          className="group inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-silver/85 transition-colors hover:text-accent"
        >
          <i className="fa-solid fa-book-open fa-fw text-[13px] text-accent" aria-hidden />
          Case study
          <i className="fa-solid fa-arrow-right fa-fw text-[9px] transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
        </Link>
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="group inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-silver/85 transition-colors hover:text-accent"
          >
            <i className="fa-brands fa-github fa-fw text-[16px] text-accent" aria-hidden />
            View code
            <i className="fa-solid fa-arrow-right fa-fw text-[9px] transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </a>
        ) : null}
      </div>
    </>
  );
}

/**
 * SELECTED WORK® — one pinned desktop stage, one active project at a time.
 *
 * Scroll progress changes the active index. The single rendered project is
 * replaced before its GSAP entrance plays, so artwork, title, number, chips
 * and CTA can never belong to different projects. Tablet and mobile get a
 * clean sequential list instead of a long pin.
 */
export default function ProjectExhibition({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<{ start: number; end: number } | null>(null);
  const currentRef = useRef(0);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [entering, setEntering] = useState(false);
  const [progress, setProgress] = useState(0);
  const total = projects.length;

  /* Preload every screenshot so the next project never appears blank. */
  useEffect(() => {
    projects.forEach((project) => {
      const src = safeImageSrc(project.thumbnail);
      if (!src) return;
      const image = new window.Image();
      image.src = src;
    });
  }, [projects]);

  /* Pinned desktop stage driven by one ScrollTrigger. */
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || total === 0) return;

    let ctx: { revert: () => void } | null = null;
    let mm: {
      add: (query: string, callback: () => () => void) => void;
      kill: () => void;
    } | null = null;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !sectionRef.current || !stageRef.current) return;

      mm = gsap.matchMedia();
      ctx = gsap.context(() => {
        mm?.add(
          "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          () => {
            const applyProgress = (value: number) => {
              const clamped = Math.min(1, Math.max(0, value));
              const rounded = Math.round(clamped * 1000) / 1000;
              if (Math.abs(rounded - progressRef.current) > 0.002) {
                progressRef.current = rounded;
                setProgress(rounded);
              }

              const index = Math.min(total - 1, Math.floor(clamped * total));
              if (index !== currentRef.current) {
                const nextDirection = index > currentRef.current ? 1 : -1;
                setPrevious(currentRef.current);
                currentRef.current = index;
                setDirection(nextDirection);
                setEntering(true);
                setActive(index);
              }
            };

            const trigger = ScrollTrigger.create({
              id: "projects-pin",
              trigger: sectionRef.current!,
              start: "top top",
              end: () => `+=${total * window.innerHeight}`,
              pin: stageRef.current!,
              pinSpacing: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => applyProgress(self.progress),
              onRefresh: (self) => {
                triggerRef.current = { start: self.start, end: self.end };
                applyProgress(self.progress);
              },
            });

            triggerRef.current = { start: trigger.start, end: trigger.end };

            return () => {
              triggerRef.current = null;
              trigger.kill();
            };
          },
        );
      }, section);
    });

    return () => {
      cancelled = true;
      triggerRef.current = null;
      mm?.kill();
      ctx?.revert();
    };
  }, [total]);

  /* Synchronized entrance for the single active project. */
  useLayoutEffect(() => {
    if (!entering) return;
    const item = itemRef.current;
    if (!item) return;

    if (prefersReducedMotion()) {
      item.classList.remove("stage-pre");
      setEntering(false);
      return;
    }

    let cancelled = false;
    let timeline: { kill: () => void } | null = null;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !itemRef.current) return;
      const el = itemRef.current;
      if (!el) return;
      const dir = direction;

      // Inline styles take over from the pre-paint hidden class in one step.
      gsap.set(el, { autoAlpha: 0, y: dir * 42 });
      el.classList.remove("stage-pre");

      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: () => setEntering(false),
      });
      timeline = tl;

      tl.to(el, { autoAlpha: 1, y: 0, duration: 0.72 }, 0)
        .fromTo(
          el.querySelector("[data-watermark]"),
          { autoAlpha: 0, x: dir * 48 },
          { autoAlpha: 0.055, x: 0, duration: 0.95 },
          0.02,
        )
        .fromTo(
          el.querySelector("[data-frame]"),
          { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "expo.inOut" },
          0.06,
        )
        .fromTo(
          el.querySelector("[data-browser]"),
          { y: dir * 20 },
          { y: 0, duration: 1.05 },
          0.02,
        )
        .fromTo(
          el.querySelectorAll("[data-word]"),
          { yPercent: 112 },
          { yPercent: 0, duration: 0.85, stagger: 0.035 },
          0.08,
        )
        .fromTo(
          el.querySelectorAll("[data-meta]"),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.58, stagger: 0.055, ease: "power3.out" },
          0.16,
        );
    });

    return () => {
      cancelled = true;
      timeline?.kill();
    };
  }, [entering, active, direction]);

  if (total === 0) return null;
  const current = projects[active] ?? projects[0];

  const goTo = (index: number) => {
    const target = triggerRef.current;
    if (target) {
      const fraction = total === 1 ? 0.5 : (index + 0.02) / total;
      const top = target.start + (target.end - target.start) * fraction;
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }
    const project = projects[index];
    if (!project) return;
    document.getElementById(`project-${project.slug}`)?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <section ref={sectionRef} id="projects" className="relative isolate bg-bg">
      {/* Mobile / tablet: sequential editorial list (no pinned scroll). */}
      <div className="relative overflow-hidden border-y border-line py-16 md:py-20 lg:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_4%,rgba(53,20,90,0.7),transparent_58%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.16]" />
        </div>
        <div className="shell relative">
          <p className="eyebrow" data-motion="body">
            IBSAM® / Selected work <span className="text-accent">/ 03</span>
          </p>
          <h2
            data-motion="title"
            className="display mt-4 text-[clamp(2.3rem,7vw,3.8rem)] text-ink"
          >
            SELECTED WORK
            <span className="ml-1 align-super text-[0.42em] text-accent">®</span>
          </h2>
          <p className="mt-3 max-w-[38ch] font-editorial text-[clamp(1.1rem,2.6vw,1.35rem)] italic leading-snug text-lavender">
            Digital ideas. Thoughtful engineering. Distinctive experiences.
          </p>

          <div data-motion="list" className="mt-10 flex flex-col gap-8">
            {projects.map((project, index) => (
              <article
                key={project.slug}
                id={`project-${project.slug}`}
                className="scroll-mt-24 overflow-hidden rounded-[20px] border border-line bg-[linear-gradient(180deg,rgba(25,13,39,0.72),rgba(8,5,13,0.55))] p-4 sm:p-6 md:p-7"
              >
                <BrowserPreview project={project} sizes="(min-width: 768px) 700px, 92vw" />
                <div className="mt-7 border-t border-line pt-7">
                  <ProjectInfo project={project} index={index} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: one fixed visual stage. */}
      <div
        ref={stageRef}
        className="relative hidden h-screen w-full flex-col overflow-hidden bg-bg lg:flex"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_32%,rgba(53,20,90,0.72),transparent_55%),radial-gradient(circle_at_4%_94%,rgba(25,13,39,0.95),transparent_58%),radial-gradient(circle_at_92%_96%,rgba(113,57,184,0.16),transparent_52%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.13]" />
          <div className="ambient-drift absolute -right-24 top-[18%] h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.22),transparent_68%)] blur-2xl" />
          <p className="absolute -left-[2vw] bottom-[-4vw] select-none whitespace-nowrap font-display text-[24vw] font-bold leading-none tracking-[-0.075em] text-outline opacity-[0.055]">
            WORK
          </p>
          <div className="scan-line absolute inset-x-0 top-[34%] h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.16),transparent)]" />
        </div>

        {/* Section title + supporting copy */}
        <div className="shell relative z-20 flex shrink-0 flex-wrap items-end justify-between gap-x-8 gap-y-2 pb-2 pt-[72px]">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.45rem)] font-semibold leading-none tracking-[-0.045em] text-ink">
              SELECTED WORK
              <span className="ml-1 align-super font-display text-[0.46em] text-accent">
                ®
              </span>
            </h2>
            <p className="font-editorial text-[clamp(1rem,1.35vw,1.22rem)] italic leading-none text-lavender/90">
              Digital ideas. Thoughtful engineering. Distinctive experiences.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden gap-1.5 md:flex" aria-hidden>
              {projects.map((project, index) => (
                <span
                  key={project.slug}
                  className={`h-[3px] rounded-full transition-all duration-500 ${
                    index === active ? "w-9 bg-accent" : index < active ? "w-4 bg-accent/50" : "w-4 bg-line-strong"
                  }`}
                />
              ))}
            </span>
            <span
              className="font-mono text-[12px] uppercase tracking-[0.2em] text-ink tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {String(active + 1).padStart(2, "0")}{" "}
              <span className="text-muted">/ {String(total).padStart(2, "0")}</span>
            </span>
          </div>
        </div>

        {/* One active project in the stage */}
        <div className="relative z-10 min-h-0 flex-1">
          <div
            key={current.slug}
            ref={itemRef}
            data-item={active}
            className={`absolute inset-0 flex items-center ${entering ? "stage-pre" : ""}`}
          >
            <span
              aria-hidden
              data-watermark
              className="pointer-events-none absolute right-[1vw] top-1/2 -translate-y-1/2 select-none font-display text-[32vw] font-bold leading-none tracking-[-0.085em] text-outline opacity-[0.055]"
            >
              {String(active + 1).padStart(2, "0")}
            </span>

            {previous !== null && previous !== active && projects[previous] ? (
              <p
                key={`ghost-${previous}-${active}`}
                aria-hidden
                className="stage-ghost pointer-events-none absolute left-[4vw] top-[16%] z-0 max-w-[12ch] font-display text-[clamp(2.6rem,5.2vw,5.4rem)] font-bold uppercase leading-[0.86] tracking-[-0.05em] text-outline"
              >
                {projects[previous].title}
              </p>
            ) : null}
            <div className="shell relative z-10 grid h-full w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-10 xl:gap-16">
              <div className="min-w-0">
                <ProjectInfo project={current} index={active} />
              </div>
              <div className="min-w-0">
                <BrowserPreview
                  project={current}
                  priority
                  sizes="(min-width: 1280px) 52vw, 56vw"
                />
                {current.liveUrl ? (
                  <div className="mx-auto mt-5 flex w-full max-w-[730px] items-center justify-between gap-4">
                    <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                      {current.category} <span className="text-accent">/</span> {current.year}
                    </span>
                    <a
                      href={current.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-accent"
                    >
                      Explore live project
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-bg transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[12px]" aria-hidden />
                      </span>
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Progress rail with clickable project tabs */}
        <div className="shell relative z-20 flex shrink-0 items-end gap-6 pb-5 pt-1">
          <div className="flex flex-1 items-end gap-3 sm:gap-4" aria-label="Choose a project">
            {projects.map((project, index) => {
              const isActive = index === active;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`View project ${String(index + 1).padStart(2, "0")}: ${project.title}`}
                  aria-current={isActive ? "step" : undefined}
                  className="group relative flex min-w-0 flex-1 flex-col gap-2.5 pb-1 pt-2 text-left"
                >
                  <span
                    className={`font-mono text-[9px] tracking-[0.2em] transition-colors duration-300 ${
                      isActive ? "text-accent" : "text-muted/55 group-hover:text-silver"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`relative block h-[2px] w-full overflow-hidden rounded-full transition-colors duration-300 ${
                      isActive ? "bg-accent/25" : "bg-line-strong group-hover:bg-accent/30"
                    }`}
                  >
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-electric to-accent shadow-[0_0_12px_rgba(185,154,239,0.65)] transition-[width] duration-500 ease-out"
                      style={{
                        width:
                          index < active
                            ? "100%"
                            : index === active
                              ? total === 1
                                ? "100%"
                                : `${Math.min(100, Math.max(8, (progress * total - active) * 100))}%`
                              : "0%",
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex shrink-0 items-center gap-5 pb-0.5">
            <p className="hidden font-mono text-[8px] uppercase tracking-[0.22em] text-muted lg:block">
              {active < total - 1
                ? `Next — ${projects[active + 1].title}`
                : "End of exhibition"}
            </p>
            <span
              className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {String(active + 1).padStart(2, "0")} <span className="text-muted">/ {String(total).padStart(2, "0")}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
