import { cookies } from "next/headers";

export const FLASH_COOKIE = "admin_flash";

export type FlashKind = "success" | "error" | "info";

/**
 * One-shot admin notification. Server actions set this cookie; the admin
 * Toaster polls for it, shows the toast and clears it. Works for actions
 * that redirect and for actions that stay on the same page, so every button
 * click produces visible feedback.
 */
export async function setFlash(kind: FlashKind, message: string) {
  try {
    const store = await cookies();
    store.set(FLASH_COOKIE, JSON.stringify({ kind, message }), {
      path: "/admin",
      maxAge: 60,
      sameSite: "lax",
    });
  } catch {
    // Flash is best-effort; never break the action itself.
  }
}

export async function hasFlash(): Promise<boolean> {
  try {
    const store = await cookies();
    return Boolean(store.get(FLASH_COOKIE)?.value);
  } catch {
    return false;
  }
}

/** Turns a thrown action error into an admin-readable reason. */
export function describeActionError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (message.includes("NO_DATABASE_URL") || !process.env.DATABASE_URL) {
    return "Database is not connected: DATABASE_URL is missing in the hosting environment variables.";
  }
  if (/BLOB_READ_WRITE_TOKEN|blob/i.test(message)) {
    return "Upload storage failed: check BLOB_READ_WRITE_TOKEN in the hosting environment variables.";
  }
  if (/P2002|unique/i.test(message)) {
    return "That record already exists (a unique field such as the slug is taken).";
  }
  if (/P2025|not found/i.test(message)) {
    return "That record no longer exists. Refresh the page and try again.";
  }
  if (/connect|timed out|timeout|ECONN|Server selection/i.test(message)) {
    return "Could not reach the database. Check DATABASE_URL and database network access, then retry.";
  }
  return message ? `Something went wrong: ${message.slice(0, 180)}` : "Something went wrong. Please retry.";
}

export function isRedirectError(error: unknown): boolean {
  const digest = (error as { digest?: unknown } | null)?.digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}
