import Link from "next/link";
import { navLinks, site } from "@/lib/content";

const socials = [
  { label: "GitHub", href: site.github, icon: "fa-brands fa-github" },
  { label: "LinkedIn", href: site.linkedin, icon: "fa-brands fa-linkedin-in" },
  { label: "Instagram", href: site.instagram, icon: "fa-brands fa-instagram" },
  { label: "WhatsApp", href: site.whatsappUrl, icon: "fa-brands fa-whatsapp" },
  { label: "Email", href: `mailto:${site.email}`, icon: "fa-solid fa-envelope" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-line">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.2fr_0.8fr_1fr] md:py-16">
        <div>
          <p className="font-display text-2xl font-bold uppercase tracking-[-0.03em] text-ink">
            IBSAM<span className="text-accent">®</span> TECH
          </p>
          <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-silver/75">
            {site.tagline}
          </p>
          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
            <i className="fa-solid fa-location-dot fa-fw mr-2 text-accent" aria-hidden />
            {site.location}
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">Index</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
            {navLinks.map((link, index) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group inline-flex items-baseline gap-2 text-sm text-silver/85 transition-colors hover:text-accent"
                >
                  <span className="font-mono text-[9px] text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">Connect</p>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noreferrer noopener"
                  aria-label={`${social.label} (opens in new tab)`}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-silver transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-bg"
                >
                  <i className={`${social.icon} fa-fw text-[15px]`} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href="/cv"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-accent"
            >
              <i className="fa-solid fa-file-arrow-down fa-fw text-accent" aria-hidden />
              Curriculum Vitae
            </Link>
            <a
              href="#top"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-accent"
            >
              Back to top
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
                <i className="fa-solid fa-arrow-up fa-fw text-[11px]" aria-hidden />
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
          <p>© 2026 {site.name} — All rights reserved</p>
          <p>
            Next.js <span className="text-accent">/</span> React{" "}
            <span className="text-accent">/</span> Three.js{" "}
            <span className="text-accent">/</span> GSAP
          </p>
        </div>
      </div>
    </footer>
  );
}
