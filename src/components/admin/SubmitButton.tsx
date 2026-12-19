"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

/**
 * Submit button with a visible pending state: while the server action runs
 * the button disables itself, shows a spinner and (when given) a working
 * label, so a click always visibly registers.
 */
export default function SubmitButton({
  children,
  pendingLabel,
  className,
  disabled,
  pending: pendingOverride,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
  pendingLabel?: string;
  pending?: boolean;
}) {
  const { pending: formPending } = useFormStatus();
  const pending = pendingOverride ?? formPending;

  return (
    <button
      type="submit"
      {...props}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`${className ?? ""}${pending ? " cursor-wait opacity-70" : ""}`}
    >
      {pending ? (
        <>
          <Loader2 size={14} className="animate-spin" aria-hidden />
          {pendingLabel ?? <span className="sr-only">Working…</span>}
          {pendingLabel ? null : children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
