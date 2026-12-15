"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Crosshair, X } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { skillSections } from "@/lib/skillCatalog";
import type { SkillItem } from "@/lib/queries";

type ProjectRef = { slug: string; title: string; technologies: string[] };

const tierLabel: Record<string, string> = {
  core: "Core",
  familiar: "Familiar",
  learning: "Learning",
};

const tierStyle: Record<string, string> = {
  core: "border-accent/50 text-accent",
  familiar: "border-line-strong text-ink",
  learning: "border-line text-muted",
};

function initials(name: string) {
  const parts = name.replace(/[^a-zA-Z0-9.# ]/g, "").split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function isImage(value: string) {
  return value.startsWith("/") || value.startsWith("http") || value.startsWith("data:");
}

function TechMark({ skill }: { skill: SkillItem }) {
  if (skill.icon && isImage(skill.icon)) {
    return (
      <span className="relative h-8 w-8 shrink-0 overflow-hidden border border-line bg-[#140B29]">
        <SafeImage
          src={skill.icon}
          alt=""
          fill
          sizes="32px"
          className="object-contain p-1"
          fallbackLabel={skill.name}
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[#140B29] font-mono text-[10px] tracking-[0.04em] text-muted"
    >
      {initials(skill.name)}
    </span>
  );
}

export default function SkillUniverse({
  skills,
  projects,
}: {
  skills: SkillItem[];
  projects: ProjectRef[];
}) {
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const explorer = useRef<HTMLDivElement>(null);

  const groups = Array.from(new Set(skills.map((skill) => skill.group)));
  const selected = skills.find((skill) => skill.name === selectedName) ?? null;

  const projectMap = new Map(projects.map((project) => [project.slug, project]));

  const derivedProjects = selected
    ? Array.from(
        new Set([
          ...selected.relatedProjects,
          ...projects
            .filter((project) =>
              project.technologies.some(
                (technology) => technology.toLowerCase() === selected.name.toLowerCase(),
              ),
            )
            .map((project) => project.slug),
        ]),
      )
        .map((slug) => projectMap.get(slug))
        .filter((project): project is ProjectRef => Boolean(project))
    : [];

  const relatedSkills = selected
    ? selected.related
        .map((name) => skills.find((skill) => skill.name === name))
        .filter((skill): skill is SkillItem => Boolean(skill))
    : [];

  const choose = (name: string) => {
    setSelectedName(name);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      window.setTimeout(() => {
        explorer.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 40);
    }
  };

  return (
    <div className="grid gap-10 xl:grid-cols-[1.38fr_0.62fr] xl:gap-12">
      <div className="min-w-0">
        {/* Architecture map */}
        <div className="relative overflow-hidden border border-line bg-[#0C051E] px-4 py-6 sm:px-6">
          <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-25" />
          <div className="relative flex items-center justify-between gap-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              Technical architecture map
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
              {skills.length} nodes
            </p>
          </div>

          <div className="relative mt-6 flex justify-center">
            <div className="relative border border-accent/40 bg-[#130A27] px-4 py-3 text-center">
              <span className="absolute left-0 top-0 h-2 w-2 border-l border-t border-accent" />
              <span className="absolute bottom-0 right-0 h-2 w-2 border-b border-r border-accent" />
              <p className="font-display text-[13px] tracking-[-0.01em] text-ink">MUHAMMAD IBSAM</p>
              <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                Full-stack developer node
              </p>
            </div>
          </div>

          <div className="mx-auto h-6 w-px bg-accent/30" aria-hidden />

          <div className="relative">
            <div className="absolute inset-x-[9%] top-0 h-px bg-accent/20" aria-hidden />
            <div className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-5">
              {skillSections.map((section) => {
                const count = skills.filter((skill) => skill.group === section.group).length;
                return (
                  <button
                    key={section.group}
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(`section-${section.number}`)
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }
                    className="group relative border border-line bg-[#150B2A] px-3 pb-3 pt-5 text-left transition-colors hover:border-accent/40"
                  >
                    <span
                      aria-hidden
                      className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 -translate-y-full bg-accent/20"
                    />
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                      {section.number}
                    </span>
                    <span className="mt-2 block text-[12px] leading-snug text-ink">
                      {section.group}
                    </span>
                    <span className="mt-2 block font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                      {count} technologies
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="mt-12 space-y-12">
          {skillSections.map((section) => {
            const items = skills.filter((skill) => skill.group === section.group);
            if (items.length === 0) return null;
            return (
              <section
                key={section.group}
                id={`section-${section.number}`}
                className="scroll-mt-28"
              >
                <div className="grid gap-3 border-b border-line pb-5 sm:grid-cols-[auto_1fr_auto] sm:items-baseline sm:gap-6">
                  <span className="font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgba(185,154,239,0.5)]">
                    {section.number}
                  </span>
                  <div>
                    <h2 className="font-display text-[clamp(1.15rem,2.2vw,1.55rem)] tracking-[-0.02em] text-ink">
                      {section.group}
                    </h2>
                    <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-muted">
                      {section.summary}
                    </p>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {items.map((skill) => {
                    const active = skill.name === selectedName;
                    return (
                      <li key={skill.id}>
                        <button
                          type="button"
                          onClick={() => choose(skill.name)}
                          aria-pressed={active}
                          className={`group flex w-full items-center gap-3 border px-3 py-3 text-left transition-colors ${
                            active
                              ? "border-accent/60 bg-accent/[0.06]"
                              : "border-line hover:border-line-strong"
                          }`}
                        >
                          <TechMark skill={skill} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] text-ink">{skill.name}</span>
                            <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                              {tierLabel[skill.tier] ?? skill.tier}
                            </span>
                          </span>
                          <ArrowUpRight
                            size={12}
                            aria-hidden
                            className={active ? "text-accent" : "text-[#3d3d3d]"}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {/* Explorer */}
      <div ref={explorer} className="min-w-0 xl:sticky xl:top-24 xl:self-start">
        <div className="border border-line bg-[#100722]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
              Skill explorer
            </p>
            {selected ? (
              <button
                type="button"
                onClick={() => setSelectedName(null)}
                className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
              >
                <X size={11} aria-hidden /> Close
              </button>
            ) : null}
          </div>

          {selected ? (
            <div className="px-5 py-5">
              <div className="flex items-start gap-3">
                <TechMark skill={selected} />
                <div className="min-w-0">
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                    {selected.group}
                  </p>
                  <h3 className="mt-1 font-display text-[1.4rem] leading-tight text-ink">
                    {selected.name}
                  </h3>
                </div>
              </div>

              <span
                className={`mt-4 inline-flex border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] ${
                  tierStyle[selected.tier] ?? tierStyle.familiar
                }`}
              >
                {tierLabel[selected.tier] ?? selected.tier}
              </span>

              {selected.summary ? (
                <p className="mt-4 text-[13px] leading-relaxed text-[#cfcfcf]">{selected.summary}</p>
              ) : null}

              {selected.usage ? (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                    How I use it
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{selected.usage}</p>
                </div>
              ) : null}

              <div className="mt-5 border-t border-line pt-4">
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                  Relevant projects
                </p>
                {derivedProjects.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {derivedProjects.map((project) => (
                      <li key={project.slug}>
                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-2 text-[13px] text-ink underline decoration-line-strong decoration-1 underline-offset-4 transition-colors hover:text-accent"
                        >
                          {project.title}
                          <ArrowUpRight size={11} aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[12px] leading-relaxed text-muted">
                    No public project on this site records this technology yet.
                  </p>
                )}
              </div>

              {relatedSkills.length > 0 ? (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                    Related technologies
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {relatedSkills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => choose(skill.name)}
                        className="border border-line px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        {skill.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="px-5 py-8">
              <Crosshair size={18} className="text-accent" aria-hidden />
              <p className="mt-4 font-display text-lg text-ink">Select a technology.</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Click any node to see what it is, how it is used here, the projects it appears in and
                the technologies it connects to.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-4">
                {(["core", "familiar", "learning"] as const).map((tier) => (
                  <div key={tier}>
                    <dt className="font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                      {tierLabel[tier]}
                    </dt>
                    <dd className="mt-1 font-display text-lg text-ink">
                      {String(skills.filter((skill) => skill.tier === tier).length).padStart(2, "0")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <p className="mt-4 border-l border-accent/40 pl-4 text-[12px] leading-relaxed text-muted">
          No percentage scores: a number cannot describe capability. Categories here separate what is
          used regularly from what is still being learned.
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted">No published skills yet.</p>
      ) : null}
    </div>
  );
}
