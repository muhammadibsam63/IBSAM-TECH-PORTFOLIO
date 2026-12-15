import Link from "next/link";
import {
  ArrowUpRight, FolderKanban, Inbox, Image as ImageIcon, Wrench,
  Plus, FileText, Clock, Award, GraduationCap, Layers, FlaskConical,
  Circle, RefreshCw, Database,
} from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getActiveCv, getProfile, portraitFor } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await getSession();

  const [
    projects, published, featured, certificates, skills, experiences,
    education, services, messages, unread, archived, media, mediaSize,
    lab, labPublished, activity, recentMessages, recentProjects, databaseOk,
  ] = await Promise.all([
    db.project.count().catch(() => 0),
    db.project.count({ where: { published: true } }).catch(() => 0),
    db.project.count({ where: { featured: true } }).catch(() => 0),
    db.certificate.count().catch(() => 0),
    db.skill.count().catch(() => 0),
    db.experience.count().catch(() => 0),
    db.education.count().catch(() => 0),
    db.service.count().catch(() => 0),
    db.message.count().catch(() => 0),
    db.message.count({ where: { read: false, archived: false } }).catch(() => 0),
    db.message.count({ where: { archived: true } }).catch(() => 0),
    db.mediaAsset.count().catch(() => 0),
    db.mediaAsset.aggregate({ _sum: { size: true } }).catch(() => ({ _sum: { size: 0 } })),
    db.labExperiment.count().catch(() => 0),
    db.labExperiment.count({ where: { published: true, enabled: true } }).catch(() => 0),
    db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }).catch(() => []),
    db.message.findMany({ orderBy: { createdAt: "desc" }, take: 4 }).catch(() => []),
    db.project.findMany({ orderBy: { updatedAt: "desc" }, take: 5 }).catch(() => []),
    db.admin.findFirst().then(() => true).catch(() => false),
  ]);

  const [profile, activeCv] = await Promise.all([getProfile(), getActiveCv()]);
  const storageMb = ((mediaSize?._sum?.size ?? 0) / (1024 * 1024)).toFixed(1);

  const stats = [
    {
      label: "Projects",
      value: projects,
      note: `${published} published · ${projects - published} drafts`,
      href: "/admin/projects",
      icon: FolderKanban,
    },
    {
      label: "Certificates",
      value: certificates,
      note: "Gallery records",
      href: "/admin/certifications",
      icon: Award,
    },
    {
      label: "Unread messages",
      value: unread,
      note: `${messages} total · ${archived} archived`,
      href: "/admin/messages",
      icon: Inbox,
    },
    {
      label: "Skills",
      value: skills,
      note: `${experiences} journey · ${education} education`,
      href: "/admin/skills",
      icon: Wrench,
    },
    {
      label: "Media library",
      value: media,
      note: `${storageMb} MB · ${process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob" : "local uploads"}`,
      href: "/admin/media",
      icon: ImageIcon,
    },
  ];

  const inventory = [
    { label: "Projects", value: projects, href: "/admin/projects" },
    { label: "Certificates", value: certificates, href: "/admin/certifications" },
    { label: "Skills", value: skills, href: "/admin/skills" },
    { label: "Experience", value: experiences, href: "/admin/experience" },
    { label: "Education", value: education, href: "/admin/education" },
    { label: "Services", value: services, href: "/admin/services" },
    { label: "Lab", value: lab, href: "/admin/lab" },
  ];
  const inventoryMax = Math.max(1, ...inventory.map((item) => item.value));

  const publishRate = projects > 0 ? Math.round((published / projects) * 100) : 0;
  const dash = 2 * Math.PI * 34;
  const donutOffset = dash - (dash * publishRate) / 100;

  const quickActions = [
    { label: "New project", href: "/admin/projects/new", icon: Plus },
    { label: "New certificate", href: "/admin/certifications/new", icon: Award },
    { label: "Edit home copy", href: "/admin/content", icon: FileText },
    { label: "Upload media", href: "/admin/media", icon: ImageIcon },
    { label: "Profile & portrait", href: "/admin/profile", icon: GraduationCap },
    { label: "Review inbox", href: "/admin/messages", icon: Inbox },
  ];

  return (
    <div className="mx-auto max-w-[1280px]">
      <header className="flex flex-col gap-5 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Command center</p>
          <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">
            WELCOME BACK{session ? `, ${session.name.split(" ")[0].toUpperCase()}` : ""}.
          </h1>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
            Every publish action here writes to the database and revalidates the public site.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 border px-3 py-2 font-mono text-[8px] uppercase tracking-[0.16em] ${
              databaseOk
                ? "border-emerald-400/30 text-emerald-300"
                : "border-amber-400/30 text-amber-200"
            }`}
          >
            <Database size={11} aria-hidden />
            {databaseOk ? "Database connected" : "Database unavailable"}
          </span>
          <Link href="/admin/projects/new" className="btn btn-accent h-[42px] px-4 text-[10px]">
            <Plus size={13} aria-hidden />
            New project
          </Link>
        </div>
      </header>

      {/* KPI */}
      <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, note, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group relative overflow-hidden border border-line bg-[#100722] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[rgba(185,154,239,0.4)]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.5),transparent)] opacity-0 transition-opacity group-hover:opacity-100"
            />
            <div className="flex items-start justify-between">
              <span className="flex h-8 w-8 items-center justify-center border border-line text-accent">
                <Icon size={14} aria-hidden />
              </span>
              <ArrowUpRight
                size={13}
                className="text-white/20 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                aria-hidden
              />
            </div>
            <p className="mt-5 font-display text-[2.3rem] leading-none text-ink">{value}</p>
            <p className="mt-2 text-[12px] text-ink">{label}</p>
            <p className="mt-1 truncate font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
              {note}
            </p>
          </Link>
        ))}
      </section>

      {/* Charts */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="admin-panel p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[13px] text-ink">Publishing overview</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                Projects / live vs draft
              </p>
            </div>
            <FolderKanban size={14} className="text-muted" aria-hidden />
          </div>

          <div className="mt-5 flex items-center gap-6">
            <div className="relative h-[92px] w-[92px] shrink-0">
              <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" role="img" aria-label={`${publishRate}% of projects published`}>
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(218,212,229,0.12)" strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#B98CFF"
                  strokeWidth="6"
                  strokeDasharray={dash}
                  strokeDashoffset={donutOffset}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-lg leading-none text-ink">{publishRate}%</span>
                <span className="mt-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-muted">Live</span>
              </span>
            </div>
            <dl className="flex-1 space-y-2.5">
              {[
                ["Published", published],
                ["Drafts", projects - published],
                ["Featured", featured],
                ["Lab live", labPublished],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex items-baseline justify-between gap-3 border-b border-line pb-1.5">
                  <dt className="font-mono text-[8px] uppercase tracking-[0.14em] text-muted">{label}</dt>
                  <dd className="font-display text-[13px] text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="admin-panel p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[13px] text-ink">Content inventory</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                Records per module
              </p>
            </div>
            <Layers size={14} className="text-muted" aria-hidden />
          </div>

          <ul className="mt-5 space-y-2.5">
            {inventory.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="group block">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-ink">
                      {item.label}
                    </span>
                    <span className="font-mono text-[9px] tabular-nums text-ink">{item.value}</span>
                  </div>
                  <div className="mt-1.5 h-[3px] w-full bg-white/[0.05]">
                    <div
                      className="h-full bg-[linear-gradient(90deg,#7139B8,#B99AEF)] transition-all duration-500 group-hover:brightness-125"
                      style={{ width: `${Math.max(2, (item.value / inventoryMax) * 100)}%` }}
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Quick actions */}
      <section className="mt-4 admin-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[13px] text-ink">Quick actions</p>
            <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
              Frequent tasks
            </p>
          </div>
          <span className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
            <RefreshCw size={10} aria-hidden /> Saved to the database
          </span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="group flex items-center gap-3 border border-line px-3.5 py-3 text-[12px] text-[#C2B4DC] transition-colors hover:border-accent/45 hover:text-ink"
            >
              <Icon size={13} className="text-accent" aria-hidden />
              {label}
              <ArrowUpRight
                size={11}
                className="ml-auto text-white/20 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {/* Inbox */}
        <section className="admin-panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="text-[13px] text-ink">Recent messages</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                Contact inbox
              </p>
            </div>
            <Link href="/admin/messages" className="font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
              Open inbox
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="px-5 py-10 text-sm text-muted">
              No messages yet. The public contact form writes here.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recentMessages.map((message) => (
                <li key={message.id}>
                  <Link href={`/admin/messages/${message.id}`} className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-white/[0.02]">
                    <Circle
                      size={7}
                      aria-hidden
                      className={`mt-1.5 shrink-0 ${message.read ? "text-white/20" : "fill-accent text-accent"}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[12.5px] text-ink">{message.subject}</span>
                        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
                          {message.createdAt.toISOString().slice(0, 10)}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-[11.5px] text-muted">
                        {message.name} · {message.email}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Activity */}
        <section className="admin-panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="text-[13px] text-ink">Recent activity</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                Admin audit trail
              </p>
            </div>
            <Link href="/admin/activity" className="font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
              All logs
            </Link>
          </div>
          {activity.length === 0 ? (
            <p className="px-5 py-10 text-sm text-muted">No writes recorded yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {activity.map((item) => (
                <li key={item.id} className="flex items-start gap-3 px-5 py-3.5">
                  <Clock size={11} className="mt-0.5 shrink-0 text-muted" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[12px] text-ink">{item.action}</p>
                    <p className="truncate font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
                      {item.detail || item.entity} · {item.adminEmail}
                    </p>
                  </div>
                  <span className="ml-auto shrink-0 font-mono text-[8px] text-muted">
                    {item.createdAt.toISOString().slice(5, 16).replace("T", " ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recently updated projects */}
      <section className="mt-4 admin-panel">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="text-[13px] text-ink">Recently updated projects</p>
            <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
              Content studio
            </p>
          </div>
          <Link href="/admin/projects" className="font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
            Manage all
          </Link>
        </div>
        {recentProjects.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted">
            No projects in the database yet. Create one, or run the seed script.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {recentProjects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/admin/projects/${project.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.02]"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
                      {String(project.order).padStart(2, "0")}
                    </span>
                    <span className="text-[12.5px] text-ink">{project.title}</span>
                    {project.featured ? (
                      <span className="border border-accent/40 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-accent">
                        Featured
                      </span>
                    ) : null}
                  </span>
                  <span className="flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
                    {project.published ? "Published" : "Draft"}
                    <span className="text-white/20">/</span>
                    {project.category}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
        <span className="inline-flex items-center gap-2">
          <FlaskConical size={10} aria-hidden /> {lab} lab experiments · {labPublished} live
        </span>
        <span>
          {portraitFor(profile) ? "Portrait live" : "No portrait"} ·{" "}
          {activeCv ? `CV: ${activeCv.filename}` : "Bundled CV"}
        </span>
      </footer>
    </div>
  );
}
