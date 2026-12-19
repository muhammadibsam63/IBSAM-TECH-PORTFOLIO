import { Upload, Trash2, Copy, AlertTriangle, Search, Pencil } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { db } from "@/lib/db";
import { deleteMediaAction, renameMediaAction, uploadMediaAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; q?: string }>;
}) {
  const { error, q } = await searchParams;
  const query = (q ?? "").trim().toLowerCase();

  const allAssets = await db.mediaAsset
    .findMany({ orderBy: { createdAt: "desc" } })
    .catch(() => []);

  const assets = query
    ? allAssets.filter(
        (asset) =>
          asset.filename.toLowerCase().includes(query) || asset.url.toLowerCase().includes(query),
      )
    : allAssets;

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Assets</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">MEDIA.</h1>
        <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
          Upload images for project thumbnails and galleries. Files are stored in Vercel Blob
          in production and under <code className="mx-1 text-accent">public/uploads</code> during
          local development.
        </p>
      </header>

      {error ? (
        <p className="mt-5 flex items-start gap-2 border border-[#5a3a00] bg-[#1a1305] p-4 text-[13px] text-[#d0b98a]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          {error === "size"
            ? "That file is larger than 4 MB. Compress it or resize it first."
            : "That file type is not allowed. Use PNG, JPEG, WebP, GIF or SVG."}
        </p>
      ) : null}

      <section className="mt-6 border border-line bg-[#100722] p-5">
        <form action={uploadMediaAction} className="flex flex-wrap items-end gap-4">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="file" className="mono-label mb-2 block">Upload image</label>
            <input
              id="file"
              name="file"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              required
              className="field file:mr-3 file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-black"
            />
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
              Max 4 MB · PNG, JPEG, WebP, GIF, SVG
            </p>
          </div>
          <SubmitButton className="btn btn-accent h-[46px] px-5 text-[12px]">
            <Upload size={14} aria-hidden />
            Upload
          </SubmitButton>
        </form>
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {assets.length} of {allAssets.length} assets
        </p>
        <form className="relative w-full sm:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by filename or URL..."
            className="field pl-9"
          />
        </form>
      </div>

      {assets.length === 0 ? (
        <p className="mt-6 border border-line bg-[#100722] p-8 text-sm text-muted">
          {query ? "No assets match that search." : "No media yet."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <li key={asset.id} className="border border-line bg-[#100722]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#130A27]">
                <SafeImage
                  src={asset.url}
                  alt={asset.filename}
                  fill
                  sizes="(min-width: 1024px) 30vw, 92vw"
                  className="object-cover object-top"
                  fallbackLabel={asset.filename}
                />
              </div>
              <div className="p-4">
                <p className="truncate font-mono text-[10px] text-ink" title={asset.url}>
                  {asset.filename}
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {formatBytes(asset.size)} · {asset.createdAt.toISOString().slice(0, 10)}
                </p>

                <form action={renameMediaAction} className="mt-3 flex items-center gap-2">
                  <input type="hidden" name="id" value={asset.id} />
                  <label htmlFor={`rename-${asset.id}`} className="sr-only">
                    Rename {asset.filename}
                  </label>
                  <input
                    id={`rename-${asset.id}`}
                    name="filename"
                    defaultValue={asset.filename}
                    className="field h-8 min-w-0 flex-1 px-2 py-1 font-mono text-[10px]"
                  />
                  <SubmitButton
                   
                    className="inline-flex shrink-0 items-center gap-1.5 border border-line px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted hover:text-accent"
                  >
                    <Pencil size={11} aria-hidden />
                    Rename
                  </SubmitButton>
                </form>

                <div className="mt-2 flex items-center gap-2">
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted"
                  >
                    <Copy size={11} aria-hidden />
                    Open
                  </a>
                  <form action={deleteMediaAction}>
                    <input type="hidden" name="id" value={asset.id} />
                    <SubmitButton
                     
                      className="inline-flex items-center gap-1.5 border border-[#5a2222] px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#e08b8b]"
                    >
                      <Trash2 size={11} aria-hidden />
                      Delete
                    </SubmitButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 border-l border-accent/40 pl-5">
        <p className="text-sm leading-relaxed text-muted">
          <span className="text-ink">Storage:</span> uploads go to Vercel Blob when
          <code className="mx-1 text-accent">BLOB_READ_WRITE_TOKEN</code> is configured, which is
          what the deployed site uses. Without a token the file is written to
          <code className="mx-1 text-accent">public/uploads</code>, which only works during local
          development. Local files are renamed on disk; Blob files keep their immutable URL, so
          only the library label changes there.
        </p>
      </div>
    </div>
  );
}
