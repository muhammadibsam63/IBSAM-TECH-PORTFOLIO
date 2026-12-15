import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Fingerprint } from "lucide-react";
import LoginForm from "@/components/admin/LoginForm";
import LoginScene from "@/components/admin/LoginScene";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in — Command Center",
  robots: { index: false, follow: false },
};

const perks = [
  { icon: "fa-solid fa-bolt", label: "Instant publish" },
  { icon: "fa-solid fa-clock-rotate-left", label: "Activity log" },
  { icon: "fa-solid fa-lock", label: "Signed session" },
];

export default async function AdminLoginPage() {
  const session = await getSession().catch(() => null);
  if (session) redirect("/admin");

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg text-ink">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 auth-grid opacity-[0.55]" />
        <div className="auth-aura -left-[16%] top-[-18%] h-[620px] w-[620px] bg-[radial-gradient(circle,rgba(113,57,184,0.42),transparent_62%)]" />
        <div
          className="auth-aura bottom-[-26%] right-[-16%] h-[560px] w-[560px] bg-[radial-gradient(circle,rgba(185,154,239,0.2),transparent_65%)]"
          style={{ animationDelay: "-6s" }}
        />
        <div className="absolute inset-x-0 h-px auth-scan" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(185,154,239,0.1),transparent_58%)]" />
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

          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 rounded-full border border-[#B99AEF]/30 bg-[#B99AEF]/[0.06] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#B99AEF] sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B99AEF] shadow-[0_0_10px_rgba(185,154,239,0.9)]" />
              Private access
            </span>
            <Link
              href="/"
              className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#A99DBF] transition-colors hover:text-ink"
            >
              <ArrowLeft size={12} aria-hidden className="transition-transform group-hover:-translate-x-0.5" />
              Back to site
            </Link>
          </div>
        </header>

        <main className="mx-auto grid w-full max-w-[1360px] flex-1 gap-14 px-6 py-12 lg:grid-cols-[minmax(0,1.05fr)_448px] lg:items-center lg:gap-20 lg:px-12 lg:py-14">
          {/* Narrative column */}
          <section className="hidden lg:block">
            <p className="inline-flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.28em] text-[#B99AEF]">
              <i className="fa-solid fa-asterisk text-[10px]" aria-hidden />
              IBSAM® TECH — Admin
            </p>

            <h1 className="mt-7 font-display text-[clamp(3.2rem,6.2vw,5.8rem)] font-medium uppercase leading-[0.84] tracking-[-0.055em]">
              COMMAND
              <br />
              <span className="bg-[linear-gradient(100deg,#F9F7FC_0%,#B99AEF_52%,#7139B8_100%)] bg-clip-text font-editorial text-[1.08em] font-normal normal-case italic tracking-[-0.02em] text-transparent">
                center.
              </span>
            </h1>

            <p className="mt-7 max-w-[44ch] text-[15px] leading-relaxed text-[#b0a0cc]">
              Edit projects, certificates, services, skills and content. Every save
              goes live on the public site.
            </p>

            <div className="mt-9 max-w-[520px]">
              <LoginScene />
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              {perks.map((perk) => (
                <li
                  key={perk.label}
                  className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#9d8fba]"
                >
                  <i className={`${perk.icon} text-[11px] text-[#B99AEF]`} aria-hidden />
                  {perk.label}
                </li>
              ))}
            </ul>
          </section>

          {/* Card column */}
          <section className="relative mx-auto w-full max-w-[448px]">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 rounded-[32px] bg-[radial-gradient(circle_at_50%_18%,rgba(185,154,239,0.3),transparent_68%)] blur-2xl"
            />

            {/* Mobile greeting */}
            <div className="mb-7 lg:hidden">
              <p className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.26em] text-[#B99AEF]">
                <i className="fa-solid fa-asterisk text-[9px]" aria-hidden />
                Admin access
              </p>
              <p className="mt-3 font-display text-[clamp(2rem,8vw,2.6rem)] font-medium uppercase leading-[0.9] tracking-[-0.04em]">
                COMMAND{" "}
                <span className="bg-[linear-gradient(100deg,#F9F7FC_0%,#B99AEF_52%,#7139B8_100%)] bg-clip-text font-editorial text-[1.05em] font-normal normal-case italic text-transparent">
                  center.
                </span>
              </p>
            </div>

            <div className="auth-card relative overflow-hidden rounded-[8px]">
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.95),transparent)]"
              />
              <span aria-hidden className="absolute left-0 top-0 h-6 w-6 border-l border-t border-[#B99AEF]/60" />
              <span aria-hidden className="absolute right-0 top-0 h-6 w-6 border-r border-t border-[#B99AEF]/60" />
              <span aria-hidden className="absolute bottom-0 left-0 h-6 w-6 border-b border-l border-[#B99AEF]/30" />
              <span aria-hidden className="absolute bottom-0 right-0 h-6 w-6 border-b border-r border-[#B99AEF]/30" />

              <div className="relative p-7 sm:p-9">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#8a79a8]">
                    <Fingerprint size={12} className="text-[#B99AEF]" aria-hidden />
                    Admin sign-in
                  </span>
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B99AEF]" aria-hidden />
                </div>

                <h2 className="mt-6 font-display text-[clamp(2rem,3.6vw,2.7rem)] font-medium leading-[0.94] tracking-[-0.04em]">
                  WELCOME{" "}
                  <span className="bg-[linear-gradient(100deg,#F9F7FC_0%,#B99AEF_58%,#7139B8_100%)] bg-clip-text font-editorial text-[1.08em] font-normal normal-case italic tracking-[-0.01em] text-transparent">
                    back.
                  </span>
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-[#9d8fba]">
                  Enter your admin email and password to open the dashboard.
                </p>

                <div className="mt-8">
                  <LoginForm />
                </div>

                <div className="mt-8 flex items-center justify-end gap-3 border-t border-white/[0.07] pt-5 sm:justify-between">
                  <p className="hidden max-w-[24ch] font-mono text-[8px] uppercase leading-[1.9] tracking-[0.16em] text-[#6f6288] sm:block">
                    Authorised access only · attempts logged
                  </p>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#A99DBF] transition-colors hover:text-[#B99AEF]"
                  >
                    Public site
                    <ArrowUpRight size={10} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center font-mono text-[8px] uppercase tracking-[0.18em] text-[#5b5070]">
              IBSAM® TECH — private system
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
