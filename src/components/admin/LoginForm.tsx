"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, AlertTriangle, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { loginAction, type LoginState } from "@/app/admin/actions";

const initial: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-accent h-[52px] w-full px-6 text-[10px] disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 size={14} className="animate-spin" aria-hidden />
          Verifying
        </>
      ) : (
        <>
          Enter command center
          <ArrowRight size={15} aria-hidden />
        </>
      )}
    </button>
  );
}

function PasswordField() {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id="password"
        name="password"
        type={visible ? "text" : "password"}
        required
        autoComplete="current-password"
        className="field pl-4 pr-12"
        placeholder="Enter your password"
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center border border-transparent text-[#8a79a8] transition-colors hover:border-[#b98cff]/40 hover:text-ink"
      >
        {visible ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
      </button>
    </div>
  );
}

export default function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initial);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="mono-label mb-2 block text-[8.5px] tracking-[0.22em]">
          Admin email
        </label>
        <div className="relative">
          <Mail
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a79a8]"
            aria-hidden
          />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="username"
            autoFocus
            className="field pl-10"
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="mono-label mb-2 block text-[8.5px] tracking-[0.22em]">
          Password
        </label>
        <PasswordField />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 border border-[#7a3a5a]/60 bg-[#2a0d1e]/60 p-3 text-[12.5px] leading-relaxed text-[#f0b7c9]"
        >
          <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden />
          {state.error}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
