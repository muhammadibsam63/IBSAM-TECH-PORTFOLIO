import { Plus, Trash2, Save, ArrowUp, ArrowDown } from "lucide-react";
import { db } from "@/lib/db";
import {
  deleteSkillAction,
  moveSkillAction,
  saveSkillAction,
} from "@/app/admin/actions";
import { skillSections } from "@/lib/skillCatalog";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

function parseList(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

const tiers = [
  { value: "core", label: "Core" },
  { value: "familiar", label: "Familiar" },
  { value: "learning", label: "Learning" },
];

export default async function AdminSkillsPage() {
  const skills = await db.skill
    .findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Content studio</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">SKILLS.</h1>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted">
          Every published skill appears in the public technology universe. The summary, usage note,
          icon, related technologies and relevant projects all drive the interactive explorer.
        </p>
      </header>

      <section className="mt-6 border border-line bg-[#07131C] p-5">
        <p className="mono-label">Add a technology</p>
        <form action={saveSkillAction} className="mt-4 grid gap-3 md:grid-cols-[1.4fr_1.2fr_1fr_90px_auto] md:items-end">
          <div>
            <label htmlFor="name" className="mono-label mb-2 block">Name</label>
            <input id="name" name="name" required className="field" placeholder="TypeScript" />
          </div>
          <div>
            <label htmlFor="group" className="mono-label mb-2 block">Discipline</label>
            <select id="group" name="group" className="field" defaultValue="Frontend Engineering">
              {skillSections.map((section) => (
                <option key={section.group} value={section.group}>{section.group}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tier" className="mono-label mb-2 block">Tier</label>
            <select id="tier" name="tier" className="field" defaultValue="familiar">
              {tiers.map((tier) => (
                <option key={tier.value} value={tier.value}>{tier.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="order" className="mono-label mb-2 block">Order</label>
            <input id="order" name="order" type="number" defaultValue={skills.length} className="field" />
          </div>
          <SubmitButton className="btn btn-accent h-[46px] px-4 text-[12px]">
            <Plus size={14} aria-hidden />
            Add
          </SubmitButton>
          <input type="hidden" name="published" value="on" />
        </form>
      </section>

      <div className="mt-6 space-y-6">
        {skillSections.map((section) => {
          const items = skills.filter((skill) => skill.group === section.group);
          return (
            <section key={section.group} className="border border-line bg-[#07131C]">
              <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                    {section.number}
                  </span>
                  <p className="font-display text-[15px] text-ink">{section.group}</p>
                </div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  {items.length} items
                </p>
              </div>

              {items.length === 0 ? (
                <p className="px-5 py-6 text-sm text-muted">
                  Nothing in this discipline yet. Add a technology above.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {items.map((skill, index) => (
                    <li key={skill.id}>
                      <details className="group">
                        <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              skill.tier === "core"
                                ? "bg-accent"
                                : skill.tier === "familiar"
                                  ? "bg-[#d5d5d5]"
                                  : "bg-[#4a4a4a]"
                            }`}
                          />
                          <span className="flex-1 truncate text-[13px] text-ink">{skill.name}</span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                            {skill.tier} · #{skill.order}
                          </span>
                          {skill.summary ? (
                            <span className="hidden font-mono text-[8px] uppercase tracking-[0.12em] text-[#5f5f5f] sm:inline">
                              Documented
                            </span>
                          ) : null}
                          {!skill.published ? (
                            <span className="border border-[#5a3a00] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#d0b98a]">
                              Hidden
                            </span>
                          ) : null}
                        </summary>

                        <div className="border-t border-line bg-[#050B12] px-5 py-4">
                          <div className="mb-3 flex items-center gap-2">
                            <form action={moveSkillAction}>
                              <input type="hidden" name="id" value={skill.id} />
                              <input type="hidden" name="direction" value="up" />
                              <SubmitButton
                               
                                disabled={index === 0}
                                aria-label={`Move ${skill.name} up`}
                                className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                              >
                                <ArrowUp size={12} aria-hidden />
                              </SubmitButton>
                            </form>
                            <form action={moveSkillAction}>
                              <input type="hidden" name="id" value={skill.id} />
                              <input type="hidden" name="direction" value="down" />
                              <SubmitButton
                               
                                disabled={index === items.length - 1}
                                aria-label={`Move ${skill.name} down`}
                                className="inline-flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
                              >
                                <ArrowDown size={12} aria-hidden />
                              </SubmitButton>
                            </form>
                            <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#5f5f5f]">
                              Position {index + 1} of {items.length}
                            </span>
                          </div>

                          <form action={saveSkillAction} className="grid gap-3 md:grid-cols-2">
                            <input type="hidden" name="id" value={skill.id} />
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`name-${skill.id}`}>Name</label>
                              <input id={`name-${skill.id}`} name="name" defaultValue={skill.name} className="field" />
                            </div>
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`group-${skill.id}`}>Discipline</label>
                              <select id={`group-${skill.id}`} name="group" defaultValue={skill.group} className="field">
                                {skillSections.map((entry) => (
                                  <option key={entry.group} value={entry.group}>{entry.group}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`tier-${skill.id}`}>Tier</label>
                              <select id={`tier-${skill.id}`} name="tier" defaultValue={skill.tier} className="field">
                                {tiers.map((tier) => (
                                  <option key={tier.value} value={tier.value}>{tier.label}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`icon-${skill.id}`}>
                                Icon path or URL
                              </label>
                              <input
                                id={`icon-${skill.id}`}
                                name="icon"
                                defaultValue={skill.icon}
                                className="field"
                                placeholder="/uploads/icon.svg"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="mono-label mb-2 block" htmlFor={`summary-${skill.id}`}>
                                Short explanation
                              </label>
                              <textarea
                                id={`summary-${skill.id}`}
                                name="summary"
                                rows={2}
                                defaultValue={skill.summary}
                                className="field resize-y"
                                placeholder="One sentence describing the technology."
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="mono-label mb-2 block" htmlFor={`usage-${skill.id}`}>
                                How I use it
                              </label>
                              <textarea
                                id={`usage-${skill.id}`}
                                name="usage"
                                rows={2}
                                defaultValue={skill.usage}
                                className="field resize-y"
                                placeholder="Where this shows up in the work."
                              />
                            </div>
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`related-${skill.id}`}>
                                Related technologies (one per line)
                              </label>
                              <textarea
                                id={`related-${skill.id}`}
                                name="related"
                                rows={3}
                                defaultValue={parseList(skill.related).join("\n")}
                                className="field resize-y"
                                placeholder="React&#10;TypeScript"
                              />
                            </div>
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`projects-${skill.id}`}>
                                Relevant project slugs (one per line)
                              </label>
                              <textarea
                                id={`projects-${skill.id}`}
                                name="relatedProjects"
                                rows={3}
                                defaultValue={parseList(skill.relatedProjects).join("\n")}
                                className="field resize-y"
                                placeholder="nova-store"
                              />
                            </div>
                            <div>
                              <label className="mono-label mb-2 block" htmlFor={`order-${skill.id}`}>Order</label>
                              <input id={`order-${skill.id}`} name="order" type="number" defaultValue={skill.order} className="field" />
                            </div>
                            <label className="flex items-end gap-2 pb-3 text-[11px] text-muted">
                              <input
                                type="checkbox"
                                name="published"
                                defaultChecked={skill.published}
                                className="h-3.5 w-3.5 accent-[#22D3EE]"
                              />
                              Published on the site
                            </label>
                            <div className="flex gap-2 md:col-span-2">
                              <SubmitButton className="btn btn-accent h-[42px] px-4 text-[12px]">
                                <Save size={13} aria-hidden />
                                Save technology
                              </SubmitButton>
                            </div>
                          </form>

                          <form action={deleteSkillAction} className="mt-3">
                            <input type="hidden" name="id" value={skill.id} />
                            <SubmitButton
                             
                              className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#e08b8b]"
                            >
                              <Trash2 size={12} aria-hidden />
                              Delete skill
                            </SubmitButton>
                          </form>
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
