"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  ExternalLink,
  Pencil,
  Search,
  Star,
  X,
} from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import {
  deleteCertificateResultAction,
  moveCertificateAction,
  toggleCertificateFeaturedAction,
  toggleCertificatePublishedAction,
} from "@/app/admin/certifications/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export type AdminCertificateRow = {
  id: string;
  title: string;
  issuer: string;
  category: string;
  featured: boolean;
  published: boolean;
  order: number;
  imageUrl: string;
  pdfUrl: string;
};

const PAGE_SIZE = 8;

export default function CertificateAdminList({ certificates }: { certificates: AdminCertificateRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(0);

  const categories = useMemo(
    () => Array.from(new Set(certificates.map((item) => item.category))).sort(),
    [certificates],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return certificates.filter((cert) => {
      const matchesTerm =
        !term || [cert.title, cert.issuer, cert.category].join(" ").toLowerCase().includes(term);
      const matchesStatus =
        status === "all" ||
        (status === "published" && cert.published) ||
        (status === "draft" && !cert.published) ||
        (status === "featured" && cert.featured);
      const matchesCategory = category === "all" || cert.category === category;
      return matchesTerm && matchesStatus && matchesCategory;
    });
  }, [certificates, query, status, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const reset = () => {
    setQuery("");
    setStatus("all");
    setCategory("all");
    setPage(0);
  };

  return (
    <div>
      <div className="mt-6 flex flex-col gap-3 border border-line bg-[#100722] p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-cert-search" className="sr-only">
            Search certificates
          </label>
          <Search
            size={14}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            id="admin-cert-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Search by title, issuer or category"
            className="admin-input pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
            className="admin-input w-[150px]"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
            <option value="featured">Featured</option>
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(0);
            }}
            className="admin-input w-[190px]"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {query || status !== "all" || category !== "all" ? (
            <button
              type="button"
              onClick={reset}
              className="flex h-[38px] items-center gap-1.5 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
            >
              <X size={11} aria-hidden /> Reset
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
        <span>
          {filtered.length} of {certificates.length} records
        </span>
        <span>
          {certificates.filter((cert) => cert.published).length} published ·{" "}
          {certificates.filter((cert) => cert.featured).length} featured
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 border border-line bg-[#100722] p-8 text-center">
          <p className="text-sm text-ink">No certificates match this view.</p>
          <button
            type="button"
            onClick={reset}
            className="btn btn-ghost mt-4 h-[38px] px-4 text-[10px]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line border border-line bg-[#100722]">
          {visible.map((cert) => (
            <li key={cert.id} className="flex flex-wrap items-center gap-4 px-4 py-4 md:px-5">
              <div className="relative h-[54px] w-[86px] shrink-0 overflow-hidden border border-line bg-[#130A27]">
                {cert.imageUrl ? (
                  <SafeImage
                    src={cert.imageUrl}
                    alt=""
                    fill
                    sizes="86px"
                    className="object-contain"
                    fallbackLabel=""
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Award size={18} className="text-muted" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14px] text-ink">{cert.title}</p>
                  {cert.featured ? (
                    <span className="border border-accent/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-accent">
                      Featured
                    </span>
                  ) : null}
                  <span
                    className={`border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] ${
                      cert.published
                        ? "border-line-strong text-[#d5d5d5]"
                        : "border-[#5a3a00] text-[#d0b98a]"
                    }`}
                  >
                    {cert.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  {cert.issuer} · {cert.category} · order {cert.order}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <form action={moveCertificateAction}>
                  <input type="hidden" name="id" value={cert.id} />
                  <input type="hidden" name="direction" value="up" />
                  <SubmitButton
                   
                    title="Move up"
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:text-ink"
                  >
                    <ChevronUp size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <form action={moveCertificateAction}>
                  <input type="hidden" name="id" value={cert.id} />
                  <input type="hidden" name="direction" value="down" />
                  <SubmitButton
                   
                    title="Move down"
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:text-ink"
                  >
                    <ChevronDown size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <form action={toggleCertificateFeaturedAction}>
                  <input type="hidden" name="id" value={cert.id} />
                  <input type="hidden" name="featured" value={String(!cert.featured)} />
                  <SubmitButton
                   
                    title={cert.featured ? "Remove from featured" : "Mark as featured"}
                    className={`flex h-8 w-8 items-center justify-center border ${
                      cert.featured ? "border-accent/50 text-accent" : "border-line text-muted"
                    }`}
                  >
                    <Star size={13} aria-hidden />
                  </SubmitButton>
                </form>
                <form action={toggleCertificatePublishedAction}>
                  <input type="hidden" name="id" value={cert.id} />
                  <input type="hidden" name="published" value={String(!cert.published)} />
                  <SubmitButton
                   
                    title={cert.published ? "Unpublish" : "Publish"}
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                  >
                    {cert.published ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
                  </SubmitButton>
                </form>
                {cert.imageUrl || cert.pdfUrl ? (
                  <a
                    href={cert.pdfUrl || cert.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    title="Preview file"
                    className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                  >
                    <ExternalLink size={13} aria-hidden />
                  </a>
                ) : null}
                <Link
                  href={`/admin/certifications/${cert.id}`}
                  title="Edit"
                  className="flex h-8 w-8 items-center justify-center border border-line-strong text-ink"
                >
                  <Pencil size={13} aria-hidden />
                </Link>
                <ConfirmDelete
                  id={cert.id}
                  name={cert.title}
                  action={deleteCertificateResultAction}
                  description="This removes the certificate and its uploaded image or PDF."
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 ? (
        <div className="mt-4 flex items-center justify-between border border-line bg-[#100722] px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            Page {safePage + 1} / {pageCount}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage(Math.max(0, safePage - 1))}
              disabled={safePage === 0}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
            >
              <ChevronLeft size={13} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
              disabled={safePage >= pageCount - 1}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center border border-line text-muted disabled:opacity-30"
            >
              <ChevronRight size={13} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
