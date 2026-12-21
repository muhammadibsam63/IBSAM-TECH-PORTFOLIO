import Link from "next/link";
import { Plus } from "lucide-react";
import { getCertificates } from "@/lib/certificates";
import CertificateAdminList, { type AdminCertificateRow } from "@/components/admin/CertificateAdminList";

export const dynamic = "force-dynamic";

export default async function AdminCertificationsPage() {
  const certs = await getCertificates({ includeDrafts: true });

  const rows: AdminCertificateRow[] = certs.map((cert) => ({
    id: cert.id,
    title: cert.title,
    issuer: cert.issuer,
    category: cert.category,
    featured: cert.featured,
    published: cert.published,
    order: cert.order,
    imageUrl: cert.imageUrl,
    pdfUrl: cert.pdfUrl,
  }));

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="flex flex-col gap-4 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Content studio</p>
          <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">CERTIFICATIONS.</h1>
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
            Create, edit and publish certificates. Changes appear on the public site immediately.
          </p>
        </div>
        <Link href="/admin/certifications/new" className="btn btn-accent h-[42px] px-4 text-[12px]">
          <Plus size={14} aria-hidden />
          New certificate
        </Link>
      </header>

      {rows.length === 0 ? (
        <p className="mt-6 border border-line bg-[#07131C] p-8 text-sm text-muted">
          No certificates yet. Create one to get started.
        </p>
      ) : (
        <CertificateAdminList certificates={rows} />
      )}
    </div>
  );
}
