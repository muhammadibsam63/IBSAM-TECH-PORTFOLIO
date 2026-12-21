"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { toast } from "@/components/ui/Toaster";

type Result = { ok: boolean; message: string };

/**
 * Premium destructive confirmation. Never uses window.confirm.
 * The modal traps focus, closes on Escape and reports the real server result.
 */
export default function ConfirmDelete({
  id,
  name,
  action,
  label = "Delete",
  description,
}: {
  id: string;
  name: string;
  action: (formData: FormData) => Promise<Result>;
  label?: string;
  description?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) setOpen(false);
      if (event.key !== "Tab" || !dialog.current) return;
      const focusable = dialog.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const cancel = dialog.current?.querySelector<HTMLButtonElement>("[data-cancel]");
    cancel?.focus();

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, pending]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const confirm = () => {
    const data = new FormData();
    data.set("id", id);
    startTransition(async () => {
      try {
        const result = await action(data);
        if (result.ok) {
          toast(result.message, "success");
          close();
          router.refresh();
        } else {
          toast(result.message, "error");
        }
      } catch {
        toast("The delete did not complete. Check the database connection.", "error");
      }
    });
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        title={label}
        aria-label={`${label} ${name}`}
        className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:border-red-400/50 hover:text-red-300"
      >
        <Trash2 size={13} aria-hidden />
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 bg-[#050505]/85 backdrop-blur-sm"
            onClick={() => !pending && close()}
          />

          <div
            ref={dialog}
            className="relative w-full max-w-[460px] border border-line bg-[#07131C] p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95)]"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(232,140,140,0.7),transparent)]"
            />

            <div className="flex items-start justify-between gap-4">
              <span className="flex h-10 w-10 items-center justify-center border border-red-400/30 bg-red-400/[0.06] text-red-300">
                <AlertTriangle size={17} aria-hidden />
              </span>
              <button
                type="button"
                onClick={close}
                disabled={pending}
                aria-label="Close dialog"
                className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:text-ink disabled:opacity-40"
              >
                <X size={14} aria-hidden />
              </button>
            </div>

            <h2 id="confirm-title" className="mt-5 font-display text-[19px] leading-tight text-ink">
              Delete “{name}”?
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-muted">
              {description ??
                "This removes the record from the database and takes it off the public site. This action cannot be undone."}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                data-cancel
                onClick={close}
                disabled={pending}
                className="btn btn-ghost h-[42px] px-4 text-[10px] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={pending}
                className="inline-flex h-[42px] items-center justify-center gap-2 border border-red-400/45 bg-red-400/10 px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-red-200 transition-colors hover:bg-red-400/20 disabled:opacity-60"
              >
                {pending ? (
                  <>
                    <Loader2 size={13} className="animate-spin" aria-hidden /> Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 size={13} aria-hidden /> Delete permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
