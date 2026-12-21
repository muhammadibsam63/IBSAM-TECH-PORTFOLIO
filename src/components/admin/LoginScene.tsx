/**
 * Flat system-check card shown beside the sign-in form. It reads the real
 * environment flags (never secrets), so the status reflects this deployment.
 */
export default function LoginScene() {
  const dbReady = Boolean(process.env.DATABASE_URL);
  const blobReady = Boolean((process.env.BLOB_READ_WRITE_TOKEN ?? "").trim());

  const rows = [
    {
      icon: "fa-solid fa-database",
      label: "Database",
      value: dbReady ? "MongoDB ready" : "Not configured",
      ok: dbReady,
    },
    {
      icon: "fa-solid fa-cloud-arrow-up",
      label: "Media storage",
      value: blobReady ? "Vercel Blob" : "Local folder",
      ok: true,
    },
    {
      icon: "fa-solid fa-shield-halved",
      label: "Session",
      value: "Signed cookie · 8 hours",
      ok: true,
    },
    {
      icon: "fa-solid fa-lock",
      label: "Protection",
      value: "5 tries / 10 min lockout",
      ok: true,
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-white/[0.08] bg-white/[0.025] p-5 backdrop-blur">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(34,211,238,0.55),transparent)]"
      />

      <div className="flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#7FA3B0]">
          <i className="fa-solid fa-terminal text-[10px] text-[#22D3EE]" aria-hidden />
          System check
        </p>
        <span className="inline-flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.2em] text-[#22D3EE]">
          <span
            aria-hidden
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22D3EE] shadow-[0_0_10px_rgba(34,211,238,0.9)]"
          />
          Ready
        </span>
      </div>

      <ul className="mt-4 divide-y divide-white/[0.06]">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-4 py-3">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#22D3EE]/25 bg-[#22D3EE]/[0.06] text-[11px] text-[#22D3EE]">
                <i className={row.icon} aria-hidden />
              </span>
              <span className="text-[12.5px] text-ink">{row.label}</span>
            </span>
            <span
              className={`text-right font-mono text-[8.5px] uppercase tracking-[0.14em] ${
                row.ok ? "text-[#9FB8C8]" : "text-[#d6a4a4]"
              }`}
            >
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
