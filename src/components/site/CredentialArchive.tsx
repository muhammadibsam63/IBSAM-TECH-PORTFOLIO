"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { safeImageSrc } from "@/lib/images";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";
import type { CertificateRecord } from "@/lib/certificates";

function formatDate(value: Date | null) {
  if (!value) return "";
  return value.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((word, index, list) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
          <span data-word className="inline-block">
            {word}
            {index < list.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </>
  );
}

function issuerLine(certificate: CertificateRecord) {
  return certificate.platform
    ? `${certificate.issuer} / ${certificate.platform}`
    : certificate.issuer;
}

function downloadHref(certificate: CertificateRecord) {
  return certificate.pdfUrl || safeImageSrc(certificate.imageUrl) || "";
}

function hasFile(certificate: CertificateRecord) {
  return Boolean(certificate.pdfUrl || safeImageSrc(certificate.imageUrl));
}

/** Original artwork, or an honest designed fallback when the file is missing. */
function Artwork({
  certificate,
  priority = false,
  onOpen,
  className = "",
}: {
  certificate: CertificateRecord;
  priority?: boolean;
  onOpen?: () => void;
  className?: string;
}) {
  const image = safeImageSrc(certificate.imageUrl);
  const openable = Boolean(onOpen && hasFile(certificate));

  const plate = (
    <div className={`cert-plate ${className}`}>
      <div className="cert-plate-inner">
        {image ? (
          <SafeImage
            src={image}
            alt={`${certificate.title} — original certificate artwork`}
            fill
            priority={priority}
            unoptimized
            sizes="(min-width: 1024px) 52vw, 92vw"
            className="object-contain p-2 sm:p-3"
            fallbackLabel="Original artwork pending"
          />
        ) : (
          <div className="cert-missing">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 text-accent">
              <i className="fa-solid fa-award fa-fw text-[20px]" aria-hidden />
            </span>
            <p className="font-display text-[clamp(1.1rem,1.7vw,1.45rem)] leading-tight text-ink">
              Original artwork not provided
            </p>
            <p className="max-w-[36ch] font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-muted">
              {certificate.title}
              <br />
              The genuine certificate file is missing from the archive.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  if (!openable) return plate;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View ${certificate.title} full screen`}
      className="group relative block h-full w-full cursor-zoom-in text-left"
    >
      {plate}
      <span className="pointer-events-none absolute bottom-5 left-5 z-10 inline-flex items-center gap-2 border border-line-strong bg-bg/85 px-3 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-ink opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <i className="fa-solid fa-expand fa-fw text-[11px]" aria-hidden /> View Certificate
      </span>
    </button>
  );
}

function CertificateActions({
  certificate,
  onView,
  compact = false,
}: {
  certificate: CertificateRecord;
  onView?: (trigger?: HTMLElement | null) => void;
  compact?: boolean;
}) {
  const href = downloadHref(certificate);
  const height = compact ? "h-[36px]" : "h-[42px]";

  if (!href && !certificate.verifyUrl) {
    return (
      <p className="max-w-[42ch] font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-muted">
        Original certificate file not on record — upload it in the admin panel.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {onView && hasFile(certificate) ? (
        <button
          type="button"
          onClick={(event) => onView(event.currentTarget)}
          className={`group inline-flex ${height} items-center gap-2.5 border border-accent/50 bg-accent/10 px-4 font-mono text-[9px] uppercase tracking-[0.16em] text-ink transition-colors hover:bg-accent hover:text-bg`}
        >
          <i className="fa-solid fa-expand fa-fw text-[12px]" aria-hidden /> View Certificate
        </button>
      ) : null}
      {href ? (
        <a
          href={href}
          download
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          className={`inline-flex ${height} items-center gap-2.5 border border-line px-4 font-mono text-[9px] uppercase tracking-[0.16em] text-silver transition-colors hover:border-line-strong hover:text-ink`}
        >
          <i className="fa-solid fa-download fa-fw text-[12px]" aria-hidden /> Download
        </a>
      ) : null}
      {certificate.verifyUrl ? (
        <a
          href={certificate.verifyUrl}
          target="_blank"
          rel="noreferrer noopener"
          className={`inline-flex ${height} items-center gap-2.5 px-2 font-mono text-[9px] uppercase tracking-[0.16em] text-accent transition-colors hover:text-ink`}
        >
          Verify <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[10px]" aria-hidden />
        </a>
      ) : null}
    </div>
  );
}

function CertificateMeta({ certificate }: { certificate: CertificateRecord }) {
  const date = formatDate(certificate.issueDate);
  const rows = [
    date ? { label: "Issue date", value: date } : null,
    certificate.credentialId
      ? { label: "Credential ID", value: certificate.credentialId }
      : null,
  ].filter((row): row is { label: string; value: string } => Boolean(row));

  if (rows.length === 0) return null;

  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} data-meta className="border-t border-line pt-3">
          <dt className="font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
            {row.label}
          </dt>
          <dd className="mt-1.5 break-words font-display text-[14px] leading-snug text-ink">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CertificateInfo({
  certificate,
  index,
  onView,
}: {
  certificate: CertificateRecord;
  index: number;
  onView?: (trigger?: HTMLElement | null) => void;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-display text-[clamp(2.3rem,4vw,3.8rem)] font-semibold leading-[0.8] tracking-[-0.05em] text-accent">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="h-px w-8 bg-line-strong" aria-hidden />
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
          {certificate.category}
        </span>
        <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.2em] text-muted/80">
          {certificate.type}
        </span>
      </div>

      <h3 className="mt-5 max-w-[16ch] font-display text-[clamp(2.4rem,4.6vw,4.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.05em] text-ink">
        <Words text={certificate.title} />
      </h3>

      <div data-meta className="mt-6 border-t border-line pt-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-muted">
          <i className="fa-solid fa-award fa-fw mr-2 text-accent" aria-hidden />
          Issuer &amp; Date
        </p>
        <p className="mt-2 font-mono text-[12px] uppercase leading-relaxed tracking-[0.14em] text-accent">
          {issuerLine(certificate)}
          {certificate.issueDate ? `  ·  ${formatDate(certificate.issueDate)}` : ""}
        </p>
      </div>

      <p
        data-meta
        className="mt-4 max-w-[48ch] text-[14px] leading-relaxed text-silver/70"
      >
        {certificate.description}
      </p>

      <div data-meta className="mt-5">
        <CertificateMeta certificate={certificate} />
      </div>

      <div data-meta className="mt-6">
        <CertificateActions certificate={certificate} onView={onView} />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Accessible full-screen certificate viewer                           */
/* ------------------------------------------------------------------ */

function CertificateViewer({
  certificate,
  onClose,
}: {
  certificate: CertificateRecord;
  onClose: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const image = safeImageSrc(certificate.imageUrl);
  const href = downloadHref(certificate);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        setZoom((value) => Math.min(3, Number((value + 0.2).toFixed(2))));
        return;
      }
      if (event.key === "-") {
        setZoom((value) => Math.max(1, Number((value - 0.2).toFixed(2))));
        return;
      }
      if (event.key === "0") {
        setZoom(1);
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => element.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    const closeButton = panelRef.current?.querySelector<HTMLButtonElement>("[data-modal-close]");
    closeButton?.focus();

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;
    if (!prefersReducedMotion()) {
      loadGsap().then(({ gsap }) => {
        if (cancelled || !rootRef.current || !panelRef.current) return;
        ctx = gsap.context(() => {
          gsap
            .timeline({ defaults: { ease: "expo.out" } })
            .fromTo(rootRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
            .fromTo(
              panelRef.current,
              { autoAlpha: 0, y: 26, scale: 0.975 },
              { autoAlpha: 1, y: 0, scale: 1, duration: 0.55 },
              0.04,
            );
        });
      });
    }

    return () => {
      cancelled = true;
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      ctx?.revert();
    };
  }, [onClose]);

  return (
    <div
      ref={rootRef}
      className="cert-viewer fixed inset-0 z-[120] flex items-center justify-center p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-viewer-title"
    >
      <button
        type="button"
        aria-label="Close certificate viewer"
        tabIndex={-1}
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        className="cert-viewer-panel relative flex max-h-[94svh] w-full max-w-[1220px] flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-accent">
              {certificate.category} <span className="mx-1.5 text-muted">/</span> Certificate viewer
            </p>
            <h3
              id="certificate-viewer-title"
              className="mt-1 truncate font-display text-[15px] text-ink"
            >
              {certificate.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 hidden font-mono text-[8px] tabular-nums tracking-[0.14em] text-muted sm:inline">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((value) => Math.max(1, Number((value - 0.2).toFixed(2))))}
              aria-label="Zoom out"
              className="btn-icon"
            >
              <i className="fa-solid fa-minus fa-fw text-[12px]" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setZoom((value) => Math.min(3, Number((value + 0.2).toFixed(2))))}
              aria-label="Zoom in"
              className="btn-icon"
            >
              <i className="fa-solid fa-plus fa-fw text-[12px]" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="flex h-[38px] items-center border border-line px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              Fit
            </button>
            <button
              type="button"
              data-modal-close
              onClick={onClose}
              aria-label="Close certificate viewer"
              className="btn-icon"
            >
              <i className="fa-solid fa-xmark fa-fw text-[14px]" aria-hidden />
            </button>
          </div>
        </div>

        <div className="cert-scroll min-h-0 flex-1 overflow-auto bg-bg p-3 sm:p-5">
          {image ? (
            <div
              className="mx-auto transition-[width] duration-300 ease-out"
              style={{ width: `${Math.round(zoom * 100)}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={`${certificate.title} — original certificate artwork`}
                style={zoom <= 1 ? { maxHeight: "68svh", width: "auto", maxWidth: "100%" } : undefined}
                className="mx-auto block h-auto bg-white object-contain shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]"
              />
            </div>
          ) : certificate.pdfUrl ? (
            <iframe
              src={certificate.pdfUrl}
              title={certificate.title}
              className="h-[68svh] w-full border-0 bg-white"
            />
          ) : (
            <div className="flex h-[40vh] items-center justify-center">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                No preview file on record. Upload the original certificate in the admin panel.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
              {issuerLine(certificate)}
              {certificate.issueDate ? ` · ${formatDate(certificate.issueDate)}` : ""}
              {certificate.credentialId ? ` · ID ${certificate.credentialId}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {href ? (
              <a
                href={href}
                download
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noreferrer" : undefined}
                className="inline-flex h-[36px] items-center gap-2 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-silver transition-colors hover:border-line-strong hover:text-ink"
              >
                <i className="fa-solid fa-download fa-fw text-[12px]" aria-hidden /> Download
              </a>
            ) : null}
            {certificate.verifyUrl ? (
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-[36px] items-center gap-2 border border-accent/45 px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-accent transition-colors hover:bg-accent hover:text-bg"
              >
                Verify <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[10px]" aria-hidden />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PROOF OF LEARNING® — pinned credential exhibition                 */
/* ------------------------------------------------------------------ */

export default function CredentialArchive({
  certificates,
}: {
  certificates: CertificateRecord[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(0);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [entering, setEntering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [viewer, setViewer] = useState<CertificateRecord | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const total = certificates.length;

  /* Preload original artwork so transitions never show a blank frame. */
  useEffect(() => {
    certificates.forEach((certificate) => {
      const src = safeImageSrc(certificate.imageUrl);
      if (!src) return;
      const image = new window.Image();
      image.src = src;
    });
  }, [certificates]);

  /* Pinned desktop stage driven by one ScrollTrigger. */
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || total === 0) return;

    let ctx: { revert: () => void } | null = null;
    let mm: {
      add: (query: string, callback: () => () => void) => void;
      kill: () => void;
    } | null = null;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !sectionRef.current || !stageRef.current) return;

      mm = gsap.matchMedia();
      ctx = gsap.context(() => {
        mm?.add(
          "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          () => {
            const applyProgress = (value: number) => {
              const clamped = Math.min(1, Math.max(0, value));
              const rounded = Math.round(clamped * 1000) / 1000;
              if (Math.abs(rounded - progressRef.current) > 0.002) {
                progressRef.current = rounded;
                setProgress(rounded);
              }

              const index = Math.min(total - 1, Math.floor(clamped * total));
              if (index !== currentRef.current) {
                const nextDirection = index > currentRef.current ? 1 : -1;
                setPrevious(currentRef.current);
                currentRef.current = index;
                setDirection(nextDirection);
                setEntering(true);
                setActive(index);
              }
            };

            const trigger = ScrollTrigger.create({
              id: "certificates-pin",
              trigger: sectionRef.current!,
              start: "top top",
              end: () => `+=${total * window.innerHeight}`,
              pin: stageRef.current!,
              pinSpacing: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => applyProgress(self.progress),
              onRefresh: (self) => applyProgress(self.progress),
            });

            return () => {
              trigger.kill();
            };
          },
        );
      }, section);
    });

    return () => {
      cancelled = true;
      mm?.kill();
      ctx?.revert();
    };
  }, [total]);

  /* Synchronized entrance for the single active certificate. */
  useLayoutEffect(() => {
    if (!entering) return;
    const item = itemRef.current;
    if (!item) return;

    if (prefersReducedMotion()) {
      item.classList.remove("stage-pre");
      setEntering(false);
      return;
    }

    let cancelled = false;
    let timeline: { kill: () => void } | null = null;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !itemRef.current) return;
      const el = itemRef.current;
      if (!el) return;
      const dir = direction;

      gsap.set(el, { autoAlpha: 0, y: dir * 40 });
      el.classList.remove("stage-pre");

      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: () => setEntering(false),
      });
      timeline = tl;

      tl.to(el, { autoAlpha: 1, y: 0, duration: 0.72 }, 0)
        .fromTo(
          el.querySelector("[data-cert-frame]"),
          { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "expo.inOut" },
          0.06,
        )
        .fromTo(
          el.querySelectorAll("[data-word]"),
          { yPercent: 112 },
          { yPercent: 0, duration: 0.85, stagger: 0.035 },
          0.08,
        )
        .fromTo(
          el.querySelectorAll("[data-meta]"),
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.56, stagger: 0.05, ease: "power3.out" },
          0.16,
        );
    });

    return () => {
      cancelled = true;
      timeline?.kill();
    };
  }, [entering, active, direction]);

  const openViewer = useCallback((certificate: CertificateRecord, trigger?: HTMLElement | null) => {
    triggerRef.current = trigger ?? null;
    setViewer(certificate);
  }, []);

  const closeViewer = useCallback(() => {
    setViewer(null);
    const trigger = triggerRef.current;
    if (trigger) window.setTimeout(() => trigger.focus(), 0);
  }, []);

  if (total === 0) return null;
  const current = certificates[active] ?? certificates[0];

  return (
    <section ref={sectionRef} id="certificates" className="relative isolate bg-bg">
      {/* Mobile / tablet: sequential list (no pinned scroll). */}
      <div className="relative overflow-hidden border-y border-line py-16 md:py-20 lg:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_2%,rgba(53,20,90,0.68),transparent_58%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.16]" />
        </div>
        <div className="shell relative">
          <p className="eyebrow" data-motion="body">
            IBSAM® / Credential archive <span className="text-accent">/ 06</span>
          </p>
          <h2
            data-motion="title"
            className="display mt-4 text-[clamp(2.2rem,7vw,3.8rem)] text-ink"
          >
            PROOF OF LEARNING
            <span className="ml-1 align-super text-[0.42em] text-accent">®</span>
          </h2>
          <p className="mt-3 max-w-[40ch] font-editorial text-[clamp(1.1rem,2.6vw,1.35rem)] italic leading-snug text-lavender">
            Every milestone represents curiosity, discipline, and continuous growth.
          </p>

          <div data-motion="list" className="mt-10 flex flex-col gap-12">
            {certificates.map((certificate, index) => (
              <article key={certificate.id} className="border-t border-line pt-8">
                <div className="relative h-[clamp(240px,58vw,430px)] w-full">
                  <Artwork
                    certificate={certificate}
                    className="h-full"
                    onOpen={
                      hasFile(certificate)
                        ? () => {
                            const activeElement = document.activeElement as HTMLElement | null;
                            openViewer(certificate, activeElement);
                          }
                        : undefined
                    }
                  />
                </div>
                <div className="mt-7">
                  <CertificateInfo
                    certificate={certificate}
                    index={index}
                    onView={
                      hasFile(certificate)
                        ? (trigger) => openViewer(certificate, trigger)
                        : undefined
                    }
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: one fixed certificate stage. */}
      <div
        ref={stageRef}
        className="relative hidden h-screen w-full flex-col overflow-hidden bg-bg lg:flex"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_22%,rgba(53,20,90,0.72),transparent_56%),radial-gradient(circle_at_90%_88%,rgba(25,13,39,0.95),transparent_58%),radial-gradient(circle_at_70%_10%,rgba(113,57,184,0.16),transparent_50%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.13]" />
          <p className="absolute -right-[2vw] bottom-[-4vw] select-none whitespace-nowrap font-display text-[23vw] font-bold leading-none tracking-[-0.075em] text-outline opacity-[0.055]">
            PROOF
          </p>
          <div className="scan-line absolute inset-x-0 top-[38%] h-px bg-[linear-gradient(90deg,transparent,rgba(185,154,239,0.16),transparent)]" />
        </div>

        <div className="shell relative z-20 flex shrink-0 flex-wrap items-end justify-between gap-x-8 gap-y-1 pb-1 pt-[70px]">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h2 className="font-display text-[clamp(1.55rem,2.5vw,2.3rem)] font-medium leading-none tracking-[-0.04em] text-ink">
              PROOF OF LEARNING
              <span className="ml-1 align-super font-display text-[0.46em] text-accent">
                ®
              </span>
            </h2>
            <p className="font-editorial text-[clamp(1rem,1.35vw,1.22rem)] italic leading-none text-lavender/90">
              Every milestone represents curiosity, discipline, and continuous growth.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden gap-1.5 md:flex" aria-hidden>
              {certificates.map((certificate, index) => (
                <span
                  key={certificate.id}
                  className={`h-[3px] rounded-full transition-all duration-500 ${
                    index === active ? "w-9 bg-accent" : index < active ? "w-4 bg-accent/50" : "w-4 bg-line-strong"
                  }`}
                />
              ))}
            </span>
            <span
              className="font-mono text-[12px] uppercase tracking-[0.2em] text-ink tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {String(active + 1).padStart(2, "0")}{" "}
              <span className="text-muted">/ {String(total).padStart(2, "0")}</span>
            </span>
          </div>
        </div>

        {/* One active certificate in the stage */}
        <div className="relative z-10 min-h-0 flex-1">
          <div
            key={current.id}
            ref={itemRef}
            data-item={active}
            className={`absolute inset-0 flex items-center ${entering ? "stage-pre" : ""}`}
          >
            {previous !== null && previous !== active && certificates[previous] ? (
              <p
                key={`ghost-${previous}-${active}`}
                aria-hidden
                className="stage-ghost pointer-events-none absolute left-[4vw] top-[15%] z-0 max-w-[14ch] font-display text-[clamp(2.4rem,4.6vw,4.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.05em] text-outline"
              >
                {certificates[previous].title}
              </p>
            ) : null}
            <div className="shell relative z-10 grid h-full w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-10 xl:gap-16">
              <div className="min-w-0">
                <CertificateInfo
                  certificate={current}
                  index={active}
                  onView={(trigger) => openViewer(current, trigger)}
                />
              </div>

              <div className="relative min-w-0">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(113,57,184,0.34),transparent_66%)] blur-3xl"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-3 translate-x-2 translate-y-2 border border-accent/15"
                />
                <div data-cert-frame className="relative h-[clamp(320px,54vh,540px)] w-full">
                  <Artwork
                    certificate={current}
                    priority
                    className="h-full"
                    onOpen={
                      hasFile(current) ? () => openViewer(current) : undefined
                    }
                  />
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                    {safeImageSrc(current.imageUrl) ? "Original artwork" : "Artwork pending"}
                    <span className="mx-2 text-accent">/</span>
                    {current.category}
                  </span>
                  {current.verifyUrl ? (
                    <a
                      href={current.verifyUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-accent"
                    >
                      Verify credential
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-bg transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        <i className="fa-solid fa-arrow-up-right-from-square fa-fw text-[12px]" aria-hidden />
                      </span>
                    </a>
                  ) : hasFile(current) ? (
                    <button
                      type="button"
                      onClick={() => openViewer(current)}
                      className="group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-accent"
                    >
                      View certificate
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-bg transition-transform duration-300 group-hover:-translate-y-0.5">
                        <i className="fa-solid fa-expand fa-fw text-[12px]" aria-hidden />
                      </span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Single progress indicator */}
        <div className="shell relative z-20 flex shrink-0 items-center gap-6 pb-6 pt-2">
          <div className="flex flex-1 items-center gap-2" aria-hidden>
            {certificates.map((certificate, index) => (
              <span
                key={certificate.id}
                className={`relative h-[2px] flex-1 overflow-hidden transition-colors duration-500 ${
                  index <= active ? "bg-accent/25" : "bg-line-strong"
                }`}
              >
                <span
                  className="absolute inset-y-0 left-0 bg-accent transition-[width] duration-500 ease-out"
                  style={{
                    width:
                      index < active
                        ? "100%"
                        : index === active
                          ? total === 1
                            ? "100%"
                            : `${Math.min(100, Math.max(8, (progress * total - active) * 100))}%`
                          : "0%",
                  }}
                />
              </span>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <p className="hidden font-mono text-[8px] uppercase tracking-[0.22em] text-muted lg:block">
              {active < total - 1
                ? `Next — ${certificates[active + 1].title}`
                : "End of archive"}
            </p>
            <span
              className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {viewer ? <CertificateViewer certificate={viewer} onClose={closeViewer} /> : null}
    </section>
  );
}
