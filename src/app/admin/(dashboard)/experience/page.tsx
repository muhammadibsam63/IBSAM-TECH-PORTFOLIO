import { Plus, Trash2, Save, ArrowUp, ArrowDown } from "lucide-react";
import { db } from "@/lib/db";
import {
  deleteExperienceAction,
  moveExperienceAction,
  saveExperienceAction,
} from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

const categories = ["Education", "Training", "Projects", "Competition", "Learning", "Milestone"];

export default async function AdminExperiencePage() {
  const items = await db.experience
    .findMany({ orderBy: [{ order: "asc" }] })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Content studio</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">EXPERIENCE.</h1>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted">
          Milestones drive the public career timeline. Keep this factual — education, training,
          hackathons and project work. The expandable detail appears when a visitor opens a milestone.
        </p>
      </header>

      <section className="mt-6 border border-line bg-[#07131C] p-5">
        <p className="mono-label">Add a milestone</p>
        <form action={saveExperienceAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="title" className="mono-label mb-2 block">Title</label>
            <input id="title" name="title" required className="field" placeholder="SMIT Training" />
          </div>
          <div>
            <label htmlFor="organisation" className="mono-label mb-2 block">Organisation</label>
            <input id="organisation" name="organisation" className="field" placeholder="Saylani Mass IT Training" />
          </div>
          <div>
            <label htmlFor="category" className="mono-label mb-2 block">Category</label>
            <select id="category" name="category" className="field" defaultValue="Milestone">
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="period" className="mono-label mb-2 block">Date / period label</label>
            <input id="period" name="period" className="field" placeholder="Ongoing, Completed, 2025…" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="description" className="mono-label mb-2 block">Description</label>
            <textarea id="description" name="description" rows={2} className="field resize-y" placeholder="What happened" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="details" className="mono-label mb-2 block">Expanded detail (optional)</label>
            <textarea id="details" name="details" rows={2} className="field resize-y" placeholder="Shown when a visitor expands the milestone" />
          </div>
          <div>
            <label htmlFor="order" className="mono-label mb-2 block">Order</label>
            <input id="order" name="order" type="number" defaultValue={items.length} className="field" />
          </div>
          <div className="flex items-end gap-3">
            <label className="flex h-[46px] items-center gap-2 text-[11px] text-muted">
              <input type="checkbox" name="published" defaultChecked className="h-3.5 w-3.5 accent-[#22D3EE]" />
              Published
            </label>
            <SubmitButton className="btn btn-accent h-[46px] px-4 text-[12px]">
              <Plus size={14} aria-hidden />
              Add milestone
            </SubmitButton>
          </div>
        </form>
      </section>

      <ul className="mt-6 divide-y divide-line border border-line bg-[#07131C]">
        {items.length === 0 ? (
          <li className="px-5 py-8 text-sm text-muted">
            No milestones yet. Run the seed script or add one above.
          </li>
        ) : (
          items.map((item, index) => (
            <li key={item.id}>
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-ink">{item.title}</span>
                    <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      {item.category}
                      {item.organisation ? ` · ${item.organisation}` : ""}
                      {item.period ? ` · ${item.period}` : ""}
                    </span>
                  </span>
                  {!item.published ? (
                    <span className="border border-[#5a3a00] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#d0b98a]">
                      Hidden
                    </span>
                  ) : null}
                </summary>

                <div className="border-t border-line bg-[#050B12] px-5 py-4">
                  <div className="mb-3 flex items-center gap-2">
                    <form action={moveExperienceAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="up" />
                      <SubmitButton
                       
                        disabled={index === 0}
                        aria-label={`Move ${item.title} up`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                      >
                        <ArrowUp size={12} aria-hidden />
                      </SubmitButton>
                    </form>
                    <form action={moveExperienceAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="down" />
                      <SubmitButton
                       
                        disabled={index === items.length - 1}
                        aria-label={`Move ${item.title} down`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                      >
                        <ArrowDown size={12} aria-hidden />
                      </SubmitButton>
                    </form>
                    <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#5f5f5f]">
                      Position {index + 1} of {items.length}
                    </span>
                  </div>

                  <form action={saveExperienceAction} className="grid gap-3 md:grid-cols-2">
                    <input type="hidden" name="id" value={item.id} />
                    <div>
                      <label htmlFor={`title-${item.id}`} className="mono-label mb-2 block">Title</label>
                      <input id={`title-${item.id}`} name="title" defaultValue={item.title} className="field" />
                    </div>
                    <div>
                      <label htmlFor={`org-${item.id}`} className="mono-label mb-2 block">Organisation</label>
                      <input id={`org-${item.id}`} name="organisation" defaultValue={item.organisation} className="field" />
                    </div>
                    <div>
                      <label htmlFor={`cat-${item.id}`} className="mono-label mb-2 block">Category</label>
                      <select id={`cat-${item.id}`} name="category" defaultValue={item.category} className="field">
                        {Array.from(new Set([...categories, item.category])).map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`period-${item.id}`} className="mono-label mb-2 block">Date / period label</label>
                      <input id={`period-${item.id}`} name="period" defaultValue={item.period} className="field" />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor={`desc-${item.id}`} className="mono-label mb-2 block">Description</label>
                      <textarea id={`desc-${item.id}`} name="description" rows={3} defaultValue={item.description} className="field resize-y" />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor={`details-${item.id}`} className="mono-label mb-2 block">Expanded detail</label>
                      <textarea id={`details-${item.id}`} name="details" rows={3} defaultValue={item.details} className="field resize-y" />
                    </div>
                    <div>
                      <label htmlFor={`order-${item.id}`} className="mono-label mb-2 block">Order</label>
                      <input id={`order-${item.id}`} name="order" type="number" defaultValue={item.order} className="field" />
                    </div>
                    <label className="flex items-end gap-2 pb-3 text-[11px] text-muted">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={item.published}
                        className="h-3.5 w-3.5 accent-[#22D3EE]"
                      />
                      Published on the site
                    </label>
                    <div className="flex gap-2 md:col-span-2">
                      <SubmitButton className="btn btn-accent h-[42px] px-4 text-[12px]">
                        <Save size={13} aria-hidden />
                        Save milestone
                      </SubmitButton>
                    </div>
                  </form>

                  <form action={deleteExperienceAction} className="mt-3">
                    <input type="hidden" name="id" value={item.id} />
                    <SubmitButton
                     
                      className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#e08b8b]"
                    >
                      <Trash2 size={12} aria-hidden />
                      Delete entry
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
