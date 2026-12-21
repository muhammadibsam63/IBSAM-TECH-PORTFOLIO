/**
 * Surface-level placeholders shown only while a route is streaming in.
 * Every block has fixed dimensions so the real content does not shift.
 */

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

export function SkeletonText({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="skeleton h-[11px]"
          style={{ width: index === lines - 1 ? "62%" : `${92 - index * 6}%` }}
        />
      ))}
    </div>
  );
}

export function SkeletonImage({
  className = "aspect-[16/10]",
  label = "Loading image",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div className={`skeleton relative w-full ${className}`} role="status" aria-label={label}>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`border border-line bg-[#07131C] p-5 ${className}`} aria-hidden>
      <Skeleton className="h-2.5 w-24" />
      <Skeleton className="mt-5 h-6 w-3/4" />
      <SkeletonImage className="mt-5 aspect-[16/10]" />
      <SkeletonText lines={2} className="mt-5" />
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-14" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 6 }: { rows?: number }) {
  return (
    <div className="border border-line bg-[#07131C]" role="status" aria-label="Loading records">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="h-2.5 w-32" />
      </div>
      <ul className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, index) => (
          <li key={index} className="flex items-center gap-4 px-4 py-4">
            <Skeleton className="h-[46px] w-[72px] shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-[45%]" />
              <Skeleton className="h-2 w-[28%]" />
            </div>
            <Skeleton className="h-7 w-7" />
            <Skeleton className="h-7 w-7" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="mx-auto max-w-[1180px]" role="status" aria-label="Loading dashboard">
      <div className="border-b border-line pb-7">
        <Skeleton className="h-2.5 w-28" />
        <Skeleton className="mt-5 h-9 w-[320px] max-w-full" />
        <SkeletonText lines={1} className="mt-4 max-w-[420px]" />
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="border border-line bg-[#07131C] p-5">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-5 h-8 w-16" />
            <Skeleton className="mt-3 h-2 w-24" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <SkeletonTable rows={5} />
        <div className="border border-line bg-[#07131C] p-5">
          <Skeleton className="h-2.5 w-24" />
          <SkeletonText lines={5} className="mt-5" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonProfile() {
  return (
    <div className="mx-auto grid max-w-[1180px] gap-6 lg:grid-cols-[0.8fr_1.2fr]" role="status" aria-label="Loading profile">
      <div className="border border-line bg-[#07131C] p-5">
        <Skeleton className="h-2.5 w-20" />
        <SkeletonImage className="mt-4 aspect-[3/4]" label="Loading photograph" />
        <SkeletonText lines={2} className="mt-5" />
      </div>
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="border border-line bg-[#07131C] p-5">
            <Skeleton className="h-2.5 w-24" />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((__, field) => (
                <div key={field}>
                  <Skeleton className="h-2 w-20" />
                  <Skeleton className="mt-2 h-10 w-full" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonProject() {
  return (
    <article className="border-t border-line pt-8" aria-hidden>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="w-full">
          <Skeleton className="h-2.5 w-32" />
          <Skeleton className="mt-4 h-8 w-2/3" />
        </div>
        <Skeleton className="h-2.5 w-10" />
      </div>
      <SkeletonImage className="aspect-[16/10]" />
      <SkeletonText lines={2} className="mt-5" />
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
      </div>
    </article>
  );
}

export function SkeletonPageHeader() {
  return (
    <div className="border-b border-line pb-8" aria-hidden>
      <Skeleton className="h-2.5 w-24" />
      <Skeleton className="mt-5 h-12 w-[min(620px,90%)]" />
      <SkeletonText lines={2} className="mt-5 max-w-[54ch]" />
    </div>
  );
}
