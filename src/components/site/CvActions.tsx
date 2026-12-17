"use client";

import { useState } from "react";

/**
 * CV actions. Print uses the browser's own print flow; the PDF links point at
 * the single public endpoint so a newly uploaded CV is used everywhere.
 */
export default function CvActions({ pdfHref, email }: { pdfHref: string; email: string }) {
  const [downloading, setDownloading] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2.5 print:hidden">
      <a
        href={pdfHref}
        download
        onClick={() => {
          setDownloading(true);
          window.setTimeout(() => setDownloading(false), 1600);
        }}
        className="btn btn-accent h-[44px] px-5 text-[12px]"
        aria-live="polite"
      >
        <i
          className={`fa-solid ${downloading ? "fa-spinner fa-spin" : "fa-download"} text-[12px]`}
          aria-hidden
        />
        {downloading ? "Starting download" : "Download PDF"}
      </a>

      <a
        href={pdfHref}
        target="_blank"
        rel="noreferrer noopener"
        className="btn btn-ghost h-[44px] px-4 text-[12px]"
      >
        <i className="fa-solid fa-file-pdf text-[12px]" aria-hidden />
        Open PDF
      </a>

      <button
        type="button"
        onClick={() => window.print()}
        className="btn btn-ghost h-[44px] px-4 text-[12px]"
      >
        <i className="fa-solid fa-print text-[12px]" aria-hidden />
        Print
      </button>

      <a href={`mailto:${email}`} className="btn btn-ghost h-[44px] px-4 text-[12px]">
        <i className="fa-solid fa-envelope text-[12px]" aria-hidden />
        Email
      </a>
    </div>
  );
}
