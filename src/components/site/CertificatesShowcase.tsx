"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import type { CertificateRecord } from "@/lib/certificates";
import { shortCertificateTitle } from "@/lib/certificate-title";

function formatDate(value: Date | null) {
  if (!value) return "";
  return value.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

/**
 * A credential vault: one framed certificate at a time on desktop, with the
 * full list beside it. Scroll pins the section; the list and arrows also work.
 */
export default function CertificatesShowcase({
  certificates,
}: {
  certificates: CertificateRecord[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || certificates.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (cancelled || !sectionRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: sectionRef.current!,
            start: "top top",
            end: () => `+=${certificates.length * window.innerHeight * 0.9}`,
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              const idx = Math.min(
                certificates.length - 1,
                Math.floor(self.progress * certificates.length),
              );
              setActive(idx);
              setProgress(Math.round(self.progress * 1000) / 1000);
            },
          });
        }, sectionRef.current!);
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [certificates]);

  const current = certificates[active] ?? certificates[0];
  if (!current) return null;

  const total = certificates.length;
  const step = (offset: number) => setActive((value) => (value + offset + total) % total);

  return (
    <section
      ref={sectionRef}
      id="certificates"
      className="relative isolate overflow-hidden border-y border-line bg-[#0a0418] py-12 md:py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:pb-0 lg:pt-[72px]"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_45%,rgba(70,32,128,0.62),transparent_58%)]" />
        <div className="absolute inset-0 bg-grid-fine opacity-20" />
        <p
          aria-hidden
          data-parallax="16"
          className="absolute -bottom-10 left-0 whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.07em] text-outline opacity-[0.14]"
        >
          PROOF
        </p>
      </div>

      <div className="shell relative w-full">
        <div className="flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-end md:justify-between md:pb-8">
          <div>
            <p className="eyebrow" data-motion="body">
              Certificates / verified
            </p>
            <h2
              data-motion="title"
              className="display mt-5 text-[clamp(2.4rem,6vw,5.2rem)]"
            >
              PROOF OF
              <br />
              <span className="text-violet-gradient">LEARNING.</span>
            </h2>
          </div>
          <p
            data-motion="body"
            className="max-w-[28ch] text-[14px] leading-relaxed text-muted md:pb-2 md:text-right"
          >
            {String(total).padStart(2, "0")} credentials. Scroll the vault or pick
            one from the list.
          </p>
        </div>

        {/* Desktop vault */}
        <div className="mt-12 hidden gap-14 lg:grid lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
          <div className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-16 -z-10 violet-aura blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-4 border border-accent/20"
            />

            <div className="relative bg-[#f7f2ff] p-3 shadow-[0_50px_130px_-60px_rgba(0,0,0,0.95)]">
              <div className="relative h-[clamp(280px,48vh,460px)] overflow-hidden bg-white">
                {certificates.map((cert, index) => (
                  <div
                    key={cert.id}
                    className={`absolute inset-0 p-3 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      index === active ? "scale-100 opacity-100" : "scale-[1.02] opacity-0"
                    }`}
                  >
                    <SafeImage
                      src={cert.imageUrl}
                      alt={cert.title}
                      fill
                      sizes="(min-width: 1024px) 52vw, 92vw"
                      className="object-contain"
                      priority={index === 0}
                      fallbackLabel="Certificate image pending"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Seal */}
            <div className="absolute -bottom-8 -right-8 hidden h-24 w-24 items-center justify-center rounded-full border border-accent/40 bg-[#050b12] shadow-[0_0_50px_-12px_rgba(139,92,246,0.7)] lg:flex">
              <svg
                viewBox="0 0 100 100"
                aria-hidden
                className="absolute inset-0 h-full w-full text-accent/70"
              >
                <defs>
                  <path
                    id="cert-seal"
                    d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
                  />
                </defs>
                <text fontSize="8.2" letterSpacing="3" fill="currentColor">
                  <textPath href="#cert-seal">
                    VERIFIED CREDENTIAL · IBSAM TECH ·
                  </textPath>
                </text>
              </svg>
              <i className="fa-solid fa-certificate text-[19px] text-accent" aria-hidden />
            </div>

            <div className="mt-10 flex items-center justify-between gap-4 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
              <span>{formatDate(current.issueDate) || "Issue date on record"}</span>
              <span className="text-accent">
                {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="h-px w-8 bg-line-strong" aria-hidden />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                {current.category} / {current.type}
              </span>
            </div>

            <h3 className="mt-5 font-display text-[clamp(1.7rem,3vw,2.7rem)] leading-[0.95] text-ink">
              {shortCertificateTitle(current.title)}
            </h3>

            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              {current.issuer}
            </p>

            {current.verifyUrl ? (
              <a
                href={current.verifyUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group mt-5 inline-flex items-center gap-3"
              >
                <span className="font-display text-[clamp(1rem,1.4vw,1.25rem)] text-ink transition-colors group-hover:text-accent">
                  Verify credential
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent/70 group-hover:bg-accent group-hover:text-bg">
                  <ArrowUpRight size={16} aria-hidden />
                </span>
              </a>
            ) : null}

            {/* Vault list */}
            <ul className="mt-7 max-h-[240px] overflow-y-auto border-t border-line pr-1">
              {certificates.map((cert, index) => {
                const isActive = index === active;
                return (
                  <li key={cert.id} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setActive(index)}
                      aria-current={isActive ? "true" : undefined}
                      className={`group flex w-full items-start gap-3 py-3 text-left transition-colors ${
                        isActive ? "text-accent" : "text-ink hover:text-accent"
                      }`}
                    >
                      <span className="pt-0.5 font-mono text-[9px] tracking-[0.14em] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-[14px] leading-snug">
                          {shortCertificateTitle(cert.title)}
                        </span>
                        <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
                          {cert.issuer}
                        </span>
                      </span>
                      <i
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                          isActive ? "bg-accent" : "bg-line-strong group-hover:bg-accent/60"
                        }`}
                        aria-hidden
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous certificate"
                  className="btn-icon"
                >
                  <ArrowLeft size={14} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next certificate"
                  className="btn-icon"
                >
                  <ArrowRight size={14} aria-hidden />
                </button>
              </div>
              <div className="flex flex-1 items-center gap-2">
                {certificates.map((cert, index) => (
                  <div
                    key={cert.id}
                    className={`h-[2px] flex-1 transition-colors ${
                      index === active
                        ? "bg-accent"
                        : progress > 0
                          ? "bg-line-strong"
                          : "bg-line"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
                Vault
              </span>
            </div>

            <p className="mt-4 flex items-center justify-between gap-4 font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
              <span className="inline-flex items-center gap-2 text-accent">
                <span className="inline-block h-3 w-px animate-pulse bg-accent" aria-hidden />
                Scroll for next
              </span>
              <span>{current.credentialId ? `ID: ${current.credentialId}` : "On record"}</span>
            </p>
          </div>
        </div>

        {/* Mobile list */}
        <div className="mt-8 grid gap-5 lg:hidden">
          {certificates.map((cert, index) => (
            <article key={cert.id} className="border border-line bg-[#0a1e2a]">
              <div className="bg-[#f7f2ff] p-2.5">
                <div className="relative aspect-[4/3] bg-white">
                  <SafeImage
                    src={cert.imageUrl}
                    alt={cert.title}
                    fill
                    sizes="92vw"
                    className="object-contain p-1"
                    fallbackLabel="Certificate image pending"
                  />
                  <span className="absolute left-2 top-2 border border-[#d8c9f0] bg-white/90 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-[#5b3d8a]">
                    {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-accent">
                  {cert.category} · {cert.type}
                </p>
                <h3 className="mt-2 font-display text-xl leading-tight text-ink">{shortCertificateTitle(cert.title)}</h3>
                <p className="mt-1.5 text-sm text-muted">{cert.issuer}</p>
                {cert.credentialId ? (
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    ID: {cert.credentialId}
                  </p>
                ) : null}
                {cert.verifyUrl ? (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
                  >
                    Verify credential
                    <ArrowUpRight size={13} aria-hidden />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
