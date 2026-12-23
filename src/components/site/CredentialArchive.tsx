"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { safeImageSrc } from "@/lib/images";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap-client";
import { useShowcaseScroll } from "@/components/site/useShowcaseScroll";
import type { CertificateRecord } from "@/lib/certificates";
import { shortCertificateTitle } from "@/lib/certificate-title";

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
          <span data-word className="inline-block" style={{ ["--word-index" as string]: index }}>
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
      {/* Thumbnail text overlay: certificate title + issuer on the artwork */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-3 bottom-3 z-10 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 pb-3 pt-10"
      >
        <span
          data-thumb-title
          className="block font-display text-[clamp(0.95rem,4.2vw,1.35rem)] font-bold uppercase leading-tight tracking-[-0.02em] text-white"
        >
          {shortCertificateTitle(certificate.title)}
        </span>
        <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.22em] text-white/75 sm:text-[9px]">
          {issuerLine(certificate)}
        </span>
      </span>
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
        <span className="font-display text-[clamp(1.9rem,8vw,3.8rem)] font-semibold leading-[0.8] tracking-[-0.05em] text-accent">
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

      <h3 title={certificate.title} className="mt-5 max-w-[16ch] font-display text-[clamp(1.4rem,3.4vw,3.1rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-ink">
        <Words text={shortCertificateTitle(certificate.title)} />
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
        {shortCertificateTitle(certificate.title) !== certificate.title ? (
          <p className="mt-1.5 text-[12px] leading-relaxed text-silver/60">
            {certificate.title}
          </p>
        ) : null}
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
/*  CERTIFICATES® — reference scroll flow: certificate blocks    */
/*  scroll up from below on the left, artwork stays sticky right.     */
/* ------------------------------------------------------------------ */

export default function CredentialArchive({
  certificates,
}: {
  certificates: CertificateRecord[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);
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

  useShowcaseScroll(sectionRef, itemRefs, total, setActive);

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

  const goTo = (index: number) => {
    itemRefs.current[index]?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section ref={sectionRef} id="certificates" className="relative isolate overflow-x-clip bg-bg">
      {/* Mobile / tablet: sequential list. */}
      <div className="relative overflow-hidden border-y border-line py-12 md:py-20 lg:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_2%,rgba(10,60,70,0.68),transparent_58%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.16]" />
        </div>
        <div className="shell relative">
          <p className="eyebrow" data-motion="body">
            Certificates <span className="text-accent">/ 06</span>
          </p>
          <h2 data-motion="title" className="display mt-4 text-[clamp(1.9rem,8.5vw,3.8rem)] text-ink">
            CERTIFICATES
            <span className="ml-1 align-super text-[0.42em] text-accent">®</span>
          </h2>
          <div data-motion="list" className="mt-10 flex flex-col gap-12">
            {certificates.map((certificate, index) => (
              <article key={certificate.id} data-showcase-reveal className="border-t border-line pt-8">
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

      {/* Desktop: scrolling left column + sticky right artwork. */}
      <div className="relative hidden border-y border-line lg:block">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_8%,rgba(10,60,70,0.72),transparent_56%),radial-gradient(circle_at_90%_60%,rgba(7,25,35,0.95),transparent_58%)]" />
          <div className="absolute inset-0 bg-grid-fine opacity-[0.13]" />
        </div>

        <div className="shell relative">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1 pb-4 pt-[88px]">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h2 className="font-display text-[clamp(1.55rem,2.5vw,2.3rem)] font-medium leading-none tracking-[-0.04em] text-ink">
                CERTIFICATES
                <span className="ml-1 align-super font-display text-[0.46em] text-accent">®</span>
              </h2>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
              <i className="fa-solid fa-arrow-down fa-fw mr-2 text-accent" aria-hidden />
              Scroll
            </p>
          </div>

          <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-10 xl:gap-16">
            {/* Left: tall scrolling list, each block rises from below. */}
            <div className="min-w-0">
              {certificates.map((certificate, index) => (
                <article
                  key={certificate.id}
                  data-index={index}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  aria-current={index === active ? "true" : undefined}
                  data-showcase-reveal
                  data-active={index === active ? "true" : "false"}
                  className={`showcase-item flex min-h-[92vh] flex-col justify-center py-16 motion-reduce:transition-none ${
                    index === active ? "opacity-100" : "opacity-35"
                  }`}
                >
                  <CertificateInfo
                    certificate={certificate}
                    index={index}
                    onView={(trigger) => openViewer(certificate, trigger)}
                  />
                  <p className="mt-10 flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
                    <span className="h-px w-10 bg-line-strong" aria-hidden />
                    {index < total - 1
                      ? `Next below — ${shortCertificateTitle(certificates[index + 1].title)}`
                      : "End of archive"}
                  </p>
                </article>
              ))}
            </div>

            {/* Right: sticky artwork panel. */}
            <div className="sticky top-0 flex h-screen min-w-0 flex-col justify-center py-[72px]">
              <div className="mb-5 flex items-center justify-between gap-4">
                <span className="flex gap-1.5" aria-hidden>
                  {certificates.map((certificate, index) => (
                    <span
                      key={certificate.id}
                      className={`h-[3px] rounded-full transition-all duration-500 motion-reduce:transition-none ${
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
                  <span key={active} className="showcase-counter">
                    {String(active + 1).padStart(2, "0")}
                  </span>{" "}
                  <span className="text-muted">/ {String(total).padStart(2, "0")}</span>
                </span>
              </div>

              <div className="showcase-visual relative">
                <div
                  aria-hidden
                  className="showcase-glow pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.5),transparent_66%)] blur-3xl"
                />
                {certificates.map((certificate, index) => (
                  <div
                    key={certificate.id}
                    aria-hidden={index !== active}
                    className={
                      index === active
                        ? "relative h-[clamp(320px,52vh,520px)] w-full translate-y-0 scale-100 opacity-100 transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                        : "pointer-events-none invisible absolute inset-x-0 top-0 h-[clamp(320px,52vh,520px)] w-full translate-y-14 scale-[0.955] opacity-0 transition-[opacity,transform,visibility] delay-[0ms,0ms,850ms] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    }
                  >
                    <Artwork
                      certificate={certificate}
                      priority={index === 0}
                      className="h-full"
                      onOpen={hasFile(certificate) ? () => openViewer(certificate) : undefined}
                    />
                  </div>
                ))}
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
                    Verify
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
                    View
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-bg transition-transform duration-300 group-hover:-translate-y-0.5">
                      <i className="fa-solid fa-expand fa-fw text-[12px]" aria-hidden />
                    </span>
                  </button>
                ) : null}
              </div>

              <div aria-hidden className="mt-7 h-[2px] w-full overflow-hidden rounded-full bg-line">
                <span className="showcase-progress-fill block h-full w-full rounded-full bg-[linear-gradient(90deg,#8B5CF6,#22D3EE,#34D399)]" />
              </div>

              {/* Clickable progress rail */}
              <div className="mt-6 flex items-end gap-2" aria-label="Choose a certificate">
                {certificates.map((certificate, index) => (
                  <button
                    key={certificate.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Scroll to certificate ${String(index + 1).padStart(2, "0")}: ${certificate.title}`}
                    aria-current={index === active ? "step" : undefined}
                    className="group flex min-w-0 flex-1 flex-col gap-2 pb-1 pt-2 text-left"
                  >
                    <span
                      className={`font-mono text-[9px] tracking-[0.2em] transition-colors duration-300 ${
                        index === active ? "text-accent" : "text-muted/55 group-hover:text-silver"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`block h-[2px] w-full rounded-full transition-colors duration-300 ${
                        index === active ? "bg-accent" : index < active ? "bg-accent/45" : "bg-line-strong group-hover:bg-accent/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {viewer ? <CertificateViewer certificate={viewer} onClose={closeViewer} /> : null}
    </section>
  );
}
