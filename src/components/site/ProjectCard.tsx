import Link from "next/link";
import DeviceMockup from "@/components/site/DeviceMockup";
import { firstImage } from "@/lib/images";
import type { Project } from "@/lib/queries";

/**
 * Project thumbnail. One 16:9 frame for every card so images never stretch,
 * crop differently or shift neighbouring rows.
 */
export function ProjectPreview({
  project,
  className = "",
  sizes = "(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 92vw",
  priority = false,
  interactive = false,
}: {
  project: Project;
  className?: string;
  sizes?: string;
  priority?: boolean;
  interactive?: boolean;
}) {
  return (
    <div className={`relative ${className}`}>
      <DeviceMockup
        src={firstImage(project.thumbnail)}
        title={project.title}
        priority={priority}
        sizes={sizes}
        className={interactive ? "transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]" : ""}
      >
        <span className="pointer-events-none absolute right-3 top-3 z-[3] inline-flex items-center gap-1.5 rounded-full bg-black/85 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-accent shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] backdrop-blur-sm">
          <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
          Live
        </span>
        <span className="pointer-events-none absolute left-3 top-3 z-[3] max-w-[68%] truncate rounded-full bg-black/85 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-white/85 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] backdrop-blur-sm">
          {project.liveUrl.replace(/^https?:\/\//, "")}
        </span>
      </DeviceMockup>
    </div>
  );
}

export default function ProjectCard({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  const number = project.number || String(index + 1).padStart(2, "0");
  const github = project.githubUrl?.trim();

  return (
    <article className="group flex h-full flex-col" data-project-card>
      <Link
        href={`/projects/${project.slug}`}
        className="block focus-visible:outline-offset-4"
        aria-label={`View the ${project.title} case study`}
      >
        <ProjectPreview project={project} interactive />
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-start justify-between gap-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
            {number}
            <span className="mx-2 text-[#4a4a4a]">/</span>
            <span className="text-muted">{project.category}</span>
          </p>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            {project.year}
          </span>
        </div>

        <h3 className="mt-3 font-display text-[1.45rem] leading-tight tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-accent">
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#a8a8a8]">
          {project.description}
        </p>

        <ul className="mt-5 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((tech) => (
            <li
              key={tech}
              className="border border-line px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#b0b0b0] transition-colors group-hover:border-line-strong"
            >
              {tech}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:text-accent"
          >
            View Project
            <i className="fa-solid fa-arrow-up-right-from-square text-[9px]" aria-hidden />
          </Link>

          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent"
            >
              Live Demo
              <i className="fa-solid fa-globe text-[9px]" aria-hidden />
            </a>
          ) : null}

          {github ? (
            <a
              href={github}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${project.title} on GitHub`}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent"
            >
              GitHub
              <i className="fa-brands fa-github text-[10px]" aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
