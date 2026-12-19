import Link from "next/link";
import { CheckCircle2, Save, Database, ShieldCheck, Cloud, Server } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/profile";
import { getSession } from "@/lib/auth";
import { saveSettingsAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

const field =
  "mt-2 w-full border border-line bg-[#130A27] px-3 py-2.5 text-sm text-ink outline-none focus:border-accent";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const [settings, session, projects, versions] = await Promise.all([
    getSettings(),
    getSession(),
    db.project.count().catch(() => 0),
    db.contentVersion.count().catch(() => 0),
  ]);

  const checks = [
    {
      label: "Database",
      value: process.env.DATABASE_URL?.startsWith("file:")
        ? "SQLite (local file)"
        : "Hosted database",
      note: `${projects} project records`,
      icon: Database,
      ok: true,
    },
    {
      label: "Session secret",
      value: process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16 ? "Configured" : "Missing",
      note: "AUTH_SECRET · 8 hour httpOnly cookie",
      icon: ShieldCheck,
      ok: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16),
    },
    {
      label: "Media storage",
      value: process.env.BLOB_READ_WRITE_TOKEN
        ? "Vercel Blob (public)"
        : "Server filesystem (public/uploads)",
      note: process.env.BLOB_READ_WRITE_TOKEN
        ? "BLOB_READ_WRITE_TOKEN configured"
        : "Set BLOB_READ_WRITE_TOKEN for hosted uploads",
      icon: Server,
      ok: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    },
    {
      label: "Content versions",
      value: `${versions} snapshots`,
      note: "Created on every content save",
      icon: Cloud,
      ok: true,
    },
  ];

  return (
    <div className="mx-auto max-w-[1080px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Configuration</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">SETTINGS.</h1>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
          Site identity, canonical URL and search metadata. Contact channels and availability
          live on the <Link href="/admin/profile" className="text-accent">profile page</Link>.
        </p>
      </header>

      {saved ? (
        <p className="mt-5 flex items-center gap-2 border border-accent/40 bg-accent/[0.05] p-4 text-[13px] text-accent">
          <CheckCircle2 size={14} aria-hidden /> Settings saved and published.
        </p>
      ) : null}

      <form action={saveSettingsAction} className="mt-6 space-y-6">
        <section className="border border-line bg-[#100722] p-5">
          <p className="mono-label">Site identity</p>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="siteUrl" className="mono-label block">Canonical site URL</label>
              <input id="siteUrl" name="siteUrl" defaultValue={settings.siteUrl} className={field} />
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
                Used for canonical tags, sitemap and Open Graph URLs. Set NEXT_PUBLIC_SITE_URL in
                production as well.
              </p>
            </div>
            <div>
              <label htmlFor="metaTitle" className="mono-label block">Default title</label>
              <input id="metaTitle" name="metaTitle" defaultValue={settings.metaTitle} className={field} />
            </div>
            <div>
              <label htmlFor="metaDescription" className="mono-label block">Default description</label>
              <textarea id="metaDescription" name="metaDescription" rows={3} defaultValue={settings.metaDescription} className={field} />
            </div>
            <div>
              <label htmlFor="footerNote" className="mono-label block">Footer stack line</label>
              <input id="footerNote" name="footerNote" defaultValue={settings.footerNote} className={field} />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <SubmitButton className="btn btn-accent h-[46px] px-5 text-[12px]">
            <Save size={15} aria-hidden /> Save settings
          </SubmitButton>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
            Stored in SiteContent · settings
          </p>
        </div>
      </form>

      <section className="mt-10 border border-line bg-[#100722]">
        <div className="border-b border-line px-5 py-4">
          <p className="font-display text-[15px] text-ink">System status</p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            Read only · live values
          </p>
        </div>
        <ul className="divide-y divide-line">
          {checks.map(({ label, value, note, icon: Icon, ok }) => (
            <li key={label} className="flex items-start gap-3 px-5 py-4">
              <Icon size={15} className={ok ? "mt-0.5 shrink-0 text-accent" : "mt-0.5 shrink-0 text-[#e08b8b]"} aria-hidden />
              <div className="min-w-0">
                <p className="text-[13px] text-ink">{label}</p>
                <p className="mt-1 break-all text-[12px] text-muted">{value}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">{note}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 border border-line bg-[#100722] p-5">
        <p className="mono-label">Session</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[13px] text-ink">{session?.email ?? "Unknown"}</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Signed httpOnly JWT · expires after 8 hours · changing AUTH_SECRET invalidates every session
            </p>
          </div>
          <Link href="/admin/activity" className="btn btn-ghost h-[40px] px-4 text-[11px]">
            View activity log
          </Link>
        </div>
      </section>
    </div>
  );
}
