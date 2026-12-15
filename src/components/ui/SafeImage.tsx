"use client";

import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import { safeImageSrc } from "@/lib/images";

type SafeImageProps = {
  src: unknown;
  alt: string;
  /** Fill the nearest positioned parent. */
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  /** Serve the source file directly (used with browser preloading). */
  unoptimized?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Rendered when the src is unusable or the request fails. */
  fallback?: ReactNode;
  /** Label shown inside the default fallback plate. */
  fallbackLabel?: string;
};

/**
 * Never hands an invalid path to next/image: unusable values and failed
 * requests render an intentional plate instead of a broken image or a crash.
 */
export default function SafeImage({
  src,
  alt,
  fill,
  width,
  height,
  sizes,
  priority,
  unoptimized,
  className = "",
  style,
  fallback,
  fallbackLabel,
}: SafeImageProps) {
  const resolved = safeImageSrc(src);
  const [failed, setFailed] = useState<string | null>(null);

  const usable = resolved !== null && failed !== resolved;
  const external = resolved !== null && /^https?:\/\//i.test(resolved);

  if (!usable || !resolved) {
    if (fallback !== undefined) return <>{fallback}</>;
    const label = fallbackLabel ?? (alt || "No image");
    if (fill) {
      return (
        <span
          className={`absolute inset-0 flex items-center justify-center bg-grid-fine bg-[#130A27] ${className}`}
          aria-label={label}
          role="img"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#4a4a4a]">
            {label.slice(0, 40)}
          </span>
        </span>
      );
    }
    return (
      <span
        className={`flex items-center justify-center bg-grid-fine bg-[#130A27] ${className}`}
        style={{ width, height, ...style }}
        aria-label={label}
        role="img"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#4a4a4a]">
          No image
        </span>
      </span>
    );
  }

  // External hosts are not in next.config remotePatterns, so serve them
  // directly rather than letting the optimiser reject the request.
  if (external) {
    const common = {
      src: resolved,
      alt,
      className,
      style,
      onError: () => setFailed(resolved),
      loading: priority ? ("eager" as const) : ("lazy" as const),
      decoding: "async" as const,
    };

    if (fill) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          {...common}
          alt={alt}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }}
        />
      );
    }

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img {...common} alt={alt} width={width} height={height} />
    );
  }

  if (fill) {
    return (
      <Image
        src={resolved}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={unoptimized}
        className={className}
        style={style}
        onError={() => setFailed(resolved)}
      />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      width={width ?? 1200}
      height={height ?? 800}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      className={className}
      style={style}
      onError={() => setFailed(resolved)}
    />
  );
}
