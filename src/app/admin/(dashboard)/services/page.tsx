import { Plus, Save, ArrowUp, ArrowDown, Layers } from "lucide-react";
import { db } from "@/lib/db";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import {
  deleteServiceResultAction,
  moveServiceAction,
  saveServiceAction,
} from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

/** Tags are stored as a JSON string; older rows may hold plain lines. */
function parseTags(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    // fall through to plain-text parsing
  }
  return value
    .split("\n")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default async function AdminServicesPage() {
  const rows = await db.service.findMany({ orderBy: [{ order: "asc" }] }).catch(() => []);
  const items = rows.map((row) => ({ ...row, tags: parseTags(row.tags) }));

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Content studio</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">SERVICES.</h1>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted">
          Services offered on the public site. They are ordered and can be published or hidden.
        </p>
      </header>

      <section className="mt-6 admin-panel p-5">
        <p className="admin-label">Add a service</p>
        <form action={saveServiceAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label className="admin-label mb-2 block">Title</label>
            <input name="title" required className="admin-input" placeholder="Custom Website Development" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Icon (optional)</label>
            <input name="icon" className="admin-input" placeholder="fa-solid fa-code" />
          </div>
          <div className="md:col-span-2">
            <label className="admin-label mb-2 block">Description</label>
            <textarea name="description" rows={3} className="admin-input resize-y" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Tags (one per line)</label>
            <textarea name="tags" rows={3} className="admin-input resize-y" placeholder="Next.js&#10;React" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Order</label>
            <input name="order" type="number" defaultValue={items.length} className="admin-input" />
          </div>
          <div className="flex items-end gap-4">
            <label className="flex h-[40px] items-center gap-2 text-[11px] text-muted">
              <input type="checkbox" name="published" defaultChecked className="h-3.5 w-3.5 accent-[#8B5CF6]" />
              Published
            </label>
            <SubmitButton className="btn btn-accent h-[40px] px-4 text-[10px]">
              <Plus size={13} aria-hidden /> Add service
            </SubmitButton>
          </div>
        </form>
      </section>

      <ul className="mt-6 divide-y divide-line border border-line bg-[#07131C]">
        {items.length === 0 ? (
          <li className="px-5 py-8 text-sm text-muted">No services yet.</li>
        ) : (
          items.map((item, index) => (
            <li key={item.id} className="px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-ink">{item.title}</p>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted">
                    {item.tags.join(" · ") || "No tags"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <form action={moveServiceAction}>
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
                  <form action={moveServiceAction}>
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
                  <ConfirmDelete id={item.id} name={item.title} action={deleteServiceResultAction} />
                </div>
              </div>

              <form action={saveServiceAction} className="mt-4 grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={item.id} />
                <div>
                  <label className="admin-label mb-2 block">Title</label>
                  <input name="title" defaultValue={item.title} className="admin-input" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Icon (optional)</label>
                  <input name="icon" defaultValue={item.icon} className="admin-input" />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label mb-2 block">Description</label>
                  <textarea name="description" rows={3} defaultValue={item.description} className="admin-input resize-y" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Tags (one per line)</label>
                  <textarea name="tags" rows={3} defaultValue={item.tags.join("\n")} className="admin-input resize-y" />
                </div>
                <div>
                  <label className="admin-label mb-2 block">Order</label>
                  <input name="order" type="number" defaultValue={item.order} className="admin-input" />
                </div>
                <div className="flex items-end gap-4">
                  <label className="flex h-[40px] items-center gap-2 text-[11px] text-muted">
                    <input type="checkbox" name="published" defaultChecked={item.published} className="h-3.5 w-3.5 accent-[#8B5CF6]" />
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
