import Link from "next/link";
import { Activity, History, RotateCcw } from "lucide-react";
import { db } from "@/lib/db";
import { restoreContentVersionAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;

  const [logs, versions] = await Promise.all([
    db.activityLog
      .findMany({
        where: filter ? { action: { contains: filter } } : {},
        orderBy: { createdAt: "desc" },
        take: 100,
      })
      .catch(() => []),
    db.contentVersion.findMany({ orderBy: { createdAt: "desc" }, take: 12 }).catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-[1080px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Audit trail</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">ACTIVITY.</h1>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
          Every administrative write is recorded with the account that performed it. Records are
          append-only from the admin UI.
        </p>
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        {["All", "Profile", "Project", "CV", "Content", "Portrait", "Settings"].map((item) => {
          const value = item === "All" ? "" : item;
          const active = (filter ?? "") === value;
          return (
            <Link
              key={item}
              href={value ? `/admin/activity?filter=${value}` : "/admin/activity"}
              className={`border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] ${
                active ? "border-accent/50 bg-accent/[0.07] text-accent" : "border-line text-muted"
              }`}
            >
              {item}
            </Link>
          );
        })}
      </div>

      <section className="mt-6 border border-line bg-[#100722]">
        <div className="flex items-center gap-2 border-b border-line px-5 py-4">
          <Activity size={14} className="text-accent" aria-hidden />
          <p className="font-display text-[15px] text-ink">Administrative log</p>
          <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            {logs.length} entries
          </span>
        </div>
        {logs.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted">
            No activity recorded yet. Sign in, edit a record and it will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-[13px] text-ink">
                    {log.action}
                    {log.entity ? <span className="text-muted"> · {log.entity}</span> : null}
                  </p>
                  {log.detail ? (
                    <p className="mt-1 truncate text-[12px] text-muted">{log.detail}</p>
                  ) : null}
                </div>
                <div className="text-right">
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    {log.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </p>
                  <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#5f5f5f]">
                    {log.adminEmail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 border border-line bg-[#100722]">
        <div className="flex items-center gap-2 border-b border-line px-5 py-4">
          <History size={14} className="text-accent" aria-hidden />
          <p className="font-display text-[15px] text-ink">Content versions</p>
          <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            Latest {versions.length}
          </span>
        </div>
        {versions.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted">
            Snapshots appear after the first content save.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {versions.map((version) => (
              <li key={version.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="text-[13px] text-ink">
                    {version.key} snapshot
                    <span className="text-muted"> · {version.value.length} chars</span>
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    {version.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </p>
                </div>
                <form action={restoreContentVersionAction}>
                  <input type="hidden" name="id" value={version.id} />
                  <SubmitButton
                   
                    className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted"
                  >
                    <RotateCcw size={10} aria-hidden /> Restore
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
