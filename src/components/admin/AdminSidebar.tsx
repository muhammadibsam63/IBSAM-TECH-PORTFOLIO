"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, FolderKanban, Wrench, Route, Inbox, Image as ImageIcon,
  FileText, ExternalLink, LogOut, Command, UserRound, FileDown, Settings, Activity,
  FlaskConical, Award, GraduationCap, Layers, ShieldCheck, ChevronsLeft, ChevronsRight,
  Menu, X, ArrowUpRight, Bell,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

type Group = { label: string; items: { href: string; label: string; icon: typeof LayoutDashboard }[] };

const groups: Group[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/certifications", label: "Certifications", icon: Award },
      { href: "/admin/skills", label: "Skills", icon: Wrench },
      { href: "/admin/experience", label: "Experience", icon: Route },
      { href: "/admin/education", label: "Education", icon: GraduationCap },
      { href: "/admin/services", label: "Services", icon: Layers },
      { href: "/admin/lab", label: "Lab", icon: FlaskConical },
    ],
  },
  {
    label: "Audience",
    items: [
      { href: "/admin/messages", label: "Messages", icon: Inbox },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
    ],
  },
  {
    label: "Studio",
    items: [
      { href: "/admin/content", label: "Content Studio", icon: FileText },
      { href: "/admin/profile", label: "Profile", icon: UserRound },
      { href: "/admin/cv", label: "CV Management", icon: FileDown },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Website Settings", icon: Settings },
      { href: "/admin/activity", label: "Activity Logs", icon: Activity },
      { href: "/admin/security", label: "Admin Security", icon: ShieldCheck },
    ],
  },
];

const pageTitles: Record<string, string> = {
  "/admin": "Overview",
  "/admin/projects": "Projects",
  "/admin/certifications": "Certifications",
  "/admin/skills": "Skills",
  "/admin/experience": "Experience",
  "/admin/education": "Education",
  "/admin/services": "Services",
  "/admin/lab": "Lab",
  "/admin/messages": "Messages",
  "/admin/media": "Media Library",
  "/admin/content": "Content Studio",
  "/admin/profile": "Profile Management",
  "/admin/cv": "CV Management",
  "/admin/settings": "Website Settings",
  "/admin/activity": "Activity Logs",
  "/admin/security": "Admin Security",
};

export default function AdminSidebar({
  email,
  name,
  unread,
  children,
}: {
  email: string;
  name?: string;
  unread: number;
  children?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("ibs-admin-collapsed") === "1");
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    window.localStorage.setItem("ibs-admin-collapsed", next ? "1" : "0");
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const title =
    pageTitles[pathname] ??
    pageTitles[
      Object.keys(pageTitles)
        .filter((key) => key !== "/admin" && pathname.startsWith(key))
        .sort((a, b) => b.length - a.length)[0] ?? "/admin"
    ] ??
    "Command Center";

  const nav = (
    <>
      <div className="flex h-[62px] items-center gap-2.5 border-b border-line px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-line-strong text-accent">
          <Command size={13} aria-hidden />
        </span>
        <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
          <p className="font-display text-[13px] leading-none text-ink">
            IBSAM<span className="align-super text-[7px] text-accent">®</span> TECH
          </p>
          <p className="mt-1 truncate font-mono text-[7.5px] uppercase tracking-[0.22em] text-muted">
            Command center
          </p>
        </div>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-2.5 py-4 no-scrollbar">
        {groups.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p
              className={`mb-2 px-2.5 font-mono text-[7.5px] uppercase tracking-[0.24em] text-[#7FA3B0] ${
                collapsed ? "lg:text-center lg:px-0" : ""
              }`}
            >
              <span className={collapsed ? "lg:hidden" : ""}>{group.label}</span>
              <span className={`hidden ${collapsed ? "lg:inline" : ""}`} aria-hidden>
                ·
              </span>
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <li key={href} className="relative">
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={`group relative flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[12px] transition-colors ${
                        active
                          ? "bg-[linear-gradient(90deg,rgba(139,92,246,0.16),rgba(34,211,238,0.10),rgba(52,211,153,0.12))] text-ink"
                          : "text-[#8FB0BC] hover:bg-white/[0.03] hover:text-ink"
                      } ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
                    >
                      <span
                        aria-hidden
                        className={`absolute left-0 top-1/2 aurora-bg h-4 w-[2px] -translate-y-1/2 transition-opacity ${
                          active ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      <Icon
                        size={14}
                        aria-hidden
                        className={`shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                          active ? "text-accent" : ""
                        }`}
                      />
                      <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>{label}</span>
                      {href === "/admin/messages" && unread > 0 ? (
                        <span
                          className={`aurora-bg ml-auto px-1.5 py-0.5 font-mono text-[8px] text-[#050505] ${
                            collapsed ? "lg:hidden" : ""
                          }`}
                        >
                          {unread}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-2.5">
        <Link
          href="/"
          target="_blank"
          title="View public site"
          className={`flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[12px] text-[#8FB0BC] transition-colors hover:bg-white/[0.03] hover:text-ink ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <ExternalLink size={14} aria-hidden />
          <span className={collapsed ? "lg:hidden" : ""}>View site</span>
        </Link>

        <div
          className={`mt-2 flex items-center gap-2.5 border-t border-line px-2.5 pt-3 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 font-display text-[10px] text-ink">
            {(name ?? email).slice(0, 1).toUpperCase()}
          </span>
          <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
            <p className="truncate text-[11px] text-ink">{name ?? "Administrator"}</p>
            <p className="truncate font-mono text-[8px] text-muted">{email}</p>
          </div>
        </div>

        <form action={logoutAction}>
          <SubmitButton
           
            title="Sign out"
            className={`mt-2 flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[12px] text-[#8FB0BC] transition-colors hover:bg-white/[0.03] hover:text-red-300 ${
              collapsed ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            <LogOut size={14} aria-hidden />
            <span className={collapsed ? "lg:hidden" : ""}>Sign out</span>
          </SubmitButton>
        </form>

        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="mt-2 hidden w-full items-center justify-center gap-2 border border-line py-2 font-mono text-[8px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-accent/40 hover:text-ink lg:flex"
        >
          {collapsed ? <ChevronsRight size={12} aria-hidden /> : <ChevronsLeft size={12} aria-hidden />}
          <span className={collapsed ? "hidden" : ""}>Collapse</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-[#050B12] transition-[width] duration-300 lg:flex ${
          collapsed ? "w-[68px]" : "w-[238px]"
        }`}
      >
        {nav}
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-[#050505]/80 backdrop-blur-sm transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[262px] flex-col border-r border-line bg-[#050B12] transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-line text-muted"
          >
            <X size={14} aria-hidden />
          </button>
          {nav}
        </aside>
      </div>

      {/* Content column */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ${
          collapsed ? "lg:pl-[68px]" : "lg:pl-[238px]"
        }`}
      >
        <header className="sticky top-0 z-30 flex h-[62px] items-center gap-3 border-b border-line bg-bg/85 px-4 backdrop-blur-xl md:px-7">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center border border-line text-ink lg:hidden"
          >
            <Menu size={15} aria-hidden />
          </button>

          <div className="min-w-0">
            <p className="font-mono text-[7.5px] uppercase tracking-[0.22em] text-muted">
              IBSAM® TECH / Admin
            </p>
            <p className="mt-0.5 truncate font-display text-[14px] text-ink">{title}</p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/admin/messages"
              className="relative flex h-9 w-9 items-center justify-center border border-line text-muted transition-colors hover:border-accent/40 hover:text-ink"
              aria-label={`Messages${unread > 0 ? `, ${unread} unread` : ""}`}
            >
              <Bell size={14} aria-hidden />
              {unread > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-accent px-1 font-mono text-[8px] text-[#050505]">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </Link>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-2 border border-line px-3 py-2 font-mono text-[8px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-accent/40 hover:text-ink sm:flex"
            >
              View site
              <ArrowUpRight size={11} aria-hidden />
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-7 md:px-7 md:py-9">{children}</main>
      </div>
    </div>
  );
}
