"use client";
// Auto-apply as the app runs it: the Apply page for one job (/apply/[id]?auto=1)
// with the Auto-apply card working through its five steps. Copied from
// Dashboard origin/main, read 2026-12-01:
//   app/(root)/apply/[id]/page.tsx              PageHeader, the four step tabs
//                                               and their sliding highlight
//   components/apply/AutoRun.tsx                the card: rows, labels, detail
//                                               lines, progress, the hand-off
//                                               countdown ("Stay here", "Open now")
//   components/apply/AutoApplyDetailsNotice.tsx the "details are complete" line
//   components/apply/ResumeChanges.tsx          the changes in the student's own
//   components/apply/WordDiff.tsx               file, word by word, red and green
// What Auto-apply does (AutoRun.tsx): tailors the default resume, keeps only
// changes that pass the fact checks (lib/applications/truthful-tailor.ts),
// writes the cover letter from that resume, hands both to the Chrome
// extension, then opens the employer's application, where the extension
// fills the form. It never submits: the student reviews and submits there.
import { motion } from "framer-motion";
import {
  Send, FileText, Pen, FolderCheck, CheckCircle2, Check, Loader2, X, ArrowRight, Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, GLASS, PageHeader } from "../app-ui";
import { Ghost } from "./mock-kit";
import { ResumePaper, type ResumeDoc } from "./resume-paper";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

// ── AutoApplyDetailsNotice, the complete state ─────────────────────────────

/** "Auto-apply fills forms from your Auto-apply details in Settings." Fixed at 42px tall so the films can allow for it. */
export function DetailsNotice({ cam, className }: { cam?: string; className?: string }) {
  return (
    <div data-cam={cam} className={cn("flex h-[42px] items-center gap-x-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5", className)}>
      <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-400" />
      <p className="min-w-[200px] flex-1 truncate text-[12.5px] text-slate-300">Auto-apply fills forms from your Auto-apply details in Settings. They are complete; keep them up to date.</p>
      <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-indigo-300">Review <ArrowRight className="h-3.5 w-3.5" /></span>
    </div>
  );
}

// ── WordDiff.tsx InlineDiff ────────────────────────────────────────────────

type Op = { t: "same" | "del" | "add"; w: string };
function wordDiff(a: string, b: string): Op[] {
  const x = a.split(/\s+/).filter(Boolean), y = b.split(/\s+/).filter(Boolean);
  const L = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: Op[] = [];
  let i = 0, j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { out.push({ t: "same", w: x[i] }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: "del", w: x[i++] });
    else out.push({ t: "add", w: y[j++] });
  }
  while (i < x.length) out.push({ t: "del", w: x[i++] });
  while (j < y.length) out.push({ t: "add", w: y[j++] });
  // Runs of one kind as one mark; removed words before added ones.
  const runs: Op[] = [];
  for (const o of out) { const last = runs[runs.length - 1]; if (last && last.t === o.t) last.w += " " + o.w; else runs.push({ ...o }); }
  return runs;
}
const DEL = "rounded-[3px] px-0.5 bg-rose-500/15 text-rose-300 line-through decoration-rose-400/70";
const ADD = "rounded-[3px] px-0.5 bg-emerald-500/15 text-emerald-200";
function InlineDiff({ before, after }: { before: string; after: string }) {
  return (
    <p className="text-[13px] leading-[1.7] text-[#d0d3d8]">
      {wordDiff(before, after).map((p, i) => <span key={i}>{i > 0 && " "}<span className={p.t === "del" ? DEL : p.t === "add" ? ADD : ""}>{p.w}</span></span>)}
    </p>
  );
}

export type Change = { id: string; section: string; original: string; rewrite: string };
/** The two rendered pages under the list: the file before, and after with the changes made. */
export type Pages = { before: ResumeDoc; after: ResumeDoc; mark?: string; highlight?: string };

/** ResumeChanges: the student's own file with this job's changes, word by word, then before and after. */
function ResumeChanges({ fileName, changes, pages }: { fileName: string; changes: Change[]; pages?: Pages }) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-slate-400">
          <FileText className="h-3.5 w-3.5 flex-shrink-0 text-indigo-300" />
          <span className="truncate"><span className="font-medium text-white">{fileName}</span> with {changes.length} change{changes.length === 1 ? "" : "s"}. Auto-apply and the extension upload this file.</span>
        </p>
        <span className={cn(BTN_SECONDARY, "h-9")}><Download className="h-4 w-4" /> Download</span>
      </div>
      <div className="mb-5">
        <p className="mb-2 text-[12px] text-[#7a7f88]">What changed, word by word: <span className="text-rose-300">removed</span> and <span className="text-emerald-300">added</span>.</p>
        <ol data-cam="diff" className="divide-y divide-white/[0.06] rounded-xl ring-1 ring-inset ring-white/[0.07]">
          {changes.map((c, i) => (
            <li key={c.id} data-cam={i === 0 ? "diff0" : undefined} className="flex gap-3 px-4 py-3">
              <span className="w-4 flex-shrink-0 pt-[3px] text-[11.5px] tabular-nums text-[#5c6068]">{i + 1}</span>
              <div className="min-w-0">
                <p className="mb-0.5 text-[11px] uppercase tracking-[0.08em] text-[#5c6068]">{c.section}</p>
                <InlineDiff before={c.original} after={c.rewrite} />
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {([["Your resume: what changes, in red", "bg-rose-400/80", pages?.before], ["Updated resume: the new wording, in green", "bg-emerald-400/80", pages?.after]] as const).map(([l, c, doc], i) => (
          <figure key={l} className="min-w-0">
            <figcaption className="mb-2 flex items-center gap-2 text-[12px] text-slate-400"><span className={cn("h-2.5 w-2.5 rounded-sm", c)} />{l}</figcaption>
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-2">
              {doc ? <div className="overflow-hidden rounded-md shadow-sm [container-type:inline-size]"><ResumePaper doc={doc} letter mark={i === 0 ? pages?.mark : undefined} highlight={i === 1 ? pages?.highlight : undefined} /></div>
                : <div className="aspect-[8.5/11] rounded-md bg-white shadow-sm" />}
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}

// ── The page ───────────────────────────────────────────────────────────────

export type StepId = "resume" | "letter" | "save" | "tracker";
const STEPS: { id: StepId; label: string; icon: typeof Send }[] = [
  { id: "resume", label: "Resume", icon: FileText },
  { id: "letter", label: "Cover letter", icon: Pen },
  { id: "save", label: "Apply", icon: Send },
  { id: "tracker", label: "Job tracker", icon: FolderCheck },
];

export type RowStatus = "pending" | "running" | "done";
export type Row = { label: string; status: RowStatus; detail?: string };

/** AutoRun's five rows, from the order and wording in AutoRun.tsx. */
export const autoRunRows = (company: string): string[] => [
  "Tailor your resume",
  "Apply the changes that passed the fact checks",
  "Write your cover letter",
  "Hand them to the Chrome extension",
  `Open ${company}'s application`,
];

export type ApplyRunProps = {
  role: string; company: string; step: StepId; done: Partial<Record<StepId, boolean>>;
  rows: Row[];
  /** The hand-off: seconds left, the share of the countdown left (1 to 0), and the Open now press. */
  launch: { left: number; share: number; press: boolean } | null;
  fileName: string; changes: Change[] | null; pages?: Pages; live: boolean;
  /** The page scrolls by this many px mid-scene: adds `rows0` and `run0`, the rows and card where they were before. */
  ghost?: number;
};

export function ApplyRun({ role, company, step, done, rows, launch, fileName, changes, pages, live, ghost }: ApplyRunProps) {
  const active = STEPS.findIndex(s => s.id === step);
  const doneCount = rows.filter(r => r.status === "done").length;
  return (
    <div className="space-y-4 pt-4">
      <PageHeader icon={Send} title={`${role} at ${company}`} sub="Your resume and letter for this job, then track it through each round." crumbs={["Jobs", company]} />

      <div data-cam="tabs" className={cn(GLASS, "relative flex items-center gap-1 p-1.5")}>
        <span aria-hidden="true" className="absolute bottom-1.5 top-1.5 rounded-[10px] bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-[left] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ left: `calc(6px + ${active} * ((100% - 24px) / 4 + 4px))`, width: "calc((100% - 24px) / 4)" }} />
        {STEPS.map((s, i) => {
          const I = s.icon, on = i === active;
          return (
            <span key={s.id} className={cn("relative z-[1] flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[13px] font-medium transition-colors", on ? "text-white" : "text-slate-400")}>
              {done[s.id] && !on ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <I className="h-4 w-4" />}
              <span>{i + 1}. {s.label}</span>
            </span>
          );
        })}
      </div>

      {/* AutoRun */}
      <section data-cam="run" className={cn(GLASS, "relative border-[rgba(110,121,214,0.40)] p-5")}>
        {ghost !== undefined && <Ghost cam="run0" dy={ghost} />}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">Auto-apply</h2>
            <p className="mt-0.5 text-[12.5px] text-slate-400">Running each step for you. You review and submit on the employer’s site.</p>
          </div>
          {!launch && <span className={cn(BTN_SECONDARY, "h-9 flex-shrink-0")}><X className="h-4 w-4" /> Stop</span>}
        </div>
        <DetailsNotice className="mb-4" />
        <div className="mb-4 flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-emerald-400/80 transition-[width] duration-700 ease-out" style={{ width: `${(doneCount / rows.length) * 100}%` }} />
          </div>
          <span className="text-[11.5px] tabular-nums text-[#7a7f88]">{doneCount} of {rows.length}</span>
        </div>
        <ol data-cam="rows" className="relative">
          {ghost !== undefined && <Ghost cam="rows0" dy={ghost} />}
          {rows.map((r, idx) => {
            const on = r.status === "running";
            const last = idx === rows.length - 1;
            return (
              <li key={r.label} data-cam={`row${idx}`} className="relative flex gap-3.5 pb-4 last:pb-0">
                {!last && (
                  <span className="absolute bottom-1 left-[11px] top-7 w-px overflow-hidden bg-white/[0.08]" aria-hidden="true">
                    <span className={cn("block h-full w-full origin-top bg-emerald-400/70 transition-transform duration-500 ease-out", r.status === "done" ? "scale-y-100" : "scale-y-0")} />
                  </span>
                )}
                <span className={cn("relative z-[1] mt-0.5 flex h-[23px] w-[23px] flex-shrink-0 items-center justify-center rounded-full transition-all duration-300",
                  r.status === "done" ? "bg-emerald-400/15 text-emerald-300"
                    : on ? "bg-sky-400/15 text-sky-300 ring-4 ring-sky-400/10"
                      : "bg-white/[0.04] text-[#5c6068] ring-1 ring-inset ring-white/[0.08]")}>
                  {r.status === "done" ? <Check className="h-3 w-3" strokeWidth={3} />
                    : on ? <Loader2 className="h-3 w-3 animate-spin" />
                      : <span className="text-[10.5px] font-medium tabular-nums">{idx + 1}</span>}
                </span>
                <div className={cn("-my-1.5 min-w-0 flex-1 rounded-lg px-3 py-1.5 transition-colors duration-300", on && "bg-white/[0.03]")}>
                  <p className={cn("text-[13.5px] transition-colors duration-300", r.status === "pending" ? "text-[#7a7f88]" : "text-white", on && "font-medium")}>{r.label}</p>
                  {r.detail && <motion.p key={r.detail} initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="mt-0.5 text-[12px] text-[#8a8f98]">{r.detail}</motion.p>}
                </div>
              </li>
            );
          })}
        </ol>
        {launch && (
          <motion.div data-cam="launch" initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}
            className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15"><CheckCircle2 className="h-4 w-4 text-emerald-300" /></span>
              <div className="min-w-[220px] flex-1">
                <p className="text-[13.5px] font-semibold text-white">Everything is ready. Opening {company}&apos;s application in <span className="tabular-nums">{launch.left}</span>s</p>
                <p className="mt-0.5 text-[12.5px] text-slate-300">{fileName} with your changes and your cover letter are with the extension. Look over the changes below while you wait.</p>
              </div>
              <div className="flex gap-2">
                <span className={cn(BTN_SECONDARY, "h-9")}>Stay here</span>
                <motion.span data-cam="opennow" animate={{ scale: launch.press ? 0.95 : 1 }} transition={{ duration: 0.12 }} className={cn(BTN_PRIMARY, "h-9")}>Open now <ArrowRight className="h-4 w-4" /></motion.span>
              </div>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-emerald-400/80" style={{ width: `${launch.share * 100}%` }} />
            </div>
          </motion.div>
        )}
        {changes && (
          <motion.div initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="mt-5 border-t border-white/[0.06] pt-4">
            <ResumeChanges fileName={fileName} changes={changes} pages={pages} />
          </motion.div>
        )}
      </section>
    </div>
  );
}
