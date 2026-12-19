import { ShieldCheck, KeyRound, AlertTriangle } from "lucide-react";
import { changePasswordAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; saved?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const error = params.error;
  const saved = params.saved === "1";

  const message =
    error === "current"
      ? "The current password is incorrect."
      : error === "mismatch"
        ? "The new passwords do not match."
        : error === "short"
          ? "Use at least 10 characters for the new password."
          : null;

  return (
    <div className="mx-auto max-w-[760px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">System</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">ADMIN SECURITY.</h1>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted">
          Sessions are signed httpOnly cookies that expire after eight hours. Five failed
          sign-in attempts lock an address for ten minutes.
        </p>
      </header>

      <section className="mt-6 admin-panel p-5">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <span className="flex h-9 w-9 items-center justify-center border border-line text-accent">
            <KeyRound size={15} aria-hidden />
          </span>
          <div>
            <p className="text-[13px] text-ink">Change password</p>
            <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
              Server-side · bcrypt hashed
            </p>
          </div>
        </div>

        {saved ? (
          <p className="mt-4 border border-emerald-400/30 bg-emerald-400/5 px-3 py-2 text-[12px] text-emerald-300">
            Password updated. Other active sessions are not revoked automatically.
          </p>
        ) : null}
        {message ? (
          <p className="mt-4 flex items-start gap-2 border border-red-400/30 bg-red-400/5 px-3 py-2 text-[12px] text-red-300">
            <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden /> {message}
          </p>
        ) : null}

        <form action={changePasswordAction} className="mt-5 grid gap-3">
          <div>
            <label className="admin-label mb-2 block">Current password</label>
            <input type="password" name="current" required className="admin-input" autoComplete="current-password" />
          </div>
          <div>
            <label className="admin-label mb-2 block">New password</label>
            <input type="password" name="next" required className="admin-input" autoComplete="new-password" />
          </div>
          <div>
            <label className="admin-label mb-2 block">Confirm new password</label>
            <input type="password" name="confirm" required className="admin-input" autoComplete="new-password" />
          </div>
          <SubmitButton className="btn btn-accent h-[42px] px-4 text-[10px]">
            <ShieldCheck size={13} aria-hidden /> Update password
          </SubmitButton>
        </form>
      </section>

      <section className="mt-6 admin-panel p-5">
        <p className="admin-label">Active protections</p>
        <ul className="mt-4 space-y-2 text-[12.5px] text-[#C2B4DC]">
          <li>· Passwords hashed with bcrypt (cost 12).</li>
          <li>· Signed JWT sessions in httpOnly, sameSite=lax cookies.</li>
          <li>· Eight-hour session expiry.</li>
          <li>· Five failed attempts per address per ten minutes.</li>
          <li>· Protected admin APIs via requireSession.</li>
          <li>· No credentials in frontend code or localStorage.</li>
        </ul>
      </section>
    </div>
  );
}
