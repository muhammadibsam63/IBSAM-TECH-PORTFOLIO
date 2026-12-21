"use client";

import { useEffect, useState } from "react";
import { Check, X, AlertTriangle, Info } from "lucide-react";

export type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; message: string };

const EVENT = "ibs-toast";

/** Fire a toast from anywhere in the admin client tree. */
export function toast(message: string, kind: ToastKind = "success") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, kind } }));
}

const styles: Record<ToastKind, { border: string; icon: typeof Check; color: string }> = {
  success: { border: "border-emerald-400/35", icon: Check, color: "text-emerald-300" },
  error: { border: "border-red-400/40", icon: AlertTriangle, color: "text-red-300" },
  info: { border: "border-accent/40", icon: Info, color: "text-accent" },
};

export default function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    // Server actions report add/edit/delete results through a one-shot
    // `admin_flash` cookie (see src/lib/flash.ts). Poll for it so actions
    // that stay on the same page still produce a visible notification.
    const checkFlash = () => {
      const match = document.cookie.match(/(?:^|;\s*)admin_flash=([^;]*)/);
      if (!match) return;
      document.cookie = "admin_flash=; path=/admin; max-age=0";
      try {
        const detail = JSON.parse(decodeURIComponent(match[1])) as {
          message?: string;
          kind?: ToastKind;
        };
        if (detail.message) toast(detail.message, detail.kind ?? "success");
      } catch {
        // Ignore malformed flash payloads.
      }
    };
    checkFlash();
    const timer = window.setInterval(checkFlash, 700);

    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; kind: ToastKind }>).detail;
      if (!detail?.message) return;
      const id = Date.now() + Math.random();
      setItems((current) =>
        current.some((item) => item.message === detail.message)
          ? current
          : [...current, { id, kind: detail.kind ?? "success", message: detail.message }],
      );
      window.setTimeout(() => {
        setItems((current) => current.filter((item) => item.id !== id));
      }, 4200);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(EVENT, onToast);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[min(360px,calc(100vw-2.5rem))] flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {items.map((item) => {
        const style = styles[item.kind];
        const Icon = style.icon;
        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 border ${style.border} bg-[#07131C]/98 px-4 py-3 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur`}
          >
            <Icon size={14} className={`mt-0.5 shrink-0 ${style.color}`} aria-hidden />
            <p className="flex-1 text-[12.5px] leading-relaxed text-ink">{item.message}</p>
            <button
              type="button"
              onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
              aria-label="Dismiss notification"
              className="text-muted transition-colors hover:text-ink"
            >
              <X size={13} aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
