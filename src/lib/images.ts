/**
 * Image source normalisation.
 *
 * `next/image` throws "Failed to construct 'URL': Invalid URL" when it receives
 * a malformed src (a bare filename, an empty string, a half-typed URL, a blob
 * URL left over from a failed upload). Every image path that comes from the
 * database or a form passes through here first, so an invalid value becomes a
 * deliberate fallback instead of a rendered crash.
 */

const IMAGE_EXTENSION = /\.(png|jpe?g|webp|avif|gif|svg)$/i;
const BARE_PATH = /^[a-zA-Z0-9._~\-/]+$/;

/** Returns a src that is safe to hand to next/image, or null when unusable. */
export function safeImageSrc(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const raw = value.trim();
  if (!raw) return null;

  // Embedded image data URIs ship with the code (e.g. the SMIT BOOTCAMP
  // thumbnail, since snapshot pushes are text-only). Other inline/blob
  // sources cannot be optimised and usually mean a failed upload.
  if (/^data:image\/(png|jpe?g|webp|avif|gif);base64,/i.test(raw)) return raw;
  if (/^(data|blob|javascript|file):/i.test(raw)) return null;

  // Protocol-relative values are ambiguous across environments.
  if (raw.startsWith("//")) return null;

  // Absolute http(s) URLs must actually parse.
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      return url.hostname ? raw : null;
    } catch {
      return null;
    }
  }

  // Any other scheme is not an image we can serve.
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return null;

  // Site-relative path.
  if (raw.startsWith("/")) {
    return raw.includes("..") ? null : raw;
  }

  // Bare relative path saved by hand, e.g. "images/projects/aerotrip.webp".
  if (BARE_PATH.test(raw) && IMAGE_EXTENSION.test(raw)) {
    return `/${raw.replace(/^\.?\//, "")}`;
  }

  return null;
}

/** First usable image from a list, e.g. gallery fallbacks for a thumbnail. */
export function firstImage(...values: unknown[]): string | null {
  for (const value of values) {
    if (Array.isArray(value)) {
      const found = firstImage(...value);
      if (found) return found;
    } else {
      const src = safeImageSrc(value);
      if (src) return src;
    }
  }
  return null;
}

/**
 * Converts a stored focal value into an object-position value.
 * Accepts "top" / "center" / "bottom" as well as "40% 65%" from the cropper.
 */
export function focalToPosition(focus: string | null | undefined): string {
  if (!focus) return "50% 50%";
  const value = focus.trim();
  if (value === "top") return "50% 12%";
  if (value === "bottom") return "50% 88%";
  if (value === "center") return "50% 50%";
  const match = value.match(/^(\d{1,3}(?:\.\d+)?)%\s+(\d{1,3}(?:\.\d+)?)%$/);
  if (!match) return "50% 50%";
  const x = Math.min(100, Math.max(0, Number(match[1])));
  const y = Math.min(100, Math.max(0, Number(match[2])));
  return `${x}% ${y}%`;
}

/** Numeric parts of a focal value, for the crop control. */
export function focalParts(focus: string | null | undefined) {
  const [x, y] = focalToPosition(focus).split(" ").map((part) => Number(part.replace("%", "")));
  return { x: Number.isFinite(x) ? x : 50, y: Number.isFinite(y) ? y : 50 };
}

/** Parses a stored JSON string array of image paths, skipping broken entries. */
export function parseGallery(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => safeImageSrc(item)).filter((item): item is string => Boolean(item));
  }
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.map((item) => safeImageSrc(item)).filter((item): item is string => Boolean(item))
      : [];
  } catch {
    return [];
  }
}
