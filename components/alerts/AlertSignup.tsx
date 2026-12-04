"use client";

/**
 * components/alerts/AlertSignup.tsx
 *
 * The one email form the free tools share: "Email me when ..." under a result.
 * Renders nothing until the server says alerts are set up (GET /api/alerts),
 * so a deploy without the email keys never shows a form that cannot deliver.
 * Posts to /api/alerts; see app/api/alerts/route.ts for what each kind sends.
 */

import { useEffect, useId, useState } from "react";
import { Bell, Check } from "lucide-react";
import { BTN_PRIMARY_SM } from "@/components/page/Layout";
import { identify, trackEvent } from "@/lib/analytics/client";

let readyCheck: Promise<boolean> | null = null;
function alertsReady(): Promise<boolean> {
  readyCheck ??= fetch("/api/alerts")
    .then((r) => (r.ok ? r.json() : { ready: false }))
    .then((d) => d.ready === true)
    .catch(() => false);
  return readyCheck;
}

const input =
  "h-9 w-full min-w-0 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3.5 text-[14px] text-white placeholder:text-slate-500 transition-colors hover:border-white/[0.14] focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/25";

export default function AlertSignup({
  kind,
  payload = {},
  title,
  note,
  button = "Email me",
  done,
  className = "",
}: {
  kind: "opt-day" | "employer-jobs" | "ats-report";
  /** Extra fields for the request (dates, employer names). */
  payload?: Record<string, unknown>;
  title: string;
  /** One line under the form: what arrives and how often. */
  note: string;
  button?: string;
  /** What to say once it worked. */
  done: string;
  className?: string;
}) {
  const id = useId();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    alertsReady().then((ok) => live && setReady(ok));
    return () => { live = false; };
  }, []);

  if (!ready) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      const r = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, email, ...payload }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong. Try again.");
      setState("done");
      trackEvent("alert-signup", { kind }, "tool");
      identify(email, { source: `alert:${kind}` });
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  return (
    <div className={`rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 ${className}`}>
      {state === "done" ? (
        <p role="status" className="flex items-start gap-2.5 text-[14px] text-slate-300">
          <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>{done} <span className="text-slate-500">Sent to {email}.</span></span>
        </p>
      ) : (
        <form onSubmit={submit} noValidate>
          <label htmlFor={id} className="mb-2.5 flex items-center gap-2 text-[14px] font-medium text-white">
            <Bell aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-soft" />
            {title}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={id}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={input}
              aria-describedby={`${id}-note`}
            />
            <button type="submit" disabled={!email.includes("@") || state === "sending"} className={`${BTN_PRIMARY_SM} shrink-0`}>
              {state === "sending" ? "Sending..." : button}
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-[13px] text-amber-300">{error}</p>}
          <p id={`${id}-note`} className="mt-2 text-[12px] leading-relaxed text-slate-500">
            {note} We may also send occasional job-search tips. Unsubscribe in one click.
          </p>
        </form>
      )}
    </div>
  );
}
