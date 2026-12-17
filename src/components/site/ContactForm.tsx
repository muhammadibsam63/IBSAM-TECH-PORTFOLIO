"use client";

import { useState } from "react";
import { site } from "@/lib/content";

type State = "idle" | "sending" | "saved" | "failed";

export default function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<string[]>([]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      subject: String(data.get("subject") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };

    const localErrors: string[] = [];
    if (payload.name.length < 2) localErrors.push("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) localErrors.push("That email address does not look valid.");
    if (payload.subject.length < 3) localErrors.push("Add a short subject.");
    if (payload.message.length < 20) localErrors.push("Please write at least 20 characters.");

    if (localErrors.length > 0) {
      setErrors(localErrors);
      setState("failed");
      return;
    }

    setErrors([]);
    setState("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("request failed");
      form.reset();
      setState("saved");
    } catch {
      setState("failed");
      setErrors([
        "The message could not be saved right now. Your text is still in the form — you can send it directly by email instead.",
      ]);
    }
  }

  if (state === "saved") {
    return (
      <div className="border border-accent/40 bg-accent/[0.04] p-8">
        <i className="fa-solid fa-circle-check fa-fw text-[22px] text-accent" aria-hidden />
        <h3 className="mt-4 font-display text-2xl text-ink">Message received.</h3>
        <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-muted">
          Your message is stored in the private inbox and I will reply to the address you
          provided. Nothing was sent to a third party.
        </p>
        <button type="button" onClick={() => setState("idle")} className="btn btn-ghost mt-6 h-[42px] px-4 text-[12px]">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mono-label mb-2 block">
            Your name
          </label>
          <input id="name" name="name" required autoComplete="name" className="field" placeholder="Full name" />
        </div>
        <div>
          <label htmlFor="email" className="mono-label mb-2 block">
            Email address
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="mono-label mb-2 block">
          Subject
        </label>
        <input id="subject" name="subject" required className="field" placeholder="Internship, project or collaboration" />
      </div>

      <div>
        <label htmlFor="message" className="mono-label mb-2 block">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          className="field resize-y"
          placeholder="Tell me what you are building and what you need."
        />
      </div>

      {state === "failed" && errors.length > 0 ? (
        <div role="alert" className="border border-[#5a3a00] bg-[#1a1305] p-4">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
            <i className="fa-solid fa-triangle-exclamation fa-fw text-[12px]" aria-hidden /> Check the form
          </p>
          <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-[#d0b98a]">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
          <a
            href={`mailto:${site.email}`}
            className="mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-accent underline underline-offset-4"
          >
            Email me directly: {site.email}
          </a>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button type="submit" disabled={state === "sending"} className="btn btn-accent h-[50px] px-6 disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Send message"}
          <i className="fa-solid fa-arrow-right fa-fw text-[13px]" aria-hidden />
        </button>
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          Stored privately — no third-party tracking
        </p>
      </div>
    </form>
  );
}
