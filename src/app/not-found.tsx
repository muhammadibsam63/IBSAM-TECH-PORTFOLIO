import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const shortcuts = [
  { href: "/", label: "Home", note: "Start here", icon: "fa-solid fa-house" },
  { href: "/#about", label: "About", note: "Who I am", icon: "fa-solid fa-user" },
  { href: "/#projects", label: "Projects", note: "Live work", icon: "fa-solid fa-layer-group" },
  { href: "/#certificates", label: "Certificates", note: "Credentials", icon: "fa-solid fa-award" },
  { href: "/#contact", label: "Contact", note: "Say hello", icon: "fa-solid fa-paper-plane" },
];

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-bg text-ink">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 auth-grid opacity-60" />
        <div className="auth-aura -left-[14%] top-[-20%] h-[580px] w-[580px] bg-[radial-gradient(circle,rgba(113,57,184,0.4),transparent_62%)]" />
        <div
          className="auth-aura bottom-[-26%] right-[-12%] h-[540px] w-[540px] bg-[radial-gradient(circle,rgba(185,154,239,0.2),transparent_65%)]"
          style={{ animationDelay: "-7s" }}
        />
        <div className="absolute inset-x-0 top-0 h-px auth-scan" />
        <p className="absolute -bottom-[7vw] right-[-2vw] select-none whitespace-nowrap font-display text-[34vw] font-bold leading-none tracking-[-0.08em] text-outline opacity-50">
          404
        </p>
        <span className="absolute left-[7%] top-0 hidden h-full w-px bg-[linear-gradient(180deg,transparent,rgba(185,154,239,0.1)_22%,rgba(185,154,239,0.1)_78%,transparent)] lg:block" />
        <span className="absolute right-[7%] top-0 hidden h-full w-px bg-[linear-gradient(180deg,transparent,rgba(185,154,239,0.1)_22%,rgba(185,154,239,0.1)_78%,transparent)] lg:block" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-5 lg:px-12">
          <Link href="/" className="group flex items-center gap-3">
            <span className="flex h-8 w-[3px] bg-[#B99AEF] shadow-[0_0_18px_rgba(185,154,239,0.8)]" />
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-ink">
              IBSAM<span className="mx-px align-super text-[7px] text-[#B99AEF]">®</span> TECH
            </span>
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#B99AEF]/30 bg-[#B99AEF]/[0.06] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#B99AEF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B99AEF] shadow-[0_0_10px_rgba(185,154,239,0.9)]" />
            Error 404
          </span>
        </header>

        <main className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-12 px-6 py-14 lg:grid-cols-[minmax(0,1.08fr)_420px] lg:gap-20 lg:px-12">
          {/* Message */}
          <section>
            <p className="inline-flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.28em] text-[#B99AEF]">
              <i className="fa-solid fa-compass text-[11px]" aria-hidden />
              Lost page — 404
            </p>

            <h1 className="mt-6 font-display text-[clamp(2.9rem,7.4vw,6.4rem)] font-semibold uppercase leading-[0.86] tracking-[-0.055em]">
              THIS PAGE
              <br />
              <span className="bg-[linear-gradient(100deg,#F9F7FC_0%,#B99AEF_52%,#7139B8_100%)] bg-clip-text font-editorial text-[1.06em] font-normal normal-case italic tracking-[-0.02em] text-transparent">
                wandered off.
              </span>
            </h1>

            <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-muted">
              The link may be old, or the address has a small typo. Pick a shortcut
              and you will be back on track.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-accent h-[50px] px-6 text-[10px]">
                <ArrowLeft size={14} aria-hidden />
                Back home
              </Link>
              <Link href="/#projects" className="btn btn-ghost h-[50px] px-6 text-[10px]">
                <i className="fa-solid fa-layer-group text-[12px]" aria-hidden />
                View projects
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.07] pt-5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              <span>IBSAM® TECH — 2026</span>
              <span className="hidden h-1 w-1 rounded-full bg-accent/60 sm:block" aria-hidden />
              <span>Karachi, PK</span>
            </div>
          </section>

          {/* Shortcuts card */}
          <aside className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-5 rounded-[28px] bg-[radial-gradient(circle_at_50%_20%,rgba(185,154,239,0.22),transparent_68%)] blur-2xl"
            />
            <div className="auth-card relative overflow-hidden rounded-[8px]">
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.9),transparent)]"
              />
              <span aria-hidden className="absolute left-0 top-0 h-5 w-5 border-l border-t border-[#B99AEF]/60" />
              <span aria-hidden className="absolute right-0 top-0 h-5 w-5 border-r border-t border-[#B99AEF]/60" />

              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#8a79a8]">
                    <i className="fa-solid fa-link text-[10px] text-[#B99AEF]" aria-hidden />
                    Quick links
                  </p>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B99AEF]" aria-hidden />
                </div>

                <ul className="mt-4 divide-y divide-white/[0.06]">
                  {shortcuts.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="group flex items-center gap-3.5 py-3.5 transition-colors"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B99AEF]/25 bg-[#B99AEF]/[0.06] text-[12px] text-[#B99AEF] transition-colors group-hover:border-[#B99AEF]/60 group-hover:bg-[#B99AEF]/[0.14]">
                          <i className={item.icon} aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] text-ink transition-colors group-hover:text-[#B99AEF]">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.18em] text-[#8a79a8]">
                            {item.note}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          aria-hidden
                          className="text-[#8a79a8] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B99AEF]"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-4 text-center font-mono text-[8px] uppercase tracking-[0.18em] text-[#5b5070]">
              Error code 404 · Page not found
            </p>
          </aside>
        </main>
      </div>
    </div>
  );
}
