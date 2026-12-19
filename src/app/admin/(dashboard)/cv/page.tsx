import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  Upload,
  Trash2,
  FileText,
  ArrowUpRight,
  Check,
  Save,
  Printer,
} from "lucide-react";
import { db } from "@/lib/db";
import { FALLBACK_CV, getActiveCv } from "@/lib/profile";
import { formatEducationLines, formatSkillLines, getCvContent } from "@/lib/cv";
import {
  activateCvAction,
  deleteCvAction,
  saveCvContentAction,
  uploadCvAction,
} from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminCvPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;

  const [documents, cv, projects, certificates] = await Promise.all([
    db.cvDocument.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []),
    getCvContent(),
    db.project.findMany({ orderBy: [{ order: "asc" }] }).catch(() => []),
    db.certificate.findMany({ orderBy: [{ order: "asc" }] }).catch(() => []),
  ]);

  const active = await getActiveCv();
  const downloadHref = active?.url ?? FALLBACK_CV;

  return (
    <div className="mx-auto max-w-[1080px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Documents</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">CV.</h1>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
          The active PDF is served from the stable public endpoint{" "}
          <code className="text-accent">/cv/download</code>, so every Download CV button on the
          site always resolves to the current document. The resume page is{" "}
          <code className="text-accent">/cv</code>.
        </p>
      </header>

      {saved ? (
        <p className="mt-5 flex items-center gap-2 border border-accent/40 bg-accent/[0.05] p-4 text-[13px] text-accent">
          <CheckCircle2 size={14} aria-hidden />
          {saved === "content"
            ? "Resume content saved and published to /cv."
            : "CV uploaded, activated and published."}
        </p>
      ) : null}
      {error ? (
        <p className="mt-5 flex items-start gap-2 border border-[#5a3a00] bg-[#1a1305] p-4 text-[13px] text-[#d0b98a]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          {error === "size"
            ? "That PDF is larger than 4 MB."
            : error === "type"
              ? "Only PDF files are accepted."
              : "Choose a PDF file before uploading."}
        </p>
      ) : null}

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="border border-line bg-[#100722] p-5">
          <p className="mono-label">Active document</p>
          <div className="mt-4 flex items-start gap-3 border border-line bg-[#130A27] p-4">
            <FileText size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-[13px] text-ink">{active?.filename ?? "Bundled CV PDF"}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                {active ? formatBytes(active.size) : "Bundled with the project"} ·{" "}
                {active ? active.createdAt.toISOString().slice(0, 10) : "static fallback"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={downloadHref}
              target="_blank"
              rel="noreferrer"
              className="btn btn-accent h-[40px] px-4 text-[11px]"
            >
              <ArrowUpRight size={13} aria-hidden /> Open PDF
            </Link>
            <Link href="/cv" target="_blank" rel="noreferrer" className="btn btn-ghost h-[40px] px-4 text-[11px]">
              Public CV page
            </Link>
            <Link href="/cv/download" className="btn btn-ghost h-[40px] px-4 text-[11px]">
              Download endpoint
            </Link>
            <Link
              href="/cv/Muhammad-Ibsam-CV-ATS.pdf"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost h-[40px] px-4 text-[11px]"
            >
              ATS edition
            </Link>
          </div>

          {/* Inline preview of the published document. */}
          <div className="mt-5 overflow-hidden border border-line bg-[#130A27]">
            <div className="flex items-center justify-between border-b border-line px-3 py-2">
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">Preview</p>
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-[#5f5f5f]">
                PDF
              </p>
            </div>
            <iframe
              src={downloadHref}
              title="Active CV preview"
              className="h-[300px] w-full bg-white"
            />
          </div>
          <p className="mt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-[#5f5f5f]">
            Public URL: {downloadHref}
          </p>
        </div>

        <form action={uploadCvAction} className="border border-line bg-[#100722] p-5">
          <p className="mono-label">Upload new CV</p>
          <div className="mt-4">
            <label htmlFor="cv" className="mono-label block">
              PDF file
            </label>
            <input
              id="cv"
              name="cv"
              type="file"
              accept="application/pdf"
              required
              className="mt-2 w-full border border-line bg-[#130A27] p-2 text-[11px] text-muted file:mr-3 file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-black"
            />
          </div>
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
            PDF only · max 4 MB · becomes active immediately
          </p>
          <SubmitButton className="btn btn-accent mt-5 h-[44px] w-full px-4 text-[12px]">
            <Upload size={14} aria-hidden /> Upload, activate and publish
          </SubmitButton>

          <div className="mt-6 border-t border-line pt-5">
            <p className="mono-label">Publish checklist</p>
            <ul className="mt-3 flex flex-col gap-2 text-[12px] text-muted">
              {[
                "PDF stored in persistent storage",
                "Metadata saved in the database",
                "Active reference updated",
                "Published to /cv and /cv/download",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={12} className="mt-1 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </form>
      </section>

      {/* ---------------------------- resume content ---------------------------- */}
      <form action={saveCvContentAction} className="mt-6 border border-line bg-[#100722]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="font-display text-[15px] text-ink">Resume content</p>
            <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Drives the public /cv page
            </p>
          </div>
          <SubmitButton className="btn btn-accent h-[40px] px-4 text-[11px]">
            <Save size={13} aria-hidden /> Save and publish
          </SubmitButton>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="summary" className="mono-label block">
              Professional summary
            </label>
            <textarea
              id="summary"
              name="summary"
              rows={4}
              defaultValue={cv.summary}
              className="field mt-2 resize-y text-[13px]"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="objective" className="mono-label block">
              Career objective
            </label>
            <textarea
              id="objective"
              name="objective"
              rows={3}
              defaultValue={cv.objective}
              className="field mt-2 resize-y text-[13px]"
            />
          </div>

          <div>
            <label htmlFor="availability" className="mono-label block">
              Availability line
            </label>
            <input
              id="availability"
              name="availability"
              defaultValue={cv.availability}
              className="field mt-2 text-[13px]"
            />
          </div>

          <div>
            <label htmlFor="internship" className="mono-label block">
              Internship availability
            </label>
            <input
              id="internship"
              name="internship"
              defaultValue={cv.internship}
              className="field mt-2 text-[13px]"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="skills" className="mono-label block">
              Technical skills — one group per line, format <code>Group: item · item</code>
            </label>
            <textarea
              id="skills"
              name="skills"
              rows={7}
              defaultValue={formatSkillLines(cv.skills)}
              className="field mt-2 resize-y font-mono text-[12px] leading-relaxed"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="education" className="mono-label block">
              Education — one entry per line, format <code>Title | detail | period</code>
            </label>
            <textarea
              id="education"
              name="education"
              rows={4}
              defaultValue={formatEducationLines(cv.education)}
              className="field mt-2 resize-y font-mono text-[12px] leading-relaxed"
            />
          </div>

          <fieldset className="border border-line p-4">
            <legend className="px-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              Projects included in CV
            </legend>
            <div className="mt-2 flex max-h-[190px] flex-col gap-2 overflow-y-auto pr-1">
              {projects.map((project) => (
                <label key={project.id} className="flex items-center gap-2 text-[12px] text-[#c8c8c8]">
                  <input
                    type="checkbox"
                    name="projectSlugs"
                    value={project.slug}
                    defaultChecked={cv.projectSlugs.includes(project.slug)}
                    className="accent-[#B99AEF]"
                  />
                  {project.title}
                  {project.published ? null : (
                    <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#7f7f7f]">
                      draft
                    </span>
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="border border-line p-4">
            <legend className="px-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              Certifications included in CV
            </legend>
            {certificates.length === 0 ? (
              <p className="mt-2 text-[12px] text-muted">No certificates stored yet.</p>
            ) : (
              <div className="mt-2 flex max-h-[190px] flex-col gap-2 overflow-y-auto pr-1">
                {certificates.map((cert) => (
                  <label key={cert.id} className="flex items-center gap-2 text-[12px] text-[#c8c8c8]">
                    <input
                      type="checkbox"
                      name="certificateIds"
                      value={cert.id}
                      defaultChecked={cv.certificateIds.includes(cert.id)}
                      className="accent-[#B99AEF]"
                    />
                    {cert.title}
                  </label>
                ))}
              </div>
            )}
            <p className="mt-2 font-mono text-[8px] uppercase leading-relaxed tracking-[0.12em] text-[#5f5f5f]">
              No selection means every published certificate is listed.
            </p>
          </fieldset>
        </div>
      </form>

      <section className="mt-6 border border-line bg-[#100722]">
        <div className="border-b border-line px-5 py-4">
          <p className="font-display text-[15px] text-ink">Document history</p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            {documents.length} uploaded file{documents.length === 1 ? "" : "s"} · previous versions
            are kept
          </p>
        </div>
        {documents.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted">
            No uploaded CV yet — the bundled PDF is served from the /cv/download fallback.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {documents.map((document) => (
              <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[13px] text-ink">
                    <FileText size={13} className="text-accent" aria-hidden />
                    <span className="truncate">{document.filename}</span>
                    {document.active ? (
                      <span className="inline-flex items-center gap-1 border border-accent/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-accent">
                        <Check size={9} aria-hidden /> Active
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    {formatBytes(document.size)} ·{" "}
                    {document.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={document.url}
                    target="_blank"
                    rel="noreferrer"
                    className="border border-line px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted"
                  >
                    Open
                  </Link>
                  {document.active ? null : (
                    <form action={activateCvAction}>
                      <input type="hidden" name="id" value={document.id} />
                      <SubmitButton
                       
                        className="border border-accent/40 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-accent"
                      >
                        Set active
                      </SubmitButton>
                    </form>
                  )}
                  <form action={deleteCvAction}>
                    <input type="hidden" name="id" value={document.id} />
                    <SubmitButton
                     
                      className="inline-flex items-center gap-1.5 border border-[#5a2222] px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#e08b8b]"
                    >
                      <Trash2 size={10} aria-hidden /> Delete
                    </SubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-line px-5 py-4">
        <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted">
          <Printer size={11} className="mr-1.5 inline" aria-hidden />
          The /cv page also has a print button for an A4 paper copy.
        </p>
        <Link href="/cv" className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
          Open resume page
        </Link>
      </div>

      <p className="mt-6 border-l border-accent/40 pl-5 text-sm leading-relaxed text-muted">
        Storage note: uploads go to Vercel Blob when a token is configured and to{" "}
        <code className="text-accent">public/uploads</code> during local development. A new PDF is
        served from <code className="text-accent">/cv/download</code> straight after uploading.
      </p>
    </div>
  );
}
