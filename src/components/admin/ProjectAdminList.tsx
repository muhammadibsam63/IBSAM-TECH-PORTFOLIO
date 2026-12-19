"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Pencil,
  Search,
  Star,
  X,
} from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import {
  deleteProjectResultAction,
  duplicateProjectAction,
  moveProjectAction,
  toggleProjectFeatured,
  toggleProjectPublished,
} from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export type AdminProjectRow = {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  category: string;
  featured: boolean;
  published: boolean;
  order: number;
  year: string;
};

const PAGE_SIZE = 8;

export default function ProjectAdminList({ projects }: { projects: AdminProjectRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(0);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((project) => project.category))).sort(),
    [projects],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTerm =
        !term ||
        [project.title, project.slug, project.category, project.year]
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesStatus =
        status === "all" ||
        (status === "published" && project.published) ||
        (status === "draft" && !project.published) ||
        (status === "featured" && project.featured);
      const matchesCategory = category === "all" || project.category === category;
      return matchesTerm && matchesStatus && matchesCategory;
    });
  }, [projects, query, status, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const reset = () => {
    setQuery("");
    setStatus("all");
    setCategory("all");
    setPage(0);
  };

  return (
    <div>
      {/* Search + filters */}
      <div className="mt-6 flex flex-col gap-3 border border-line bg-[#100722] p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-project-search" className="sr-only">
            Search projects
          </label>
          <Search
            size={14}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            id="admin-project-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Search by title, slug or category"
            className="admin-input pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
            className="admin-input w-[150px]"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
            <option value="featured">Featured</option>
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(0);
            }}
            className="admin-input w-[170px]"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {query || status !== "all" || category !== "all" ? (
            <button
              type="button"
              onClick={reset}
              className="flex h-[38px] items-center gap-1.5 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
            >
              <X size={11} aria-hidden /> Reset
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
        <span>
          {filtered.length} of {projects.length} records
        </span>
        <span>
          {projects.filter((project) => project.published).length} published ·{" "}
          {projects.filter((project) => project.featured).length} featured
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 border border-line bg-[#100722] p-8 text-center">
          <p className="text-sm text-ink">No projects match this view.</p>
          <button
            type="button"
            onClick={reset}
            className="btn btn-ghost mt-4 h-[38px] px-4 text-[10px]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line border border-line bg-[#100722]">
          {visible.map((project) => (
            <li key={project.id} className="flex flex-wrap items-center gap-4 px-4 py-4 md:px-5">
              <div className="relative h-[54px] w-[86px] shrink-0 overflow-hidden border border-line bg-[#130A27]">
                <SafeImage
                  src={project.thumbnail}
                  alt=""
                  fill
                  sizes="86px"
                  className="object-cover object-top"
                  fallbackLabel=""
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14px] text-ink">{project.title}</p>
                  {project.featured ? (
                    <span className="border border-accent/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-accent">
                      Featured
                    </span>
                  ) : null}
                  <span
                    className={`border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] ${
                      project.published
                        ? "border-line-strong text-[#d5d5d5]"
                        : "border-[#5a3a00] text-[#d0b98a]"
                    }`}
                  >
                    {project.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  /projects/{project.slug} · {project.category} · order {project.order}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <form action={moveProjectAction}>
                  <input type="hidden" name="id" value={project.id} />
                  <input type="hidden" name="direction" value="up" />
                  <SubmitButton
                   
                    title="Move up"
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:text-ink"
                  >
                    <ChevronUp size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <form action={moveProjectAction}>
                  <input type="hidden" name="id" value={project.id} />
                  <input type="hidden" name="direction" value="down" />
                  <SubmitButton
                   
                    title="Move down"
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:text-ink"
                  >
                    <ChevronDown size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <form action={toggleProjectFeatured}>
                  <input type="hidden" name="id" value={project.id} />
                  <SubmitButton
                   
                    title={project.featured ? "Remove from featured" : "Mark as featured"}
                    className={`flex h-8 w-8 items-center justify-center border ${
                      project.featured ? "border-accent/50 text-accent" : "border-line text-muted"
                    }`}
                  >
                    <Star size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <form action={toggleProjectPublished}>
                  <input type="hidden" name="id" value={project.id} />
                  <SubmitButton
                   
                    title={project.published ? "Unpublish" : "Publish"}
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                  >
                    {project.published ? (
                      <EyeOff size={13} aria-hidden />
                    ) : (
                      <Eye size={13} aria-hidden />
                    )}
                  </SubmitButton>
                </form>
                <a
                  href={`/projects/${project.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  title="View live page"
                  className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                >
                  <ExternalLink size={13} aria-hidden />
                </a>
                <Link
                  href={`/admin/projects/${project.id}`}
                  title="Edit"
                  className="flex h-8 w-8 items-center justify-center border border-line-strong text-ink"
                >
                  <Pencil size={13} aria-hidden />
                </Link>
                <form action={duplicateProjectAction}>
                  <input type="hidden" name="id" value={project.id} />
                  <SubmitButton
                   
                    title="Duplicate as draft"
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                  >
                    <Copy size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <ConfirmDelete
                  id={project.id}
                  name={project.title}
                  action={deleteProjectResultAction}
                  description="This removes the project and its database record. Its uploaded images stay in the media library."
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 ? (
        <div className="mt-4 flex items-center justify-between border border-line bg-[#100722] px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            Page {safePage + 1} / {pageCount}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage(Math.max(0, safePage - 1))}
              disabled={safePage === 0}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
            >
              <ChevronLeft size={13} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
              disabled={safePage >= pageCount - 1}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
            >
              <ChevronRight size={13} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
