import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectPreview } from "@/components/site/ProjectCard";
import SectionHeader from "@/components/site/SectionHeader";
import Reveal from "@/components/ui/Reveal";
import { getProject, getProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project" };
  return {
    title: project.seoTitle || `${project.title} — Case Study`,
    description: project.seoDescription || project.description,
    alternates: { canonical: `/projects/${slug}` },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const all = await getProjects();
  const index = all.findIndex((p) => p.slug === slug);
  const prev = index > 0 ? all[index - 1] : null;
  const next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;
  const related = all
    .filter((p) => p.slug !== slug && p.category === project.category)
    .slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pb-12 pt-[132px] md:pt-[160px]">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
        <div className="shell relative">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted"
          >
            <i className="fa-solid fa-arrow-left fa-fw text-[12px]" aria-hidden />
            Back to archive
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                {project.number} — {project.category}
              </p>
              <h1 className="display display-lg mt-4 max-w-[16ch]">
                {project.title.toUpperCase()}.
              </h1>
              <p className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-muted">
                {project.subtitle}
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                {project.year} — {project.deployment}
              </p>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-accent h-[46px] px-5 text-[12px]"
              >
                Live demo
                <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[12px]" aria-hidden />
              </a>
            </div>
          </div>

          <div className="mt-12">
            <ProjectPreview project={project} priority sizes="100vw" />
          </div>
        </div>
      </section>

      {/* META STRIP */}
      <section className="border-y border-line bg-[#050B12] py-6">
        <div className="shell grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="mono-label">Category</p>
            <p className="mt-2 text-[14px] text-ink">{project.category}</p>
          </div>
          <div>
            <p className="mono-label">Deployment</p>
            <p className="mt-2 text-[14px] text-ink">{project.deployment}</p>
          </div>
          <div>
            <p className="mono-label">Year</p>
            <p className="mt-2 text-[14px] text-ink">{project.year}</p>
          </div>
          <div>
            <p className="mono-label">Stack</p>
            <p className="mt-2 text-[14px] text-ink">
              {project.technologies.slice(0, 3).join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="py-20 md:py-28">
        <div className="shell grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="eyebrow">Overview</p>
            <h2 className="display mt-5 text-[clamp(1.8rem,3.6vw,2.9rem)]">
              WHAT IT IS.
            </h2>
          </div>
          <Reveal>
            <p data-reveal-item className="text-[16px] leading-relaxed text-[#d5d5d5]">
              {project.overview}
            </p>
            {project.description ? (
              <p data-reveal-item className="mt-6 text-[15px] leading-relaxed text-muted">
                {project.description}
              </p>
            ) : null}
          </Reveal>
        </div>
      </section>

      {/* PURPOSE + PROBLEM */}
      <section className="border-y border-line bg-[#050B12] py-20 md:py-28">
        <div className="shell grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <p className="eyebrow">Purpose</p>
            <h2 className="display mt-5 text-[clamp(1.6rem,3.2vw,2.6rem)]">
              WHY IT EXISTS.
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">{project.purpose}</p>
          </div>
          <div>
            <p className="eyebrow">Problem</p>
            <h2 className="display mt-5 text-[clamp(1.6rem,3.2vw,2.6rem)]">
              WHAT IT SOLVES.
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">{project.problem}</p>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      {project.features.length > 0 ? (
        <section className="py-20 md:py-28">
          <div className="shell">
            <SectionHeader
              eyebrow="Features"
              title={
                <>
                  WHAT IT DOES.
                </>
              }
              description="Verified from the live interface — no invented capabilities."
            />
            <div className="mt-12 grid gap-x-12 gap-y-0 md:grid-cols-2">
              {project.features.map((feature, index) => (
                <div
                  key={feature}
                  className="grid grid-cols-[44px_1fr] gap-4 border-t border-line py-5"
                >
                  <span className="font-mono text-[10px] tracking-[0.16em] text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[14px] leading-relaxed text-[#d5d5d5]">{feature}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* TECHNOLOGIES */}
      {project.technologies.length > 0 ? (
        <section className="border-y border-line bg-[#050B12] py-20 md:py-28">
          <div className="shell">
            <SectionHeader
              eyebrow="Technology"
              title={
                <>
                  HOW IT IS BUILT.
                </>
              }
            />
            <ul className="mt-12 flex flex-wrap gap-3">
              {project.technologies.map((tech) => (
                <li key={tech} className="chip text-[12px]">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* SHOWCASE */}
      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHeader
            eyebrow="Showcase"
            title={
              <>
                THE INTERFACE.
              </>
            }
            description="A real screenshot of the shipped product."
          />
          <div className="mt-12">
            <ProjectPreview project={project} sizes="100vw" />
          </div>
        </div>
      </section>

      {/* PREV / NEXT */}
      <section className="border-y border-line bg-[#050B12] py-16">
        <div className="shell grid gap-6 md:grid-cols-2">
          {prev ? (
            <Link
              href={`/projects/${prev.slug}`}
              className="group flex flex-col gap-2 border border-line p-6"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Previous
              </p>
              <p className="font-display text-2xl text-ink">{prev.title}</p>
              <p className="text-sm text-muted">{prev.subtitle}</p>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className="group flex flex-col gap-2 border border-line p-6 md:items-end md:text-right"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Next
              </p>
              <p className="font-display text-2xl text-ink">{next.title}</p>
              <p className="text-sm text-muted">{next.subtitle}</p>
            </Link>
          ) : null}
        </div>
      </section>

      {/* RELATED */}
      {related.length > 0 ? (
        <section className="py-20 md:py-28">
          <div className="shell">
            <SectionHeader eyebrow="Related" title={<>MORE IN {project.category.toUpperCase()}.</>} />
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {related.map((p, index) => (
                <div key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className="block">
                    <ProjectPreview project={p} sizes="(min-width: 768px) 30vw, 92vw" />
                  </Link>
                  <h3 className="mt-4 font-display text-xl text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="border-t border-line py-24">
        <div className="shell flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Next</p>
            <h2 className="display mt-5 max-w-[24ch] text-[clamp(1.8rem,3.6vw,2.9rem)]">
              WANT THE FULL STORY BEHIND A BUILD?
            </h2>
          </div>
          <Link href="/contact" className="btn btn-accent h-[50px] px-6">
            Ask me anything
            <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[13px]" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
