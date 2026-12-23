"use client";

import { useEffect, useRef, useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { safeImageSrc } from "@/lib/images";
import { prefersReducedMotion } from "@/lib/gsap-client";
import { useShowcaseScroll } from "@/components/site/useShowcaseScroll";
import type { Project } from "@/lib/queries";

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((word, index, list) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
          <span data-word className="inline-block" style={{ ["--word-index" as string]: index }}>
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
  index,
}: {
  project: Project;
  priority?: boolean;
  sizes: string;
  index?: number;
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
      {/* Thumbnail text overlay: title + category/year readable on the image */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black/85 via-black/45 to-transparent"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
        <span className="min-w-0">
          <span
            data-thumb-title
            className="block truncate font-display text-[clamp(1.05rem,4.6vw,1.6rem)] font-bold uppercase leading-tight tracking-[-0.02em] text-white"
          >
            {project.title}
          </span>
          <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.22em] text-white/75 sm:text-[9px]">
            {project.category} · {project.year}
          </span>
        </span>
        {typeof index === "number" ? (
          <span className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.18em] text-accent">
            {String(index + 1).padStart(2, "0")}
          </span>
        ) : null}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-accent backdrop-blur-sm">
        <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
        Live
      </span>
    </div>
  );

  return (
    <div data-browser className="relative mx-auto w-full max-w-[730px]">
      <div
        aria-hidden
        className="ambient-drift pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(circle_at_55%_45%,rgba(139,92,246,0.5),transparent_66%)] blur-3xl"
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
          Live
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
          className="font-display text-[clamp(2rem,9vw,4.4rem)] font-semibold leading-[0.72] tracking-[-0.06em] text-accent"
          style={{ textShadow: "0 0 42px rgba(34,211,238,0.35)" }}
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

      <h3 className="mt-5 max-w-[14ch] font-display text-[clamp(1.55rem,4.4vw,3.9rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-ink">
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
        className="mt-3 line-clamp-1 max-w-[48ch] text-[13.5px] leading-relaxed text-silver/65"
      >
        {conciseDescription(project)}
      </p>

      <div data-meta className="mt-6 border-t border-line pt-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-muted">
          <i className="fa-solid fa-layer-group fa-fw mr-2 text-accent" aria-hidden />
          Stack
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
            className="group relative isolate inline-flex items-center gap-3 overflow-hidden rounded-full border border-accent/40 bg-[linear-gradient(120deg,rgba(34,211,238,0.16),rgba(139,92,246,0.08))] py-2 pl-6 pr-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink transition-colors duration-500 hover:border-accent hover:text-bg"
          >
            <span
              aria-hidden
              className="absolute inset-0 -z-10 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
            />
            <span className="relative">Explore</span>
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-accent text-bg transition-colors duration-500 group-hover:bg-bg group-hover:text-accent">
              <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[12px]" aria-hidden />
            </span>
          </a>
        ) : null}
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="group inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-silver/85 transition-colors hover:text-accent"
          >
            <i className="fa-brands fa-github fa-fw text-[16px] text-accent" aria-hidden />
            Code
            <i className="fa-solid fa-arrow-right fa-fw text-[9px] transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </a>
        ) : null}
      </div>
    </>
  );
}

/**
 * SELECTED WORK® — reference scroll flow.
 *
 * Left column is a tall list in normal page flow: each project block
 * scrolls up from below the viewport and the previous one moves up and
 * out. The right visual panel is sticky and crossfades to the project
 * whose block is crossing the viewport centre. No pinning.
 */
export default function ProjectExhibition({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);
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

  useShowcaseScroll(sectionRef, itemRefs, total, setActive);

  if (total === 0) return null;
  const current = projects[active] ?? projects[0];

  const goTo = (index: number) => {
    itemRefs.current[index]?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section ref={sectionRef} id="projects" className="relative isolate overflow-x-clip bg-bg">
      {/* Mobile / tablet: sequential editorial list. */}
      <div className="relative overflow-hidden border-y border-line py-12 md:py-20 lg:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_4%,rgba(10,60,70,0.7),transparent_58%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.16]" />
        </div>
        <div className="shell relative">
          <p className="eyebrow" data-motion="body">
            IBSAM® / Selected work <span className="text-accent">/ 03</span>
          </p>
          <h2 data-motion="title" className="display mt-4 text-[clamp(1.9rem,8.5vw,3.8rem)] text-ink">
            SELECTED WORK
            <span className="ml-1 align-super text-[0.42em] text-accent">®</span>
          </h2>
          <div data-motion="list" className="mt-8 flex flex-col gap-6">
            {projects.map((project, index) => (
              <article
                key={project.slug}
                id={`project-${project.slug}`}
                data-showcase-reveal
                className="scroll-mt-24 overflow-hidden rounded-[20px] border border-line bg-[linear-gradient(180deg,rgba(7,25,35,0.72),rgba(8,5,13,0.55))] p-4 sm:p-6 md:p-7"
              >
                <BrowserPreview project={project} index={index} sizes="(min-width: 768px) 700px, 92vw" />
                <div className="mt-5 border-t border-line pt-5">
                  <ProjectInfo project={project} index={index} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: scrolling left column + sticky right visual. */}
      <div className="relative hidden border-y border-line lg:block">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_12%,rgba(10,60,70,0.72),transparent_55%),radial-gradient(circle_at_4%_60%,rgba(7,25,35,0.95),transparent_58%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.13]" />
        </div>

        <div className="shell relative">
          {/* Section title */}
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 pb-4 pt-[88px]">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.45rem)] font-semibold leading-none tracking-[-0.045em] text-ink">
                SELECTED WORK
                <span className="ml-1 align-super font-display text-[0.46em] text-accent">®</span>
              </h2>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
              <i className="fa-solid fa-arrow-down fa-fw mr-2 text-accent" aria-hidden />
              Scroll
            </p>
          </div>

          <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-10 xl:gap-16">
            {/* Left: tall scrolling list, each block rises from below. */}
            <div className="min-w-0">
              {projects.map((project, index) => (
                <article
                  key={project.slug}
                  id={`project-${project.slug}`}
                  data-index={index}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  aria-current={index === active ? "true" : undefined}
                  data-showcase-reveal
                  data-active={index === active ? "true" : "false"}
                  className={`showcase-item flex min-h-[92vh] flex-col justify-center py-16 motion-reduce:transition-none ${
                    index === active ? "opacity-100" : "opacity-35"
                  }`}
                >
                  <ProjectInfo project={project} index={index} />
                  <p className="mt-10 flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
                    <span className="h-px w-10 bg-line-strong" aria-hidden />
                    {index < total - 1
                      ? `Next below — ${projects[index + 1].title}`
                      : "End of exhibition"}
                  </p>
                </article>
              ))}
            </div>

            {/* Right: sticky visual panel. */}
            <div className="sticky top-0 flex h-screen min-w-0 flex-col justify-center py-[72px]">
              <div className="mb-5 flex items-center justify-between gap-4">
                <span className="flex gap-1.5" aria-hidden>
                  {projects.map((project, index) => (
                    <span
                      key={project.slug}
                      className={`h-[3px] rounded-full transition-all duration-500 motion-reduce:transition-none ${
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
                  <span key={active} className="showcase-counter">
                    {String(active + 1).padStart(2, "0")}
                  </span>{" "}
                  <span className="text-muted">/ {String(total).padStart(2, "0")}</span>
                </span>
              </div>

              <div className="showcase-visual relative">
                <div
                  aria-hidden
                  className="showcase-glow pointer-events-none absolute -inset-14 -z-10 rounded-full bg-[radial-gradient(circle_at_55%_45%,rgba(139,92,246,0.55),transparent_66%)] blur-3xl"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-16 right-0 select-none font-display text-[9rem] font-bold leading-none tracking-[-0.08em] text-outline opacity-[0.07]"
                >
                  {String(active + 1).padStart(2, "0")}
                </span>
                {projects.map((project, index) => (
                  <div
                    key={project.slug}
                    aria-hidden={index !== active}
                    className={
                      index === active
                        ? "relative translate-y-0 scale-100 opacity-100 transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                        : "pointer-events-none invisible absolute inset-x-0 top-0 translate-y-14 scale-[0.955] opacity-0 transition-[opacity,transform,visibility] delay-[0ms,0ms,850ms] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    }
                  >
                    <BrowserPreview
                      project={project}
                      index={index}
                      priority={index === 0}
                      sizes="(min-width: 1280px) 52vw, 56vw"
                    />
                  </div>
                ))}
              </div>

              <div className="mx-auto mt-5 flex w-full max-w-[730px] items-center justify-between gap-4">
                <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                  {current.category} <span className="text-accent">/</span> {current.year}
                </span>
                {current.liveUrl ? (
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
                ) : null}
              </div>

              <div aria-hidden className="mx-auto mt-7 h-[2px] w-full max-w-[730px] overflow-hidden rounded-full bg-line">
                <span className="showcase-progress-fill block h-full w-full rounded-full bg-[linear-gradient(90deg,#8B5CF6,#22D3EE,#34D399)]" />
              </div>

              {/* Clickable progress rail */}
              <div className="mx-auto mt-6 flex w-full max-w-[730px] items-end gap-3" aria-label="Choose a project">
                {projects.map((project, index) => (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Scroll to project ${String(index + 1).padStart(2, "0")}: ${project.title}`}
                    aria-current={index === active ? "step" : undefined}
                    className="group flex min-w-0 flex-1 flex-col gap-2 pb-1 pt-2 text-left"
                  >
                    <span
                      className={`font-mono text-[9px] tracking-[0.2em] transition-colors duration-300 ${
                        index === active ? "text-accent" : "text-muted/55 group-hover:text-silver"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`block h-[2px] w-full rounded-full transition-colors duration-300 ${
                        index === active ? "bg-accent" : index < active ? "bg-accent/45" : "bg-line-strong group-hover:bg-accent/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
