import { Plus, Trash2, Save, ArrowUp, ArrowDown, GraduationCap } from "lucide-react";
import { db } from "@/lib/db";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import {
  deleteEducationResultAction,
  moveEducationAction,
  saveEducationAction,
} from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  const items = await db.education.findMany({ orderBy: [{ order: "asc" }] }).catch(() => []);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Content studio</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">EDUCATION.</h1>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted">
          Education and training records that appear on the public site. Keep this factual.
        </p>
      </header>

      <section className="mt-6 admin-panel p-5">
        <p className="admin-label">Add a record</p>
        <form action={saveEducationAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label className="admin-label mb-2 block">Institution</label>
            <input name="institution" required className="admin-input" placeholder="Saylani Mass IT Training" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Qualification</label>
            <input name="qualification" className="admin-input" placeholder="Web Development Course" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Field</label>
            <input name="field" className="admin-input" placeholder="Web development" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Period</label>
            <input name="period" className="admin-input" placeholder="Completed, Ongoing" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Grade / result</label>
            <input name="grade" className="admin-input" placeholder="Optional" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Order</label>
            <input name="order" type="number" defaultValue={items.length} className="admin-input" />
          </div>
          <div className="md:col-span-2">
            <label className="admin-label mb-2 block">Description</label>
            <textarea name="description" rows={3} className="admin-input resize-y" />
          </div>
          <div className="flex items-end gap-4">
            <label className="flex h-[40px] items-center gap-2 text-[11px] text-muted">
              <input type="checkbox" name="current" className="h-3.5 w-3.5 accent-[#B98CFF]" />
              Current
            </label>
            <label className="flex h-[40px] items-center gap-2 text-[11px] text-muted">
              <input type="checkbox" name="published" defaultChecked className="h-3.5 w-3.5 accent-[#B98CFF]" />
              Published
            </label>
            <SubmitButton className="btn btn-accent h-[40px] px-4 text-[10px]">
              <Plus size={13} aria-hidden /> Add record
            </SubmitButton>
          </div>
        </form>
      </section>

      <ul className="mt-6 divide-y divide-line border border-line bg-[#100722]">
        {items.length === 0 ? (
          <li className="px-5 py-8 text-sm text-muted">No education records yet.</li>
        ) : (
          items.map((item, index) => (
            <li key={item.id} className="px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] text-ink">{item.institution}</p>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted">
                    {item.qualification}
                    {item.field ? ` · ${item.field}` : ""}
                    {item.period ? ` · ${item.period}` : ""}
                    {item.current ? " · current" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <form action={moveEducationAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="up" />
                    <SubmitButton
                     
                      disabled={index === 0}
                      aria-label="Move up"
                      className="flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                    >
                      <ArrowUp size={12} aria-hidden />
                    </SubmitButton>
                  </form>
                  <form action={moveEducationAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="down" />
                    <SubmitButton
                     
                      disabled={index === items.length - 1}
                      aria-label="Move down"
                      className="flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                    >
                      <ArrowDown size={12} aria-hidden />
                    </SubmitButton>
                  </form>
                  <ConfirmDelete id={item.id} name={item.institution} action={deleteEducationResultAction} />
                </div>
              </div>

              <form action={saveEducationAction} className="mt-4 grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <div>
                  <label className="admin-label mb-2 block">Institution</label>
                  <input name="institution" defaultValue={item.institution} className="admin-input" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Qualification</label>
                  <input name="qualification" defaultValue={item.qualification} className="admin-input" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Field</label>
                  <input name="field" defaultValue={item.field} className="admin-input" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Period</label>
                  <input name="period" defaultValue={item.period} className="admin-input" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Grade / result</label>
                  <input name="grade" defaultValue={item.grade} className="admin-input" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Order</label>
                  <input name="order" type="number" defaultValue={item.order} className="admin-input" />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label mb-2 block">Description</label>
                  <textarea name="description" rows={2} defaultValue={item.description} className="admin-input resize-y" />
                </div>
                <div className="flex items-end gap-4">
                  <label className="flex h-[40px] items-center gap-2 text-[11px] text-muted">
                    <input type="checkbox" name="current" defaultChecked={item.current} className="h-3.5 w-3.5 accent-[#B98CFF]" />
                    Current
                  </label>
                  <label className="flex h-[40px] items-center gap-2 text-[11px] text-muted">
                    <input type="checkbox" name="published" defaultChecked={item.published} className="h-3.5 w-3.5 accent-[#B98CFF]" />
                    Published
                  </label>
                  <SubmitButton className="btn btn-accent h-[40px] px-4 text-[10px]">
                    <Save size={13} aria-hidden /> Save
                  </SubmitButton>
                </div>
              </form>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
