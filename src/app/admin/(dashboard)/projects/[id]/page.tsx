import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUp, ArrowDown, ExternalLink, Trash2 } from "lucide-react";
import ProjectForm from "@/components/admin/ProjectForm";
import SafeImage from "@/components/ui/SafeImage";
import { db } from "@/lib/db";
import { parseGallery } from "@/lib/images";
import { deleteProjectAction, reorderGalleryAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await db.project.findUnique({ where: { id } }).catch(() => null);
  if (!project) notFound();

  const media = await db.mediaAsset
    .findMany({ orderBy: { createdAt: "desc" }, take: 24 })
    .catch(() => []);

  const gallery = parseGallery(project.gallery);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="flex flex-col gap-4 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
          >
            <ArrowLeft size={13} aria-hidden />
            All projects
          </Link>
          <h1 className="display mt-5 text-[clamp(1.7rem,3.4vw,2.4rem)]">
            {project.title.toUpperCase()}.
          </h1>
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            /projects/{project.slug} · updated {project.updatedAt.toISOString().slice(0, 10)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/projects/${project.slug}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost h-[42px] px-4 text-[12px]"
          >
            View page
            <ExternalLink size={13} aria-hidden />
          </a>
          <form action={deleteProjectAction}>
            <input type="hidden" name="id" value={project.id} />
            <SubmitButton
             
              className="btn h-[42px] border border-[#5a2222] px-4 text-[12px] text-[#e08b8b]"
            >
              <Trash2 size={13} aria-hidden />
              Delete
            </SubmitButton>
          </form>
        </div>
      </header>

      {gallery.length > 0 ? (
        <section className="mt-7 border border-line bg-[#100722] p-5">
          <p className="mono-label">Gallery order</p>
          <p className="mt-2 text-[11px] leading-relaxed text-[#5f5f5f]">
            The first image leads the case study. Reorder with the arrows.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((src, index) => (
              <li key={`${src}-${index}`} className="border border-line bg-[#130A27]">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <SafeImage
                    src={src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 30vw, 90vw"
                    className="object-cover object-top"
                    fallbackLabel="Unavailable image"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-2">
                  <span className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                    {String(index + 1).padStart(2, "0")} · {src.split("/").pop()}
                  </span>
                  <div className="flex shrink-0 gap-1">
                    <form action={reorderGalleryAction}>
                      <input type="hidden" name="id" value={project.id} />
                      <input type="hidden" name="index" value={index} />
                      <input type="hidden" name="direction" value="up" />
                      <SubmitButton
                       
                        disabled={index === 0}
                        title="Move earlier"
                        className="flex h-7 w-7 items-center justify-center border border-line text-muted disabled:opacity-30"
                      >
                        <ArrowUp size={12} aria-hidden />
                      </SubmitButton>
                    </form>
                    <form action={reorderGalleryAction}>
                      <input type="hidden" name="id" value={project.id} />
                      <input type="hidden" name="index" value={index} />
                      <input type="hidden" name="direction" value="down" />
                      <SubmitButton
                       
                        disabled={index === gallery.length - 1}
                        title="Move later"
                        className="flex h-7 w-7 items-center justify-center border border-line text-muted disabled:opacity-30"
                      >
                        <ArrowDown size={12} aria-hidden />
                      </SubmitButton>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-7">
        <ProjectForm project={project} media={media} />
      </div>
    </div>
  );
}
