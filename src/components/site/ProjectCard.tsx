import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";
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
    <div className={`relative overflow-hidden border border-line bg-surface ${className}`}>
      <div className="flex items-center gap-2 border-b border-line bg-[#0A1E2A] px-3.5 py-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[#333]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#333]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#333]" />
        <span className="ml-2 min-w-0 flex-1 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
          {project.liveUrl.replace(/^https?:\/\//, "")}
        </span>
      </div>
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A1A2E]">
        <SafeImage
          src={firstImage(project.thumbnail)}
          alt={`${project.title} — project preview`}
          fill
          priority={priority}
          sizes={sizes}
          className={`object-cover object-top transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            interactive ? "group-hover:scale-[1.045]" : ""
          }`}
          fallbackLabel={project.title}
          fallback={
            <div className="absolute inset-0 flex items-center justify-center bg-grid-fine">
              <span className="font-display text-3xl text-muted">{project.title}</span>
            </div>
          }
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_62%,rgba(5,5,5,0.6))]" />
      </div>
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
