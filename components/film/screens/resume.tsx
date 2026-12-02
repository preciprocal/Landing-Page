"use client";
// The resume page, Writer tab, as the app renders it:
// app/(root)/resume/[id]/page.tsx and components/resume/IntelligentAIPanel.tsx
// (Dashboard origin/main). The live resume is on the left, the AI panel on
// the right under the page header and tab bar.
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Home, ChevronRight, Briefcase, Building2, FileText, Play, ScanSearch, Users, Eye, Activity, PenTool, Target, RefreshCw,
  BarChart3, Zap, Hash, ChevronUp, TrendingUp, ArrowRight, XCircle, CheckCircle2, Check, Copy, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, DISPLAY } from "../app-ui";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

export type ResumeDoc = {
  name: string; contact: string;
  sections: { title: string; lines: { head?: string; meta?: string; bullets?: string[]; text?: string }[] }[];
};

/** The white "page" of InlineResumeEditor, scaled to fit the left column. */
function Page({ doc, highlight }: { doc: ResumeDoc; highlight?: string }) {
  return (
    <div className="flex h-full flex-col bg-white/[0.024]">
      <div className="flex-1 overflow-hidden p-4">
        <div className="mx-auto w-full origin-top rounded-md border border-white/10 bg-white px-6 py-6 text-left text-[9px] leading-[1.4] text-black shadow-2xl" style={{ fontFamily: "Calibri, Carlito, 'Segoe UI', sans-serif" }}>
          <p className="text-center text-[15px] font-bold">{doc.name}</p>
          <p className="mt-0.5 text-center text-[8.5px] text-neutral-600">{doc.contact}</p>
          {doc.sections.map(s => (
            <div key={s.title} className="mt-2.5">
              <p className="border-b border-neutral-400 pb-0.5 text-[9.5px] font-bold uppercase tracking-wide">{s.title}</p>
              {s.lines.map((l, i) => (
                <div key={i} className="mt-1">
                  {l.head && <p className="flex justify-between font-bold"><span>{l.head}</span><span className="font-normal text-neutral-600">{l.meta}</span></p>}
                  {l.text && <p>{l.text}</p>}
                  {l.bullets && (
                    <ul className="ml-3 list-disc">
                      {l.bullets.map(b => (
                        <li key={b} className={cn("transition-colors duration-500", highlight && b === highlight && "bg-emerald-100")}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex h-8 items-center px-4 text-[11px] text-[#5c6068]">Saves automatically 3 seconds after you stop typing</div>
    </div>
  );
}

const TABS = [
  { n: "Analysis", i: ScanSearch }, { n: "Benchmark", i: Users }, { n: "Recruiter", i: Eye }, { n: "Intel", i: Activity }, { n: "Writer", i: PenTool },
];
const SUB = [
  { n: "Overview", i: BarChart3 }, { n: "Quick Wins", i: Zap, c: 3 }, { n: "Sections", i: FileText, c: 5 }, { n: "Keywords", i: Hash }, { n: "Tailor", i: Target },
];

const scoreTone = (n: number) => (n >= 80 ? ["bg-emerald-400", "text-emerald-300"] : n >= 60 ? ["bg-amber-400", "text-amber-300"] : ["bg-rose-400", "text-rose-300"]);

export type TailorResult = {
  before: number; after: number; matched: string[]; missing: string[];
  section: string; keywords: number; current: string; improved: string; added: string[]; applied: number; pending: number;
};

/**
 * phase: "form" (filled, not sent), "loading", "results". `applied` shows the
 * first change applied (and highlights it on the page).
 */
export function ResumeWriter({ doc, file, job, company, score, phase, result, applied, live }: {
  doc: ResumeDoc; file: string; job: string; company: string; score: number;
  phase: "form" | "loading" | "results"; result: TailorResult; applied: boolean; live: boolean;
}) {
  const [dot, txt] = scoreTone(score);
  return (
    <div className="flex h-full">
      <div className="h-full w-[42%] flex-shrink-0 p-4 pr-2">
        <div className="h-full overflow-hidden rounded-[14px] border border-white/[0.08]"><Page doc={doc} highlight={applied ? result.improved : undefined} /></div>
      </div>
      <div className="flex flex-1 flex-col overflow-hidden border-l border-white/[0.06]">
        <div className="flex-shrink-0 px-6 pt-5">
          <ol className="-ml-1.5 mb-2 flex items-center gap-0.5 text-[12.5px] leading-none">
            <li className="inline-flex h-7 items-center gap-1.5 px-1.5 text-[#7a7f88]"><Home className="h-3.5 w-3.5" />Home</li>
            <ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" /><li className="inline-flex h-7 items-center px-1.5 text-[#7a7f88]">Resume</li>
            <ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" /><li className="inline-flex h-7 items-center px-1.5 text-[#d0d3d8]">{file}</li>
          </ol>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className={cn("truncate text-[22px] font-semibold tracking-[-0.02em] text-white", DISPLAY)}>{file}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 text-[12px] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.07]"><Briefcase className="h-3 w-3 text-slate-400" />{job}</span>
                <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 text-[12px] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.07]"><Building2 className="h-3 w-3 text-slate-400" />{company}</span>
                <span data-cam="scorechip" className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 text-[12px] ring-1 ring-inset ring-white/[0.07]">
                  <span className={cn("h-1.5 w-1.5 rounded-full", dot)} /><span className="text-[#8a8f98]">Score</span><span className={cn("font-semibold tabular-nums", txt)}>{score}</span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
              <span className={BTN_PRIMARY}><FileText />New analysis</span>
            </div>
          </div>
          <div className="mt-4 flex items-center border-b border-white/[0.07]">
            {TABS.map(({ n, i: I }) => (
              <span key={n} className={cn("relative flex h-11 min-w-fit flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[13.5px] font-medium", n === "Writer" ? "text-white" : "text-[#8a8f98]")}>
                <I className={cn("h-4 w-4", n === "Writer" && "text-[#6e79d6]")} />{n}
                {n === "Writer" && <span className="absolute -bottom-px left-0 right-0 h-[2px] rounded-full bg-white" />}
              </span>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-hidden px-6 py-6">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-[#0f1011] ring-1 ring-inset ring-white/[0.07]">
            <div className="flex-shrink-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgba(94,106,210,0.14),transparent_60%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.005))] px-5 pb-0 pt-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]"><PenTool className="h-[18px] w-[18px] text-[#6e79d6]" /></span>
                  <div>
                    <h2 className={cn("text-[15px] font-semibold text-white", DISPLAY)}>Resume writer</h2>
                    <p className="truncate text-[12.5px] text-[#8a8f98]">Score <span className="font-medium tabular-nums text-white">{score}</span> of 100 · edit on the left, changes save as you type</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[rgba(94,106,210,0.12)] px-3 text-[12.5px] font-medium text-white ring-1 ring-inset ring-[rgba(110,121,214,0.40)]"><Target className="h-3.5 w-3.5" />{company}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.04] text-[#8a8f98] ring-1 ring-inset ring-white/[0.08]"><RefreshCw className="h-3.5 w-3.5" /></span>
                </div>
              </div>
              <div className="-mx-5 flex items-center border-b border-white/[0.07] px-2">
                {SUB.map(({ n, i: I, c }) => (
                  <span key={n} className={cn("relative flex h-11 items-center gap-1.5 px-3 text-[12.5px] font-medium", n === "Tailor" ? "text-white" : "text-[#8a8f98]")}>
                    <I className="h-3.5 w-3.5" />{n}
                    {c && <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white/[0.06] px-1 text-[10.5px]">{c}</span>}
                    {n === "Tailor" && <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-white" />}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex-1 space-y-4 overflow-hidden p-4">
              <TailorForm job={job} company={company} phase={phase} />
              <AnimatePresence>
                {phase === "results" && (
                  <motion.div className="space-y-3" initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                    <Results r={result} applied={applied} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const LABEL = "mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400";
const INPUT = "w-full rounded-lg border border-white/[0.08] bg-white/[0.042] px-3 py-2 text-xs text-white";

function TailorForm({ job, company, phase }: { job: string; company: string; phase: "form" | "loading" | "results" }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.035]">
      <div data-cam="tailorhdr" className="flex w-full items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5"><Target className="h-4 w-4 text-[#d0d3d8]" /><span className="text-xs font-semibold text-white">{phase === "results" ? `Tailored for ${job} at ${company}` : "Target Job Details"}</span></div>
        <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
      </div>
      {phase !== "results" && (
        <div className="space-y-3 border-t border-white/[0.05] px-4 pb-4 pt-3">
          <div className="grid grid-cols-2 gap-2">
            <div><span className={LABEL}>Job Title *</span><span className={cn(INPUT, "block")}>{job}</span></div>
            <div><span className={LABEL}>Company</span><span className={cn(INPUT, "block")}>{company}</span></div>
          </div>
          <div><span className={LABEL}>Job Description *</span><span className={cn(INPUT, "block h-[54px] overflow-hidden rounded-xl leading-relaxed text-slate-300")}>Build and maintain large-scale distributed systems. Java or Go, data structures and algorithms, REST APIs, SQL, CI/CD and testing...</span></div>
          <span data-cam="tailor" className={cn("flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold shadow-lg", phase === "loading" ? "bg-white/[0.06] text-slate-400" : "bg-[#6e79d6] text-white")}>
            {phase === "loading" ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Tailoring…</> : <><Target className="h-3.5 w-3.5" /> Tailor Resume</>}
          </span>
        </div>
      )}
    </div>
  );
}

function Chip({ tone, children }: { tone: "good" | "warn"; children: ReactNode }) {
  return <span className={cn("rounded border px-1.5 py-0.5 text-[11px]", tone === "good" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : "border-amber-500/20 bg-amber-500/10 text-amber-300")}>{children}</span>;
}

function Results({ r, applied }: { r: TailorResult; applied: boolean }) {
  return (
    <>
      <div data-cam="match" className="rounded-xl border border-white/[0.06] bg-white/[0.035] p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Job keyword match</p>
          <span className="flex items-center gap-1 text-xs font-bold text-emerald-400"><TrendingUp className="h-3 w-3" />+{r.after - r.before} pts</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-center"><p className={cn("text-xl font-bold tabular-nums", r.before >= 70 ? "text-amber-400" : "text-red-400")}>{r.before}</p><p className="text-[11px] text-slate-400">Before</p></div>
          <div className="flex flex-1 items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-red-500/60" style={{ width: `${r.before}%` }} /></div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            <div className="h-1.5 flex-1 rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${r.after}%` }} /></div>
          </div>
          <div className="text-center"><p className="text-xl font-bold tabular-nums text-emerald-400">{r.after}</p><p className="text-[11px] text-slate-400">After</p></div>
        </div>
      </div>
      <div className="space-y-2.5 rounded-xl border border-white/[0.06] bg-white/[0.035] p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Keyword Coverage</p>
        <div className="flex flex-wrap gap-1">{r.matched.map(k => <Chip key={k} tone="good">{k}</Chip>)}</div>
        <div><p className="mb-1 text-[11px] font-medium text-amber-400">Not shown on your resume:</p><div className="flex flex-wrap gap-1">{r.missing.map(k => <Chip key={k} tone="warn">{k}</Chip>)}</div></div>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Suggested Changes</p>
          <p className="text-[11px] text-slate-500">{applied ? r.pending - 1 : r.pending} pending · {applied ? r.applied + 1 : r.applied} applied</p>
        </div>
        <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.035]">
          <div className="flex items-center gap-2 border-b border-white/[0.04] px-4 py-2.5"><FileText className="h-3.5 w-3.5 text-[#d0d3d8]" /><span className="text-xs font-semibold text-white">{r.section}</span><span className="ml-auto text-[11px] text-[#d0d3d8]">+{r.keywords} keywords</span></div>
          <div data-cam="change" className="space-y-2 p-3">
            {applied ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <div className="min-w-0"><p className="text-xs font-semibold text-emerald-300">Applied</p><p className="mt-0.5 truncate text-[11px] text-slate-400">{r.improved}</p></div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.1] bg-white/[0.06]">
                <div className="space-y-3 px-4 pb-4 pt-3">
                  <div>
                    <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-red-400"><XCircle className="h-3 w-3" /> Current</p>
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-2.5"><p className="text-xs leading-relaxed text-slate-300 line-through decoration-red-400/50">{r.current}</p></div>
                  </div>
                  <div>
                    <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Improved</p>
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5"><p className="text-xs font-medium leading-relaxed text-white">{r.improved}</p></div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.042] px-3 py-2">
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    {r.added.map(k => <span key={k} className="rounded border border-white/[0.1] bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-white">{k}</span>)}
                  </div>
                  <div className="flex gap-2">
                    <span data-cam="applybtn" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white"><Check className="h-3.5 w-3.5" /> Apply</span>
                    <span className="flex items-center gap-1 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-400"><XCircle className="h-3.5 w-3.5" /> Ignore</span>
                    <span className="flex items-center rounded-xl bg-white/[0.06] px-3 py-2 text-slate-300"><Copy className="h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
