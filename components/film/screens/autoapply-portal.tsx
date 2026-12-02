"use client";
// Where Auto-apply hands off: the employer's application form, opened in the
// same tab, with the Preciprocal extension's sidebar filling it. The form is
// a generic one (careers.example), not any real site's. Everything Preciprocal
// draws is copied from the extension on Dashboard origin/main (read 2026-12-01):
//   extension/external-apply.js  startHandoffFill (fills on arrival, no click),
//                                 _render (#prc-sidebar: header, job card,
//                                 Completion, Field Status, status banner, file
//                                 rows, Autofill button and its labels), the
//                                 sidebar CSS, showTrackingToast (after submit)
//   extension/everify-badge.js   chip(), light theme
//   extension/sensitive-answers.js  work authorization and sponsorship are
//                                 answered only from the student's saved
//                                 answers, otherwise left blank for them
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCw, Star, Puzzle, X, Minus, Square, Plus, Paperclip, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CompanyLogo } from "./tracker";

const INTER = "[font-family:var(--font-inter),-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif]";

// ── Chrome window, with the tabs this flow has open ────────────────────────

function Tab({ title, on, logo, cam }: { title: string; on?: boolean; logo?: boolean; cam?: string }) {
  return (
    <div data-cam={cam} className={cn("relative flex h-[34px] w-[232px] items-center gap-2 px-3", on && "rounded-t-[10px] bg-[#35363a]")}>
      {logo ? <Image src="/logo.png" alt="" width={16} height={16} className="h-4 w-4" />
        : <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#e8eaed] text-[10px] font-bold leading-none text-[#202124]">c</span>}
      <span className={cn("min-w-0 flex-1 truncate text-[12px]", on ? "text-[#e8eaed]" : "text-[#9aa0a6]")}>{title}</span>
      <X className={cn("h-3.5 w-3.5", on ? "text-[#9aa0a6]" : "text-[#6f7378]")} />
    </div>
  );
}

function Window({ tab, path, children }: { tab: string; path: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex h-full w-full flex-col bg-[#1f2023]", INTER)}>
      <div className="flex h-10 shrink-0 items-end gap-1 pl-2">
        <Tab title="Jobs | Preciprocal" logo />
        <Tab title="Job Tracker | Preciprocal" logo cam="trackertab" />
        <Tab title={tab} on />
        <span className="mb-2 flex h-6 w-6 items-center justify-center rounded-full text-[#9aa0a6]"><Plus className="h-4 w-4" /></span>
        <div className="ml-auto flex h-full items-start">
          {[Minus, Square, X].map((I, i) => <span key={i} className="flex h-8 w-11 items-center justify-center text-[#9aa0a6]"><I className={i === 1 ? "h-3 w-3" : "h-3.5 w-3.5"} /></span>)}
        </div>
      </div>
      <div className="flex h-11 shrink-0 items-center gap-1.5 bg-[#35363a] px-2.5">
        {[ArrowLeft, ArrowRight, RotateCw].map((I, i) => <span key={i} className="flex h-8 w-8 items-center justify-center rounded-full text-[#c4c7c5]"><I className="h-[17px] w-[17px]" /></span>)}
        <div className="mx-1 flex h-8 min-w-0 flex-1 items-center rounded-full bg-[#202124] px-4 text-[13.5px]">
          <span className="text-[#e8eaed]">careers.example</span><span className="truncate text-[#9aa0a6]">{path}</span>
          <Star className="ml-auto h-4 w-4 shrink-0 text-[#9aa0a6]" />
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full"><Image src="/logo.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" /></span>
        <span className="flex h-8 w-8 items-center justify-center text-[#c4c7c5]"><Puzzle className="h-[17px] w-[17px]" /></span>
        <span className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#6e79d6] text-[11px] font-semibold text-white">A</span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#121316]">{children}</div>
    </div>
  );
}

// ── The employer's form (generic) ──────────────────────────────────────────

export type FormValue = { label: string; value: string; kind?: "text" | "file" | "choice"; wide?: boolean; optional?: boolean };

function Field({ f, filled, typing, live }: { f: FormValue; filled: boolean; typing: boolean; live: boolean }) {
  const box = cn("mt-1 flex h-9 items-center rounded-md border bg-[#16181c] px-3 text-[13.5px] text-[#e8eaed] transition-colors duration-300", typing ? "border-[#8ab4f8] shadow-[0_0_0_1px_#8ab4f8]" : "border-[#3c4043]");
  const v = filled && <motion.span initial={live ? { opacity: 0, x: -4 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="flex items-center gap-1.5 truncate">
    {f.kind === "file" && <Paperclip className="h-3.5 w-3.5 text-[#9aa0a6]" />}{f.value}</motion.span>;
  return (
    <label className={cn("block", f.wide && "col-span-2")}>
      <span className="text-[12.5px] text-[#b0b3b8]">{f.label}{!f.optional && <span className="text-[#f28b82]"> *</span>}</span>
      {f.kind === "file"
        ? <span className={box}>{filled ? v : <span className="text-[#9aa0a6]">Attach a file</span>}</span>
        : <span className={box}>{v}</span>}
    </label>
  );
}

function Choice({ q, answer, on, live, cam }: { q: string; answer: string | null; on: boolean; live: boolean; cam?: string }) {
  return (
    <fieldset data-cam={cam} className={cn("rounded-md px-3 py-2 transition-colors duration-300", on ? "bg-[#8ab4f8]/[0.08]" : "")}>
      <legend className="float-left w-full text-[13.5px] text-[#e8eaed]">{q}<span className="text-[#f28b82]"> *</span></legend>
      <div className="clear-both flex gap-6 pt-1.5">
        {["Yes", "No"].map(o => (
          <span key={o} className="flex items-center gap-2 text-[13.5px] text-[#e8eaed]">
            <span className={cn("flex h-[17px] w-[17px] items-center justify-center rounded-full border-2", answer === o ? "border-[#8ab4f8]" : "border-[#9aa0a6]")}>
              {answer === o && <motion.span initial={live ? { scale: 0 } : false} animate={{ scale: 1 }} className="h-2 w-2 rounded-full bg-[#8ab4f8]" />}
            </span>{o}
          </span>
        ))}
      </div>
    </fieldset>
  );
}

// ── The extension's sidebar (#prc-sidebar) ─────────────────────────────────

export type SideField = { label: string; filled: boolean; optional?: boolean };
type FileRow = { label: string; state: "uploading" | "done" };

function Sidebar({ company, title, fields, pct, phase, filledCount, files }: {
  company: string; title: string; fields: SideField[]; pct: number;
  phase: "filling" | "uploading" | "done"; filledCount: number; files: FileRow[];
}) {
  const req = fields.filter(f => !f.optional);
  const reqFilled = req.filter(f => f.filled).length;
  return (
    <div data-cam="sidebar" className="absolute right-0 top-3 z-20 flex w-[310px] flex-col overflow-hidden rounded-l-2xl border border-r-0 border-[#e2e8f0] bg-white shadow-[-6px_0_32px_rgba(0,0,0,0.10),-1px_0_6px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between border-b border-[#e2e8f0] px-4 py-[11px]">
        <div className="flex items-center gap-[9px]">
          <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-md" />
          <span className="text-[17px] font-bold leading-none tracking-[-0.5px] text-[#4f46e5]">Preciprocal</span>
        </div>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] text-[#64748b]">
          <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
        </span>
      </div>
      <div className="border-b border-[#e8edf2] bg-[#f8fafc] px-4 py-3">
        <div className="mb-2 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#1c1917] text-[14px] font-extrabold tracking-[-0.5px] text-white">{company.charAt(0)}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold leading-[1.3] tracking-[-0.2px] text-[#0f172a]">{company}</p>
            <p className="text-[10.5px] font-medium leading-[1.2] text-[#94a3b8]">Application</p>
          </div>
        </div>
        <p className="mb-2 text-[13.5px] font-semibold leading-[1.4] tracking-[-0.2px] text-[#1e293b]">{title}</p>
        <div className="flex flex-wrap gap-1"><span className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2 py-[3px] text-[10px] font-semibold text-[#475569]">Full-time</span></div>
        <div data-cam="sideeverify" className="mt-2">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[rgba(4,120,87,0.30)] bg-[rgba(16,185,129,0.10)] px-2 py-[2px] text-[11.5px] font-semibold leading-[1.5] text-[#047857]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" />E-Verified
          </span>
        </div>
      </div>
      <div data-cam="sidebody" className="flex max-h-[430px] flex-col gap-3 overflow-hidden px-4 pb-4 pt-3">
        <div className="flex flex-col gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[10px] font-bold uppercase leading-none tracking-[0.7px] text-[#64748b]">Completion</span>
            <span className="text-[24px] font-extrabold leading-none tracking-[-1px] tabular-nums text-[#0f172a]">{pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]">
            <div className={cn("h-full rounded-full transition-[width] duration-[600ms]", pct >= 80 ? "bg-[linear-gradient(90deg,#16a34a,#22c55e)]" : "bg-[linear-gradient(90deg,#4f46e5,#818cf8)]")} style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[11px] font-medium leading-none text-[#94a3b8]">{reqFilled} of {req.length} required fields ready</p>
        </div>
        <div data-cam="sidefields">
          <p className="mb-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.7px] text-[#64748b]">Field Status</p>
          {fields.map(f => (
            <div key={f.label} className="flex items-center gap-2.5 border-b border-[#f8fafc] py-[4px] last:border-b-0">
              <span className={cn("flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full transition-all duration-200",
                f.filled ? "bg-[#4f46e5]" : f.optional ? "border-[1.5px] border-dashed border-[#cbd5e1] bg-white" : "border-[1.5px] border-[#cbd5e1] bg-white")}>
                {f.filled && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />}
              </span>
              <span className={cn("flex-1 text-[12.5px] transition-colors duration-200", f.filled ? "font-semibold text-[#0f172a]" : "font-medium text-[#94a3b8]")}>{f.label}</span>
              {f.optional && !f.filled && <span className="rounded px-[5px] py-[2px] text-[9px] font-semibold uppercase tracking-[0.3px] text-[#94a3b8] [background:#f1f5f9]">opt</span>}
            </div>
          ))}
        </div>
        {phase === "done" && (
          <motion.div data-cam="sidestatus" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-[7px] rounded-[10px] border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2.5 text-[11.5px] font-semibold text-[#15803d]">
            <Check className="h-[11px] w-[11px]" strokeWidth={3} /><span>Done, review fields before submitting</span>
          </motion.div>
        )}
        {files.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5">
            {files.map(r => (
              <div key={r.label} className="flex items-center gap-2 text-[11.5px] font-medium text-[#64748b]">
                <span className={r.state === "done" ? "text-[#16a34a]" : "text-[#2563eb]"}>{r.state === "done" ? "✓" : "⏳"}</span><span>{r.label}</span>
                <span className={cn("ml-auto text-[10.5px] font-bold", r.state === "done" ? "text-[#16a34a]" : "text-[#2563eb]")}>{r.state === "done" ? "Uploaded" : "Uploading…"}</span>
              </div>
            ))}
          </div>
        )}
        <div className={cn("flex w-full items-center justify-center gap-2 rounded-xl px-[18px] py-[13px] text-[14px] font-semibold leading-none text-white",
          phase === "done" ? "bg-[#16a34a] shadow-[0_2px_10px_rgba(22,163,74,0.28)]" : "bg-[#4f46e5] opacity-65 shadow-[0_2px_14px_rgba(79,70,229,0.28)]")}>
          {phase === "done" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {phase === "done" ? `${filledCount} fields filled` : phase === "uploading" ? "Uploading files…" : "Filling form…"}
        </div>
      </div>
    </div>
  );
}

/** showTrackingToast: white, bottom left, after the extension sees the confirmation page. */
function TrackToast({ role, company, show, live }: { role: string; company: string; show: boolean; live: boolean }) {
  return (
    <motion.div data-cam="toast" initial={false} animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }} transition={{ duration: live ? 0.25 : 0, ease: "easeOut" }}
      className="absolute bottom-6 left-6 z-30 flex w-[320px] items-start gap-3 rounded-xl border border-[rgba(17,24,39,0.08)] bg-white px-4 py-3.5 text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-8px_rgba(0,0,0,0.18)]">
      <span className="mt-px flex h-[22px] w-[22px] flex-shrink-0 items-center justify-center rounded-full bg-[#16a34a]"><Check className="h-3 w-3 text-white" strokeWidth={3} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold leading-[1.35] text-[#111827]">Saved to your job tracker</p>
        <p className="mt-0.5 truncate text-[12.5px] leading-[1.4] text-[#4b5563]">{role} <span className="text-[#9ca3af]">at</span> {company}</p>
        <p className="mt-1 text-[11.5px] text-[#9ca3af]">Marked as applied in Preciprocal</p>
      </div>
    </motion.div>
  );
}

// ── The screen ─────────────────────────────────────────────────────────────

export type PortalState = {
  /** How many values the fill has put in: the text fields, then the two questions. */
  filled: number;
  /** Then the files: the tailored resume and the cover letter. */
  phase: "filling" | "uploading" | "done";
  /** The student has pressed Submit and the confirmation page is up. */
  submitted: boolean; pressSubmit: boolean; toast: boolean;
};

export function EmployerForm({ company, role, location, fields, files, questions, s, live }: {
  company: string; role: string; location: string; fields: FormValue[]; files: FormValue[];
  questions: { q: string; answer: string }[]; s: PortalState; live: boolean;
}) {
  const n = fields.length;
  const attached = s.phase === "done";
  const sideFields: SideField[] = [
    { label: "Full Name", filled: s.filled >= 2 }, { label: "Email", filled: s.filled >= 3 }, { label: "Phone", filled: s.filled >= 4 },
    { label: "Location", filled: s.filled >= 5 }, { label: "LinkedIn", filled: false, optional: true },
    { label: "Resume", filled: attached }, { label: "Cover Letter", filled: attached, optional: true },
    { label: "Work Auth", filled: s.filled >= n + questions.length },
  ];
  const total = n + questions.length + files.length;
  const pct = attached ? 100 : Math.min(95, Math.round((s.filled / total) * 100));
  const rows: FileRow[] = s.phase === "filling" ? [] : [
    { label: "Resume", state: attached ? "done" : "uploading" }, { label: "Cover Letter", state: attached ? "done" : "uploading" },
  ];
  return (
    <Window tab={`${role} | ${company}`} path="/jobs/software-engineer-new-grad/apply">
      {s.submitted ? (
        <motion.div initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="flex h-full flex-col items-center justify-center pb-16 text-center">
          <CompanyLogo name={company} size={56} />
          <p data-cam="thanks" className="mt-5 text-[26px] font-semibold tracking-[-0.01em] text-[#f1f3f4]">Thank you for applying</p>
          <p className="mt-2 text-[14px] text-[#9aa0a6]">Your application for {role} has been submitted.</p>
        </motion.div>
      ) : (
        <div className="h-full overflow-hidden pl-16 pr-[360px] pt-6">
          <div className="flex items-center gap-3">
            <CompanyLogo name={company} size={40} />
            <div>
              <p className="text-[20px] font-semibold leading-tight text-[#f1f3f4]">{role}</p>
              <p className="text-[13px] text-[#9aa0a6]">{company} · {location} · Full-time</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] font-semibold text-[#f1f3f4]">Apply for this job</p>
          <div data-cam="form" className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {fields.map((f, i) => <Field key={f.label} f={f} filled={i < s.filled} typing={live && i === s.filled - 1 && s.phase === "filling"} live={live} />)}
            {files.map(f => <Field key={f.label} f={{ ...f, kind: "file" }} filled={attached} typing={live && s.phase === "uploading"} live={live} />)}
          </div>
          <div data-cam="questions" className="-mx-3 mt-3 space-y-1">
            {questions.map((q, i) => (
              <Choice key={q.q} q={q.q} cam={`q${i}`} answer={s.filled > n + i ? q.answer : null} on={live && s.filled === n + i + 1 && s.phase === "filling"} live={live} />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-end">
            <motion.span data-cam="submit" animate={{ scale: s.pressSubmit ? 0.96 : 1 }} transition={{ duration: 0.12 }}
              className="inline-flex h-10 items-center rounded-full bg-[#8ab4f8] px-6 text-[14px] font-semibold text-[#202124]">Submit application</motion.span>
          </div>
        </div>
      )}
      {!s.submitted && <Sidebar company={company} title={role} fields={sideFields} pct={pct} phase={s.phase} filledCount={n + questions.length} files={rows} />}
      <TrackToast role={role} company={company} show={s.toast} live={live} />
    </Window>
  );
}
