import Link from "next/link";
import { Save, ArrowLeft } from "lucide-react";
import { projectCategories } from "@/lib/projects";
import { saveProjectAction } from "@/app/admin/actions";

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  overview: string;
  purpose: string;
  problem: string;
  features: string;
  technologies: string;
  category: string;
  thumbnail: string;
  gallery: string;
  liveUrl: string;
  githubUrl: string;
  year: string;
  deployment: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  published: boolean;
  order: number;
};

function lines(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.join("\n") : "";
  } catch {
    return "";
  }
}

export default function ProjectForm({
  project,
  media,
}: {
  project?: ProjectRow;
  media: { url: string; filename: string }[];
}) {
  const categories = projectCategories.filter((category) => category !== "All");

  return (
    <form action={saveProjectAction} className="space-y-6">
      {project ? <input type="hidden" name="id" value={project.id} /> : null}

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-6">
          <section className="border border-line bg-[#100722] p-5">
            <p className="mono-label">Identity</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Title" name="title" defaultValue={project?.title} required />
              <Field
                label="Slug"
                name="slug"
                defaultValue={project?.slug}
                hint="Leave blank to generate from the title."
              />
            </div>
            <div className="mt-4">
              <Field
                label="Subtitle"
                name="subtitle"
                defaultValue={project?.subtitle}
                hint="One line shown under the title on the case study."
              />
            </div>
            <div className="mt-4">
              <Area
                label="Short description"
                name="description"
                defaultValue={project?.description}
                rows={3}
                hint="Used on cards and in search results."
              />
            </div>
          </section>

          <section className="border border-line bg-[#100722] p-5">
            <p className="mono-label">Case study copy</p>
            <div className="mt-4 space-y-4">
              <Area label="Overview" name="overview" defaultValue={project?.overview} rows={4} />
              <Area label="Purpose" name="purpose" defaultValue={project?.purpose} rows={3} />
              <Area label="Problem" name="problem" defaultValue={project?.problem} rows={3} />
            </div>
          </section>

          <section className="border border-line bg-[#100722] p-5">
            <p className="mono-label">Details</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Area
                label="Features"
                name="features"
                defaultValue={project ? lines(project.features) : ""}
                rows={7}
                hint="One feature per line."
              />
              <Area
                label="Technologies"
                name="technologies"
                defaultValue={project ? lines(project.technologies) : ""}
                rows={7}
                hint="One technology per line."
              />
            </div>
          </section>

          <section className="border border-line bg-[#100722] p-5">
            <p className="mono-label">SEO</p>
            <div className="mt-4 space-y-4">
              <Field label="SEO title" name="seoTitle" defaultValue={project?.seoTitle} />
              <Area
                label="SEO description"
                name="seoDescription"
                defaultValue={project?.seoDescription}
                rows={3}
              />
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="border border-line bg-[#100722] p-5">
            <p className="mono-label">Publishing</p>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="category" className="mono-label mb-2 block">
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  defaultValue={project?.category ?? "Frontend"}
                  className="field"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Year" name="year" defaultValue={project?.year ?? "2026"} />
                <Field
                  label="Order"
                  name="order"
                  type="number"
                  defaultValue={String(project?.order ?? 10)}
                />
              </div>
              <Field
                label="Deployment"
                name="deployment"
                defaultValue={project?.deployment ?? "Vercel"}
              />
              <div className="space-y-2 border-t border-line pt-4">
                <Checkbox
                  label="Featured on home page"
                  name="featured"
                  defaultChecked={project?.featured ?? false}
                />
                <Checkbox
                  label="Published (visible on the site)"
                  name="published"
                  defaultChecked={project?.published ?? true}
                />
              </div>
            </div>
          </section>

          <section className="border border-line bg-[#100722] p-5">
            <p className="mono-label">Links & media</p>
            <div className="mt-4 space-y-4">
              <Field
                label="Live URL"
                name="liveUrl"
                type="url"
                defaultValue={project?.liveUrl}
                required
              />
              <Field label="Repository URL" name="githubUrl" defaultValue={project?.githubUrl} />
              <Field
                label="Thumbnail path"
                name="thumbnail"
                defaultValue={project?.thumbnail}
                hint="e.g. /images/projects/hcm-lite.webp or an uploaded file."
              />
              <div>
                <label htmlFor="thumbnailFile" className="mono-label mb-2 block">
                  Upload thumbnail
                </label>
                <input
                  id="thumbnailFile"
                  name="thumbnailFile"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  className="field file:mr-3 file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-black"
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#5f5f5f]">
                  Replaces the path above. Max 6 MB · saved to the media library.
                </p>
              </div>
              <Area
                label="Gallery paths"
                name="gallery"
                defaultValue={project ? lines(project.gallery) : ""}
                rows={3}
                hint="One image path per line. Use the order controls on the edit page to reorder."
              />
              <div>
                <label htmlFor="galleryFiles" className="mono-label mb-2 block">
                  Add gallery images
                </label>
                <input
                  id="galleryFiles"
                  name="galleryFiles"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  multiple
                  className="field file:mr-3 file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-black"
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#5f5f5f]">
                  Appended after the paths above. Select several files at once.
                </p>
              </div>
              {media.length > 0 ? (
                <div>
                  <p className="mono-label mb-2">Uploaded media</p>
                  <div className="flex flex-wrap gap-2">
                    {media.slice(0, 12).map((asset) => (
                      <span
                        key={asset.url}
                        className="border border-line px-2 py-1 font-mono text-[9px] text-muted"
                      >
                        {asset.url}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button type="submit" className="btn btn-accent h-[46px] px-5 text-[12px]">
          <Save size={15} aria-hidden />
          {project ? "Save changes" : "Create project"}
        </button>
        <Link href="/admin/projects" className="btn btn-ghost h-[46px] px-5 text-[12px]">
          <ArrowLeft size={14} aria-hidden />
          Cancel
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  hint,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  hint?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mono-label mb-2 block">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="field"
      />
      {hint ? <p className="mt-1.5 text-[11px] leading-relaxed text-[#5f5f5f]">{hint}</p> : null}
    </div>
  );
}

function Area({
  label,
  name,
  defaultValue,
  rows = 4,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mono-label mb-2 block">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="field resize-y font-sans"
      />
      {hint ? <p className="mt-1.5 text-[11px] leading-relaxed text-[#5f5f5f]">{hint}</p> : null}
    </div>
  );
}

function Checkbox({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-3 text-[13px] text-[#d5d5d5]">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-3.5 w-3.5 accent-[#B99AEF]"
      />
      {label}
    </label>
  );
}
