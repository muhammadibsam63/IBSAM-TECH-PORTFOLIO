"use client";

import { useMemo, useState } from "react";
import { Search, X, ZoomIn, ZoomOut, Download, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { safeImageSrc } from "@/lib/images";
import type { CertificateRecord } from "@/lib/certificates";

export default function CertificationsGallery({
  certificates,
}: {
  certificates: CertificateRecord[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState<CertificateRecord | null>(null);
  const [zoom, setZoom] = useState(1);

  const categories = useMemo(() => {
    const set = new Set(certificates.map((c) => c.category));
    return ["All", ...Array.from(set)];
  }, [certificates]);

  const filtered = useMemo(() => {
    return certificates.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.credentialId.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [certificates, category, query]);

  const open = (c: CertificateRecord) => {
    setActive(c);
    setZoom(1);
  };
  const close = () => setActive(null);

  const navigate = (dir: number) => {
    if (!active) return;
    const idx = filtered.findIndex((c) => c.id === active.id);
    const next = filtered[idx + dir];
    if (next) {
      setActive(next);
      setZoom(1);
    }
  };

  const activePreview = active ? safeImageSrc(active.imageUrl) : null;

  return (
    <>
      {/* Filters + search */}
      <div className="flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] transition-colors ${
                category === cat
                  ? "border-accent/60 bg-accent/[0.07] text-accent"
                  : "border-line text-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search certificates..."
            className="field pl-9"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">No certificates found</p>
          <p className="mt-3 text-sm text-muted">Try a different filter or search term.</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <article
              key={c.id}
              className="group border border-line bg-[#150B2A] transition-colors hover:border-accent/40"
            >
              <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-[#0C051E]">
                <SafeImage
                  src={c.imageUrl}
                  alt={c.title}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                  className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                  fallbackLabel="Certificate image pending"
                />
                {c.featured ? (
                  <span className="absolute left-3 top-3 border border-accent/50 bg-black/70 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
                    Featured
                  </span>
                ) : null}
              </div>
              <div className="p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">{c.category}</p>
                <h3 className="mt-2 font-display text-lg text-ink">{c.title}</h3>
                <p className="mt-1 text-sm text-muted">{c.issuer}{c.platform ? ` · ${c.platform}` : ""}</p>
                {c.issueDate ? (
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    Issued {c.issueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                ) : null}
                {c.credentialId ? (
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    ID: {c.credentialId}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => open(c)}
                    className="btn btn-ghost h-[36px] px-3 text-[11px]"
                  >
                    View
                  </button>
                  {c.pdfUrl ? (
                    <a
                      href={c.pdfUrl}
                      download
                      className="btn btn-ghost h-[36px] px-3 text-[11px]"
                    >
                      <Download size={13} aria-hidden /> PDF
                    </a>
                  ) : null}
                  {c.verifyUrl ? (
                    <a
                      href={c.verifyUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-accent h-[36px] px-3 text-[11px]"
                    >
                      <ExternalLink size={13} aria-hidden /> Verify
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Viewer modal */}
      {active ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <div
            className="relative flex h-full max-h-[92vh] w-full max-w-5xl flex-col border border-line bg-[#150B2A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">{active.category}</p>
                <h3 className="font-display text-lg text-ink">{active.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} className="btn btn-ghost h-[34px] px-2">
                  <ZoomOut size={14} />
                </button>
                <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} className="btn btn-ghost h-[34px] px-2">
                  <ZoomIn size={14} />
                </button>
                <button type="button" onClick={() => setZoom(1)} className="btn btn-ghost h-[34px] px-3 text-[10px]">
                  Fit
                </button>
                {filtered.findIndex((c) => c.id === active.id) > 0 ? (
                  <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost h-[34px] px-2">
                    <ChevronLeft size={14} />
                  </button>
                ) : null}
                {filtered.findIndex((c) => c.id === active.id) < filtered.length - 1 ? (
                  <button type="button" onClick={() => navigate(1)} className="btn btn-ghost h-[34px] px-2">
                    <ChevronRight size={14} />
                  </button>
                ) : null}
                <button type="button" onClick={close} className="btn btn-ghost h-[34px] px-2">
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-[#070312] p-4">
              {activePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activePreview}
                  alt={active.title}
                  style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
                  className="mx-auto max-w-full transition-transform"
                />
              ) : active.pdfUrl ? (
                <iframe
                  src={active.pdfUrl}
                  title={active.title}
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    No preview available — upload an image or PDF in admin.
                  </p>
                </div>
              )}
            </div>
            <div className="border-t border-line px-4 py-3 text-sm text-muted">
              <p className="font-display text-ink">{active.title}</p>
              <p>
                {active.issuer}
                {active.platform ? ` · ${active.platform}` : ""}
                {active.issueDate ? ` · Issued ${active.issueDate.toLocaleDateString()}` : ""}
              </p>
              {active.credentialId ? <p className="font-mono text-[9px] uppercase tracking-[0.14em]">ID: {active.credentialId}</p> : null}
              {active.description ? <p className="mt-2 text-[13px] leading-relaxed">{active.description}</p> : null}
              {active.skills.length > 0 ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {active.skills.map((s) => (
                    <li key={s} className="chip">{s}</li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {active.pdfUrl ? (
                  <a href={active.pdfUrl} download className="btn btn-ghost h-[34px] px-3 text-[11px]">
                    <Download size={13} aria-hidden /> Download PDF
                  </a>
                ) : null}
                {active.verifyUrl ? (
                  <a href={active.verifyUrl} target="_blank" rel="noreferrer noopener" className="btn btn-accent h-[34px] px-3 text-[11px]">
                    <ExternalLink size={13} aria-hidden /> Verify Credential
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
