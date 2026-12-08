"use client";

/**
 * components/CreatorApplyForm.tsx
 *
 * The application form on /creators. Posts to /api/creators/apply, which
 * stores a pending row that the owner approves in the ERP.
 */

import { useState, type FormEvent } from "react";
import { BTN_PRIMARY, INPUT, SMALL } from "@/components/page/Layout";
import { CODE_RE, RESERVED_CODES, normCode } from "@/lib/creators";

const PLATFORMS = ["YouTube", "TikTok", "Instagram", "LinkedIn", "X", "Newsletter", "Blog", "Other"];
const SIZES = ["Under 1,000", "1,000 to 10,000", "10,000 to 50,000", "50,000 to 250,000", "Over 250,000"];

const LBL = "mb-1.5 block text-[13px] font-medium text-slate-300";

export default function CreatorApplyForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const codeProblem = !code ? "" : !CODE_RE.test(code) ? "3 to 20 letters and digits." : RESERVED_CODES.has(code) ? `${code} is already taken.` : "";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (codeProblem) { setError(`Your code: ${codeProblem}`); return; }
    const f = new FormData(e.currentTarget);
    const body = {
      name: f.get("name"),
      email: f.get("email"),
      platform: f.get("platform"),
      handle: f.get("handle"),
      audienceUrl: f.get("audienceUrl"),
      audienceSize: f.get("audienceSize"),
      pitch: f.get("pitch"),
      code,
      payoutMethod: f.get("payoutMethod"),
      payoutEmail: f.get("payoutEmail"),
      agree: f.get("agree") === "on",
      website: f.get("website"),
    };
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/creators/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong. Try again.");
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-8 text-center">
        <p className="text-lg font-semibold text-white">Application received. Thank you.</p>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-400">
          We read every application ourselves. If it is a fit, you will get an email with your link, your code and
          your creator page in the app.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="c-name" className={LBL}>Your name</label>
        <input id="c-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className={INPUT} />
      </div>
      <div>
        <label htmlFor="c-email" className={LBL}>Email</label>
        <input id="c-email" name="email" type="email" required maxLength={254} autoComplete="email" className={INPUT} />
      </div>
      <div>
        <label htmlFor="c-platform" className={LBL}>Where is your audience?</label>
        <select id="c-platform" name="platform" required defaultValue="" className={`${INPUT} appearance-none`}>
          <option value="" disabled>Choose one</option>
          {PLATFORMS.map((p) => <option key={p} value={p} className="bg-[#0b0d14]">{p}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="c-size" className={LBL}>Audience size</label>
        <select id="c-size" name="audienceSize" required defaultValue="" className={`${INPUT} appearance-none`}>
          <option value="" disabled>Choose one</option>
          {SIZES.map((s) => <option key={s} value={s} className="bg-[#0b0d14]">{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="c-url" className={LBL}>Link to your channel or profile</label>
        <input id="c-url" name="audienceUrl" type="url" required placeholder="https://" maxLength={300} className={INPUT} />
      </div>
      <div>
        <label htmlFor="c-handle" className={LBL}>Handle <span className="text-slate-500">(optional)</span></label>
        <input id="c-handle" name="handle" maxLength={120} placeholder="@yourname" className={INPUT} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-pitch" className={LBL}>How would you share Preciprocal?</label>
        <textarea id="c-pitch" name="pitch" required minLength={20} maxLength={1500} rows={4}
          placeholder="For example: a video on how I prepared for interviews, with my code in the description."
          className={`${INPUT} resize-y`} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-code" className={LBL}>Your code <span className="text-slate-500">(optional)</span></label>
        <input id="c-code" name="code" value={code} maxLength={20} placeholder="JANE10"
          onChange={(e) => setCode(normCode(e.target.value))}
          aria-describedby="c-code-hint" aria-invalid={!!codeProblem}
          className={`${INPUT} font-mono uppercase sm:max-w-xs`} />
        <p id="c-code-hint" className={`mt-1.5 text-[13px] ${codeProblem ? "text-amber-300" : "text-slate-500"}`}>
          {codeProblem || "What your viewers type at checkout for 10% off. Letters and digits. Leave it blank and we will suggest one."}
        </p>
      </div>
      <div>
        <label htmlFor="c-method" className={LBL}>Payout method</label>
        <select id="c-method" name="payoutMethod" required defaultValue="paypal" className={`${INPUT} appearance-none`}>
          <option value="paypal" className="bg-[#0b0d14]">PayPal</option>
          <option value="wise" className="bg-[#0b0d14]">Wise</option>
        </select>
      </div>
      <div>
        <label htmlFor="c-payout" className={LBL}>Payout email <span className="text-slate-500">(if different)</span></label>
        <input id="c-payout" name="payoutEmail" type="email" maxLength={254} className={INPUT} />
      </div>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex items-start gap-3 text-[14px] leading-relaxed text-slate-400 sm:col-span-2">
        <input type="checkbox" name="agree" required className="mt-1 h-4 w-4 shrink-0 accent-indigo-500" />
        <span>
          I agree to the <a href="#terms" className="font-medium text-accent-soft hover:text-white">program terms</a>,
          including no self-referrals and no paid ads on the Preciprocal name.
        </span>
      </label>

      <div className="flex flex-col items-start gap-3 sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
          {state === "sending" ? "Sending..." : "Apply to the program"}
        </button>
        {error && <p role="alert" className="text-[14px] text-amber-300">{error}</p>}
        <p className={SMALL}>We reply by email.</p>
      </div>
    </form>
  );
}
