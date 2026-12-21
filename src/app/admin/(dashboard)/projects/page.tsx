import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { firstImage, parseGallery } from "@/lib/images";
import ProjectAdminList, { type AdminProjectRow } from "@/components/admin/ProjectAdminList";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await db.project
    .findMany({ orderBy: [{ order: "asc" }] })
    .catch(() => []);

  const rows: AdminProjectRow[] = projects.map((project) => ({
    id: project.id,
    title: project.title,
    slug: project.slug,
    thumbnail: firstImage(project.thumbnail, parseGallery(project.gallery)[0]) ?? "",
    category: project.category,
    featured: project.featured,
    published: project.published,
    order: project.order,
    year: project.year,
  }));

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="flex flex-col gap-4 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Content studio</p>
          <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">PROJECTS.</h1>
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
            Create, edit and publish case studies. Changes appear on the public archive
            immediately.
          </p>
        </div>
        <Link href="/admin/projects/new" className="btn btn-accent h-[42px] px-4 text-[12px]">
          <Plus size={14} aria-hidden />
          New project
        </Link>
      </header>

      {rows.length === 0 ? (
        <p className="mt-6 border border-line bg-[#07131C] p-8 text-sm text-muted">
          No projects yet. Create one, or run <code className="text-accent">bun run db:seed</code> to load the live projects.
        </p>
      ) : (
        <ProjectAdminList projects={rows} />
      )}
    </div>
  );
}
