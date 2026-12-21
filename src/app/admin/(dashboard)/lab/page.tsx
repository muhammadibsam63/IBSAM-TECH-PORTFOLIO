import { Plus, Trash2, Save, ArrowUp, ArrowDown, FlaskConical } from "lucide-react";
import { db } from "@/lib/db";
import {
  deleteLabExperimentAction,
  moveLabExperimentAction,
  saveLabExperimentAction,
  toggleLabEnabledAction,
  toggleLabPublishedAction,
} from "@/app/admin/actions";
import { LAB_CATEGORIES, labCatalog } from "@/lib/lab";
import SafeImage from "@/components/ui/SafeImage";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

function StatusBadge({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className={`border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] ${
        on ? "border-accent/40 text-accent" : "border-line text-muted"
      }`}
    >
      {label}
    </span>
  );
}

export default async function AdminLabPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const experiments = await db.labExperiment
    .findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] })
    .catch(() => []);

  const nextOrder = experiments.length;

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Content studio</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">LAB.</h1>
        <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-muted">
          The Lab manages the published content and visibility of experiments. The WebGL scene
          itself is a reviewed component — choosing a key attaches this entry to that implementation.
          Database records cannot inject arbitrary shader code.
        </p>
      </header>

      {params.error === "key" ? (
        <p className="mt-4 border border-[#5a3a00] bg-[#1a1204] px-4 py-3 text-[12px] text-[#e5c98c]">
          That experiment key has no reviewed implementation. Choose one of the implemented scenes.
        </p>
      ) : null}
      {params.error === "duplicate" ? (
        <p className="mt-4 border border-[#5a3a00] bg-[#1a1204] px-4 py-3 text-[12px] text-[#e5c98c]">
          Another experiment already uses that key. Each implementation can only be attached once.
        </p>
      ) : null}
      {params.saved ? (
        <p className="mt-4 border border-accent/30 bg-accent/[0.04] px-4 py-3 text-[12px] text-accent">
          Experiment saved and revalidated. The public Lab reflects it immediately.
        </p>
      ) : null}

      <section className="mt-6 border border-line bg-[#07131C] p-5">
        <div className="flex items-center gap-2">
          <FlaskConical size={14} className="text-accent" aria-hidden />
          <p className="mono-label">Add an experiment</p>
        </div>
        <form action={saveLabExperimentAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="key" className="mono-label mb-2 block">Implementation</label>
            <select id="key" name="key" className="field" defaultValue="particle-universe">
              {labCatalog.map((experiment) => (
                <option key={experiment.key} value={experiment.key}>
                  {experiment.title} — {experiment.category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="title" className="mono-label mb-2 block">Title</label>
            <input id="title" name="title" required className="field" placeholder="Particle Universe" />
          </div>
          <div>
            <label htmlFor="category" className="mono-label mb-2 block">Category</label>
            <select id="category" name="category" className="field" defaultValue="3D Objects">
              {LAB_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="order" className="mono-label mb-2 block">Order</label>
            <input id="order" name="order" type="number" defaultValue={nextOrder} className="field" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="description" className="mono-label mb-2 block">Description</label>
            <textarea id="description" name="description" rows={2} className="field resize-y" placeholder="What the experiment does" />
          </div>
          <div>
            <label htmlFor="previewFile" className="mono-label mb-2 block">Preview image (optional)</label>
            <input id="previewFile" name="previewFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="field" />
            <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#5f5f5f]">
              Without an image, the public card renders a generated plate.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex h-[46px] items-center gap-2 text-[11px] text-muted">
              <input type="checkbox" name="published" defaultChecked className="h-3.5 w-3.5 accent-[#22D3EE]" />
              Published
            </label>
            <label className="flex h-[46px] items-center gap-2 text-[11px] text-muted">
              <input type="checkbox" name="enabled" defaultChecked className="h-3.5 w-3.5 accent-[#22D3EE]" />
              Enabled
            </label>
            <SubmitButton className="btn btn-accent h-[46px] px-4 text-[12px]">
              <Plus size={14} aria-hidden />
              Add experiment
            </SubmitButton>
          </div>
        </form>
      </section>

      <ul className="mt-6 divide-y divide-line border border-line bg-[#07131C]">
        {experiments.length === 0 ? (
          <li className="px-5 py-8 text-sm text-muted">
            No experiments in the database yet. Add one above, or run the upgrade script to load the
            eight built-in scenes.
          </li>
        ) : (
          experiments.map((experiment, index) => (
            <li key={experiment.id}>
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="relative hidden h-10 w-14 shrink-0 overflow-hidden border border-line bg-[#0A1A2E] sm:block">
                    {experiment.previewImage ? (
                      <SafeImage
                        src={experiment.previewImage}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                        fallbackLabel={experiment.title}
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center font-mono text-[9px] text-[#4a4a4a]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-ink">{experiment.title}</span>
                    <span className="mt-0.5 block truncate font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                      {experiment.category} · {experiment.key} · #{experiment.order}
                    </span>
                  </span>
                  <StatusBadge on={experiment.published} label={experiment.published ? "Live" : "Draft"} />
                  <StatusBadge on={experiment.enabled} label={experiment.enabled ? "Enabled" : "Disabled"} />
                </summary>

                <div className="border-t border-line bg-[#050B12] px-5 py-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <form action={moveLabExperimentAction}>
                      <input type="hidden" name="id" value={experiment.id} />
                      <input type="hidden" name="direction" value="up" />
                      <SubmitButton
                       
                        disabled={index === 0}
                        aria-label={`Move ${experiment.title} up`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                      >
                        <ArrowUp size={12} aria-hidden />
                      </SubmitButton>
                    </form>
                    <form action={moveLabExperimentAction}>
                      <input type="hidden" name="id" value={experiment.id} />
                      <input type="hidden" name="direction" value="down" />
                      <SubmitButton
                       
                        disabled={index === experiments.length - 1}
                        aria-label={`Move ${experiment.title} down`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                      >
                        <ArrowDown size={12} aria-hidden />
                      </SubmitButton>
                    </form>

                    <form action={toggleLabPublishedAction}>
                      <input type="hidden" name="id" value={experiment.id} />
                      <SubmitButton
                       
                        className="border border-line px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
                      >
                        {experiment.published ? "Unpublish" : "Publish"}
                      </SubmitButton>
                    </form>
                    <form action={toggleLabEnabledAction}>
                      <input type="hidden" name="id" value={experiment.id} />
                      <SubmitButton
                       
                        className="border border-line px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
                      >
                        {experiment.enabled ? "Disable" : "Enable"}
                      </SubmitButton>
                    </form>
                  </div>

                  <form action={saveLabExperimentAction} className="grid gap-3 md:grid-cols-2">
                    <input type="hidden" name="id" value={experiment.id} />
                    <div>
                      <label htmlFor={`title-${experiment.id}`} className="mono-label mb-2 block">Title</label>
                      <input id={`title-${experiment.id}`} name="title" defaultValue={experiment.title} className="field" />
                    </div>
                    <div>
                      <label htmlFor={`key-${experiment.id}`} className="mono-label mb-2 block">Implementation key</label>
                      <select id={`key-${experiment.id}`} name="key" defaultValue={experiment.key} className="field">
                        {Array.from(
                          new Set([...labCatalog.map((entry) => entry.key), experiment.key]),
                        ).map((key) => {
                          const definition = labCatalog.find((entry) => entry.key === key);
                          return (
                            <option key={key} value={key}>
                              {definition ? `${definition.title} (${key})` : `${key} — no implementation`}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`category-${experiment.id}`} className="mono-label mb-2 block">Category</label>
                      <select id={`category-${experiment.id}`} name="category" defaultValue={experiment.category} className="field">
                        {LAB_CATEGORIES.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`order-${experiment.id}`} className="mono-label mb-2 block">Order</label>
                      <input id={`order-${experiment.id}`} name="order" type="number" defaultValue={experiment.order} className="field" />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor={`description-${experiment.id}`} className="mono-label mb-2 block">Description</label>
                      <textarea
                        id={`description-${experiment.id}`}
                        name="description"
                        rows={3}
                        defaultValue={experiment.description}
                        className="field resize-y"
                      />
                    </div>
                    <div>
                      <label htmlFor={`preview-${experiment.id}`} className="mono-label mb-2 block">Preview image path</label>
                      <input
                        id={`preview-${experiment.id}`}
                        name="previewImage"
                        defaultValue={experiment.previewImage}
                        className="field"
                        placeholder="/uploads/preview.webp"
                      />
                    </div>
                    <div>
                      <label htmlFor={`previewFile-${experiment.id}`} className="mono-label mb-2 block">Replace with upload</label>
                      <input
                        id={`previewFile-${experiment.id}`}
                        name="previewFile"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                        className="field"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-[11px] text-muted">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={experiment.published}
                        className="h-3.5 w-3.5 accent-[#22D3EE]"
                      />
                      Published
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-muted">
                      <input
                        type="checkbox"
                        name="enabled"
                        defaultChecked={experiment.enabled}
                        className="h-3.5 w-3.5 accent-[#22D3EE]"
                      />
                      Enabled
                    </label>
                    <div className="md:col-span-2">
                      <SubmitButton className="btn btn-accent h-[42px] px-4 text-[12px]">
                        <Save size={13} aria-hidden />
                        Save experiment
                      </SubmitButton>
                    </div>
                  </form>

                  <form action={deleteLabExperimentAction} className="mt-3">
                    <input type="hidden" name="id" value={experiment.id} />
                    <SubmitButton
                     
                      className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#e08b8b]"
                    >
                      <Trash2 size={12} aria-hidden />
                      Delete experiment
                    </SubmitButton>
                  </form>
                </div>
              </details>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
