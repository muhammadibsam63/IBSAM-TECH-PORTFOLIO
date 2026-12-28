"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { site, navLinks } from "@/lib/content";
import {
  LOADER_EVENT,
  loaderHasFinished,
  loadGsap,
  prefersReducedMotion,
} from "@/lib/gsap-client";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const frame = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  /* Navbar entrance: starts when the preloader curtain begins to lift. */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const header = headerRef.current;
    if (!header) return;

    let ctx: { revert: () => void } | null = null;
    let fallback = 0;
    let started = false;
    let cancelled = false;

    const animateIn = () => {
      if (started || cancelled || !headerRef.current) return;
      started = true;
      window.clearTimeout(fallback);
      loadGsap().then(({ gsap }) => {
        if (cancelled || !headerRef.current) return;
        ctx = gsap.context(() => {
          gsap.timeline({ defaults: { ease: "expo.out" } })
            .fromTo(headerRef.current, { y: -30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 0.55)
            .fromTo("[data-contact-pill]",
              { scale: 0.6, autoAlpha: 0, y: -14 },
              { scale: 1, autoAlpha: 1, y: 0, duration: 0.8, ease: "back.out(2.2)" }, 1.35);
        });
      });
    };

    const onDone = () => animateIn();

    loadGsap().then(({ gsap }) => {
      if (cancelled || !headerRef.current) return;
      if (!loaderHasFinished()) {
        gsap.set(headerRef.current, { y: -26, autoAlpha: 0 });
      }
    });

    if (loaderHasFinished()) {
      animateIn();
    } else {
      window.addEventListener(LOADER_EVENT, onDone, { once: true });
      fallback = window.setTimeout(animateIn, 6500);
    }

    return () => {
      cancelled = true;
      window.removeEventListener(LOADER_EVENT, onDone);
      window.clearTimeout(fallback);
      ctx?.revert();
    };
  }, []);

  /* One passive listener, gated by requestAnimationFrame. */
  useEffect(() => {
    const onScroll = () => {
      if (frame.current !== null) return;
      frame.current = window.requestAnimationFrame(() => {
        frame.current = null;
        setScrolled(window.scrollY > 16);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /* Scroll lock + Escape + focus management while the overlay menu is open. */
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);

    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* GSAP overlay transition: panel wash + staggered navigation rows. */
  useLayoutEffect(() => {
    if (!open || prefersReducedMotion() || !panelRef.current) return;
    const panel = panelRef.current;
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !panelRef.current) return;
      ctx = gsap.context(() => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(panel, { autoAlpha: 0, clipPath: "circle(0% at 44px 40px)" }, { autoAlpha: 1, clipPath: "circle(150% at 44px 40px)", duration: 0.75, ease: "expo.inOut" })
          .fromTo(
            "[data-menu-item]",
            { y: 34, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.045 },
            0.08,
          )
          .fromTo(
            "[data-menu-line]",
            { scaleX: 0 },
            { scaleX: 1, duration: 0.9, stagger: 0.05, transformOrigin: "left center" },
            0.12,
          );
      }, panel);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [open]);

  useEffect(() => {
    const ids = [
      "home",
      "about",
      "services",
      "projects",
      "skills",
      "philosophy",
      "certificates",
      "contact",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: 0 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  const isActive = useCallback((href: string) => href === `/#${active}`, [active]);

  return (
    <>
      <header
        ref={headerRef}
        data-header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open
            ? "border-b border-line bg-[#050505]/90 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <span
          aria-hidden
          className={`absolute inset-x-0 top-0 h-px origin-left bg-[linear-gradient(90deg,rgba(251,191,36,0.85),rgba(245,158,11,0.35)_46%,transparent)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled ? "scale-x-100" : "scale-x-0"
          }`}
        />

        <div
          className={`shell grid grid-cols-[auto_1fr_auto] items-center gap-3 transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:gap-4 ${
            scrolled ? "h-[62px]" : "h-[80px]"
          }`}
        >
          {/* Circular menu button (left) */}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-bg/60 text-ink backdrop-blur transition-all duration-300 hover:border-accent hover:bg-accent hover:text-bg"
          >
            <i
              className={`fa-solid fa-fw text-[15px] transition-transform duration-300 ${open ? "fa-xmark rotate-90" : "fa-bars"}`}
              aria-hidden
            />
          </button>

          {/* Centre role labels (desktop) / brand (mobile) */}
          <p
            aria-hidden
            className="hidden items-center justify-center gap-5 justify-self-center font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-silver/85 lg:flex"
          >
            Full-Stack Developer
            <span className="h-1 w-1 rounded-full bg-accent" />
            Full-Stack Builder
            <span className="h-1 w-1 rounded-full bg-accent" />
            Problem Solver
          </p>
          <Link
            href="/#home"
            aria-label={`${site.brand} — home`}
            className="group flex w-fit items-center gap-2.5 justify-self-center lg:hidden"
          >
            <span
              aria-hidden
              className={`w-[2px] bg-accent transition-all duration-500 ${
                scrolled ? "h-[20px]" : "h-[28px]"
              }`}
            />
            <span className="flex flex-col justify-center">
              <span className="font-display text-[15px] font-semibold leading-none tracking-[-0.015em] text-ink">
                IBSAM<span className="mx-px align-super text-[8px] text-accent">®</span>
                <span className="ml-1.5 font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-muted transition-colors group-hover:text-ink">
                  TECH
                </span>
              </span>
              <span className="mt-1.5 hidden font-mono text-[7px] uppercase tracking-[0.3em] text-muted sm:block">
                Full-stack developer
              </span>
            </span>
          </Link>

          {/* Actions */}
          <div className="ml-auto flex items-center justify-end gap-2.5">
            <a
              href={site.cvPath}
              download
              className="group hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink md:inline-flex"
            >
              <i
                className="fa-solid fa-arrow-down text-[9px] text-accent/80 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden
              />
              CV
            </a>
            <Link
              href="/#contact"
              data-magnetic data-contact-pill className="pill-shine group inline-flex h-11 items-center gap-2 aurora-bg rounded-full px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-bg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-14px_rgba(251,191,36,0.9)]"
            >
              Contact
              <i
                className="fa-solid fa-arrow-right fa-fw text-[10px] transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="site-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="menu-overlay fixed inset-0 z-40 flex flex-col overflow-y-auto pt-[72px] md:pt-[86px]"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-fine opacity-20" />
          <div
            aria-hidden
            className="ambient-drift pointer-events-none absolute -right-24 top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.28),transparent_65%)] blur-2xl"
          />
          <p
            aria-hidden
            data-giant-word className="pointer-events-none absolute bottom-[-4vw] right-[-1vw] hidden select-none font-display text-[24vw] font-bold leading-none tracking-[-0.07em] text-outline opacity-[0.08] lg:block"
          >
            MENU
          </p>

          <nav aria-label="Site" className="shell relative flex flex-1 flex-col py-8">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-muted">
                Menu
              </p>
              <p className="hidden font-mono text-[9px] uppercase tracking-[0.24em] text-muted md:block">
                {site.location}
              </p>
            </div>

            <ul className="mt-6 grid flex-1 grid-cols-1 gap-x-12 md:mt-8 md:grid-cols-2 md:content-start">
              {navLinks.map((link, index) => {
                const activeLink = isActive(link.href);
                return (
                  <li
                    key={link.href}
                    data-menu-item
                    className="relative border-b border-line"
                  >
                    <span
                      data-menu-line
                      aria-hidden
                      className="absolute bottom-[-1px] left-0 h-px w-full origin-left bg-[linear-gradient(90deg,rgba(251,191,36,0.65),transparent)]"
                    />
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={activeLink ? "page" : undefined}
                      className={`group flex items-baseline justify-between py-3 transition-colors md:py-4 ${
                        activeLink ? "text-accent" : "text-ink hover:text-accent"
                      }`}
                    >
                      <span className="flex items-baseline gap-3 md:gap-5">
                        <span
                          className={`font-mono text-[9px] tracking-[0.2em] ${
                            activeLink ? "text-accent" : "text-muted"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-[clamp(1.6rem,7vw,3.6rem)] font-medium uppercase leading-[0.95] tracking-[-0.03em]">
                          {link.label}
                        </span>
                        {activeLink ? (
                          <span
                            aria-hidden
                            className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_rgba(251,191,36,0.9)]"
                          />
                        ) : null}
                      </span>
                      <i
                        className="fa-solid fa-arrow-up-right-from-square text-[11px] text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div data-menu-item className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={site.cvPath} download className="btn btn-ghost text-[10px] sm:flex-1">
                <i className="fa-solid fa-arrow-down text-[11px]" aria-hidden /> CV
              </a>
              <Link
                href="/#contact"
                onClick={() => setOpen(false)}
                className="btn btn-accent text-[10px] sm:flex-1"
              >
                Contact
                <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden />
              </Link>
            </div>

            <div
              data-menu-item
              className="mt-auto flex items-center justify-between border-t border-line pt-5"
            >
              <p className="mono-label text-[9px]">{site.location}</p>
              <a
                href={`mailto:${site.email}`}
                className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent"
              >
                {site.email}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
