"use client";
// The resume page beyond the Writer's Tailor view, for the resume tailoring
// film: the Analysis tab (components/resume/AnalysisPanel.tsx), the Recruiter
// tab (components/resume/RecruiterEyeSimulation.tsx) and the Writer tab with
// the real editor column and the Tailor tab's collapsed change cards
// (app/(root)/resume/[id]/page.tsx InlineResumeEditor,
// components/resume/IntelligentAIPanel.tsx TailorTab and TailorChangeCard).
// Dashboard origin/main, read 2026-12-01. CSS variables are written as hex.
//
// The film measures camera targets on each screen's finished copy with
// offsetTop, so "scrolling" here is a negative top margin (it moves offsets)
// and nothing a camera targets sits inside a CSS transform.
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Home, ChevronRight, ChevronDown, ChevronUp, Briefcase, Building2, FileText, Play, ScanSearch, Users, Eye, Activity, PenTool,
  Shield, LayoutTemplate, Sparkles, PenLine, CheckCircle2, AlertCircle, AlertTriangle, Wrench, Clock, Brain, TrendingUp, ArrowRight,
  Download, Check, Save, Loader2, Target, BarChart3, Zap, Hash, XCircle, Copy, Bold, Italic, Underline, Strikethrough,
  AlignLeft, AlignCenter, AlignRight, List, ListOrdered, IndentIncrease, IndentDecrease, Baseline, Highlighter, Link2, Unlink, Undo2, Redo2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, DISPLAY } from "../app-ui";
import { APPEAR, EASE } from "../parts";
import type { ResumeDoc } from "./resume";

// ── The resume itself ───────────────────────────────────────────────────────

/**
 * One page of the resume as the app shows it: the PDF render beside the
 * Analysis and Recruiter tabs, the editable page in the Writer. Drawn at a
 * readable size rather than scaled with a transform, so lines can be camera
 * targets. `mark` paints the editor's hover highlight (#fde68a, amber outline).
 */
function ResumePage({ doc, mark, cam, className }: { doc: ResumeDoc; mark?: string; cam?: (bullet: string) => string | undefined; className?: string }) {
  return (
    <div className={cn("bg-white text-left text-[9px] leading-[1.4] text-black", className)} style={{ fontFamily: "Calibri, Carlito, 'Segoe UI', sans-serif" }}>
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
                    <li key={b} data-cam={cam?.(b)} className={cn("rounded-[3px] transition-colors duration-300", mark === b && "bg-[#fde68a] outline outline-2 outline-[#f59e0b]")}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** components/resume/ResumePreview.tsx: the PDF canvas at full width, with View PDF and Download over it. */
function PdfPreview({ doc }: { doc: ResumeDoc }) {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden">
      <div className="relative min-h-0 flex-1 overflow-hidden bg-white/[0.024]">
        <ResumePage doc={doc} className="min-h-[540px] px-7 py-7" />
        <div className="absolute bottom-3 left-3 right-3 z-20 flex gap-2">
          <span className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-[11px] font-medium text-white backdrop-blur-sm"><Eye className="h-3 w-3" /> View PDF</span>
          <span className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-[11px] font-medium text-white backdrop-blur-sm"><Download className="h-3 w-3" /> Download</span>
        </div>
      </div>
    </div>
  );
}

// ── Editor column (InlineResumeEditor) ──────────────────────────────────────

const TOOL_GROUPS: LucideIcon[][] = [
  [Bold, Italic, Underline, Strikethrough], [AlignLeft, AlignCenter, AlignRight], [List, ListOrdered, IndentIncrease, IndentDecrease],
  [Baseline, Highlighter], [Link2, Unlink], [Undo2, Redo2],
];

export type SaveState = "idle" | "changed" | "saving" | "saved";

function Editor({ doc, mark, cam, save }: { doc: ResumeDoc; mark?: string; cam?: (bullet: string) => string | undefined; save: SaveState }) {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b border-white/[0.06]">
        <div className="flex h-12 items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <PenTool className="h-4 w-4 flex-shrink-0 text-[#6e79d6]" />
            <span className="truncate text-[13px] font-semibold text-white">Editor</span>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            {save === "changed" || save === "saving" ? (
              <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#f7f8f8] ring-1 ring-inset ring-white/[0.08]">
                {save === "saving" ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving</> : <><Save className="h-3.5 w-3.5" /> Save now</>}
              </span>
            ) : (
              <span className={cn("inline-flex h-8 items-center gap-1.5 px-2 text-[12.5px]", save === "saved" ? "text-emerald-300" : "text-[#7a7f88]")}>
                <Check className="h-3.5 w-3.5" /> {save === "saved" ? "Saved" : "All changes saved"}
              </span>
            )}
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#f7f8f8] px-3 text-[12.5px] font-semibold text-[#08090a] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_24px_-12px_rgba(129,140,248,0.35)]">
              <Download className="h-3.5 w-3.5" />Download<ChevronDown className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.04] px-3 py-2">
          <span className="flex h-8 min-w-[130px] flex-1 items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-[12.5px] text-[#f7f8f8]">Calibri<ChevronDown className="h-4 w-4 text-slate-400" /></span>
          <span className="flex h-8 w-[92px] flex-shrink-0 items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-[12.5px] text-[#f7f8f8]">11pt<ChevronDown className="h-4 w-4 text-slate-400" /></span>
          {TOOL_GROUPS.map((g, i) => (
            <span key={i} className="flex flex-shrink-0 items-center gap-0.5 rounded-lg bg-white/[0.03] p-0.5 ring-1 ring-inset ring-white/[0.06]">
              {g.map((I, j) => <span key={j} className="flex h-7 w-7 items-center justify-center rounded-md text-[#d0d3d8]"><I className="h-4 w-4" /></span>)}
            </span>
          ))}
        </div>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-white/[0.024]">
        <div className="flex justify-center px-4 py-6">
          <ResumePage doc={doc} mark={mark} cam={cam} className="w-full rounded border border-white/10 px-7 py-7 shadow-2xl" />
        </div>
      </div>
      <div className="flex h-8 flex-shrink-0 items-center justify-center border-t border-white/[0.05]"><p className="text-[11px] text-[#5c6068]">Saves automatically 3 seconds after you stop typing</p></div>
    </div>
  );
}

// ── The page around every tab ───────────────────────────────────────────────

type Tab = "Analysis" | "Benchmark" | "Recruiter" | "Intel" | "Writer";
const TABS: { n: Tab; i: LucideIcon }[] = [
  { n: "Analysis", i: ScanSearch }, { n: "Benchmark", i: Users }, { n: "Recruiter", i: Eye }, { n: "Intel", i: Activity }, { n: "Writer", i: PenTool },
];

/** AnalysisPanel's three score tones (≥80, ≥60, below). */
const tone = (s: number) => (s >= 80 ? { text: "text-emerald-300", bar: "bg-emerald-400", ring: ["#34d399", "#10b981"] } : s >= 60 ? { text: "text-amber-300", bar: "bg-amber-400", ring: ["#fbbf24", "#f59e0b"] } : { text: "text-rose-300", bar: "bg-rose-400", ring: ["#fb7185", "#f43f5e"] });
/** AnalysisPanel scoreWord: a rubric band, not a percentile. */
export const scoreWord = (s: number) => (s >= 90 ? "Excellent" : s >= 80 ? "Very good" : s >= 70 ? "Good" : s >= 60 ? "Fair" : "Needs work");

function ScoreChip({ score }: { score: number }) {
  const t = tone(score);
  return (
    <span data-cam="scorechip" className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 text-[12px] ring-1 ring-inset ring-white/[0.07]">
      <span className={cn("h-1.5 w-1.5 rounded-full", t.bar)} /><span className="text-[#8a8f98]">Score</span><span className={cn("font-semibold tabular-nums", t.text)}>{score}</span>
    </span>
  );
}

export type ResumeMeta = { doc: ResumeDoc; file: string; job: string; company: string; score: number };

/**
 * The desktop layout of app/(root)/resume/[id]/page.tsx: the resume (or the
 * editor, on Writer) in a 42% column, the header, tab bar and tab on the right.
 * `left` replaces the PDF preview; `body` is the tab's scrolling area.
 */
export function ResumeTabs({ meta, tab, left, children }: { meta: ResumeMeta; tab: Tab; left?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full">
      <div className="h-full w-[42%] flex-shrink-0 p-4 pr-2">
        <div className="h-full overflow-hidden rounded-[14px] border border-white/[0.08]">{left ?? <PdfPreview doc={meta.doc} />}</div>
      </div>
      <div className="flex flex-1 flex-col overflow-hidden border-l border-white/[0.06]">
        <div className="flex-shrink-0 px-6 pt-5">
          <ol className="-ml-1.5 mb-2 flex items-center gap-0.5 text-[12.5px] leading-none">
            <li className="inline-flex h-7 items-center gap-1.5 px-1.5 text-[#7a7f88]"><Home className="h-3.5 w-3.5" />Home</li>
            <ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" /><li className="inline-flex h-7 items-center px-1.5 text-[#7a7f88]">Resume</li>
            <ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" /><li className="inline-flex h-7 items-center px-1.5 text-[#d0d3d8]">{meta.file}</li>
          </ol>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className={cn("truncate text-[22px] font-semibold tracking-[-0.02em] text-white", DISPLAY)}>{meta.file}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 text-[12px] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.07]"><Briefcase className="h-3 w-3 text-slate-400" />{meta.job}</span>
                <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 text-[12px] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.07]"><Building2 className="h-3 w-3 text-slate-400" />{meta.company}</span>
                <ScoreChip score={meta.score} />
              </div>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
              <span className={BTN_PRIMARY}><FileText />New analysis</span>
            </div>
          </div>
          <div className="mt-4 flex items-center border-b border-white/[0.07]">
            {TABS.map(({ n, i: I }) => (
              <span key={n} data-cam={`tab-${n.toLowerCase()}`} className={cn("relative flex h-11 min-w-fit flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[13.5px] font-medium transition-colors duration-300", n === tab ? "text-white" : "text-[#8a8f98]")}>
                <I className={cn("h-4 w-4", n === tab && "text-[#6e79d6]")} />{n}
                <span className={cn("absolute -bottom-px left-0 right-0 h-[2px] origin-left rounded-full bg-white", n === tab ? "scale-x-100" : "scale-x-0")} />
              </span>
            ))}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}

/** Moves a tab's content up by `by` px, like scrolling it (a margin, so offsets move with it). */
function Scroll({ by, live, from = 0, delay = 0, children, className }: { by: number; live: boolean; from?: number; delay?: number; children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={live ? { marginTop: -from } : false} animate={{ marginTop: -by }} transition={{ duration: 0.9, delay, ease: [0.62, 0, 0.18, 1] }}>
      {children}
    </motion.div>
  );
}

// ── Analysis tab (AnalysisPanel) ────────────────────────────────────────────

export type Tip = { tip: string; solution?: string; good?: boolean };
export type Area = { key: string; score: number; tips: Tip[] };
const AREAS: Record<string, { label: string; blurb: string; icon: LucideIcon }> = {
  ATS: { label: "ATS compatibility", blurb: "How cleanly applicant tracking systems can read it", icon: Shield },
  content: { label: "Content", blurb: "Relevance and impact of what you describe", icon: FileText },
  structure: { label: "Structure and format", blurb: "Organisation, layout and length", icon: LayoutTemplate },
  skills: { label: "Skills and keywords", blurb: "Technical and soft skills a reader can find", icon: Sparkles },
  toneAndStyle: { label: "Tone and style", blurb: "Clarity and strength of the writing", icon: PenLine },
};

function Ring({ score, live, size = 112 }: { score: number; live: boolean; size?: number }) {
  const stroke = 8, r = size / 2 - stroke, c = 2 * Math.PI * r;
  const [a, b] = tone(score).ring;
  return (
    <span data-cam="ring" className="relative inline-flex flex-shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs><linearGradient id="film-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#film-ring)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={live ? { strokeDashoffset: c } : false} animate={{ strokeDashoffset: c * (1 - score / 100) }} transition={{ duration: 1.1, delay: live ? APPEAR : 0, ease: EASE }} />
      </svg>
      <span className="absolute flex flex-col items-center leading-none">
        <span className={cn("text-[34px] font-semibold tabular-nums tracking-[-0.03em] text-white", DISPLAY)}>{score}</span>
        <span className="mt-1 text-[11px] text-[#7a7f88]">of 100</span>
      </span>
    </span>
  );
}

export function AnalysisView({ overall, areas, scroll = 0, scrollFrom = 0, scrollDelay = 0, live }: { overall: number; areas: Area[]; scroll?: number; scrollFrom?: number; scrollDelay?: number; live: boolean }) {
  const issues = areas.reduce((n, a) => n + a.tips.filter(t => !t.good).length, 0);
  const good = areas.reduce((n, a) => n + a.tips.filter(t => t.good).length, 0);
  const sorted = [...areas].sort((x, y) => x.score - y.score);
  const picks = sorted.map(a => ({ a, t: [...a.tips.filter(t => !t.good)].sort((x, y) => Number(!!y.solution) - Number(!!x.solution))[0] })).filter(x => x.t).slice(0, 3);
  const lowest = sorted[0]?.key;
  return (
    <Scroll by={scroll} from={scrollFrom} delay={scrollDelay} live={live} className="space-y-7 px-6 py-6">
      <section data-cam="summary" className="rounded-2xl bg-[radial-gradient(120%_90%_at_100%_0%,rgba(94,106,210,0.14),transparent_60%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.005))] p-6 ring-1 ring-inset ring-white/[0.07]">
        <div className="flex flex-row items-center gap-6">
          <div className="flex w-[240px] flex-shrink-0 items-center gap-5">
            <Ring score={overall} live={live} />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a7f88]">Overall</p>
              <p className={cn("mt-0.5 text-[18px] font-semibold", tone(overall).text)}>{scoreWord(overall)}</p>
              <p className="mt-1.5 text-[12px] leading-snug text-[#8a8f98]">{issues} to improve<br />{good} already working</p>
            </div>
          </div>
          <div data-cam="bars" className="min-w-0 flex-1 space-y-2.5 border-l border-white/[0.07] pl-6">
            {areas.map((c, i) => (
              <div key={c.key} data-cam={`bar-${c.key}`} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 text-left">
                <span className="truncate text-[13px] text-[#d0d3d8]">{AREAS[c.key].label}</span>
                <span className={cn("text-[13px] font-semibold tabular-nums", tone(c.score).text)}>{c.score}</span>
                <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.span className={cn("block h-full origin-left rounded-full", tone(c.score).bar)} style={{ width: `${Math.max(2, c.score)}%` }}
                    initial={live ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: live ? APPEAR + 0.1 + i * 0.08 : 0, ease: EASE }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-cam="fixfirst">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-white">Fix these first</h3>
          <p className="text-[12px] text-[#7a7f88]">From your lowest-scoring areas</p>
        </div>
        <ol className="space-y-2.5">
          {picks.map(({ a, t }, i) => (
            <li key={a.key} data-cam={`fix${i + 1}`} className="flex gap-3.5 rounded-xl bg-white/[0.02] p-4 ring-1 ring-inset ring-white/[0.07]">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[12px] font-semibold tabular-nums text-[#d0d3d8]">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#7a7f88]">{AREAS[a.key].label}</p>
                <p className="mt-1 text-[13.5px] leading-snug text-white">{t!.tip}</p>
                {t!.solution && <p className="mt-2 flex gap-2 text-[12.5px] leading-relaxed text-[#d0d3d8]"><Wrench className="mt-[3px] h-3.5 w-3.5 flex-shrink-0 text-[#6e79d6]" />{t!.solution}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="mb-3 text-[16px] font-semibold tracking-[-0.01em] text-white">By area</h3>
        <div className="space-y-2.5">
          {areas.map(c => {
            const A = AREAS[c.key], I = A.icon, t = tone(c.score), open = c.key === lowest;
            const bad = c.tips.filter(x => !x.good), ok = c.tips.filter(x => x.good);
            return (
              <section key={c.key} className="overflow-hidden rounded-2xl ring-1 ring-inset ring-white/[0.07]">
                <div className="flex w-full items-center gap-4 p-5 text-left">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[10px] bg-white/[0.04] ring-1 ring-inset ring-white/[0.06]"><I className="h-[18px] w-[18px] text-[#6e79d6]" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14.5px] font-semibold text-white">{A.label}</span>
                      <span className={cn("rounded-full bg-white/[0.04] px-2 py-[2px] text-[11.5px] font-medium", t.text)}>{scoreWord(c.score)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[12.5px] text-[#8a8f98]">{A.blurb}</span>
                  </span>
                  <span className="flex w-24 flex-shrink-0 flex-col items-end gap-1.5">
                    <span className={cn("text-[15px] font-semibold tabular-nums", t.text)}>{c.score}<span className="text-[11px] font-normal text-[#5c6068]">/100</span></span>
                    <span className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]"><span className={cn("block h-full rounded-full", t.bar)} style={{ width: `${Math.max(2, c.score)}%` }} /></span>
                  </span>
                  <ChevronDown className={cn("h-4 w-4 flex-shrink-0 text-[#7a7f88]", open && "rotate-180")} />
                </div>
                {open && (
                  <div className="space-y-5 border-t border-white/[0.06] px-5 py-4">
                    {bad.length > 0 && (
                      <div>
                        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a7f88]">To improve · {bad.length}</p>
                        <ul className="space-y-3">
                          {bad.map(x => (
                            <li key={x.tip} className="flex gap-3">
                              <AlertCircle className="mt-[2px] h-4 w-4 flex-shrink-0 text-amber-300" />
                              <div className="min-w-0 flex-1">
                                <p className="text-[13.5px] leading-snug text-white">{x.tip}</p>
                                {x.solution && (
                                  <div className="mt-2 flex gap-2 rounded-lg bg-[rgba(94,106,210,0.12)] px-3 py-2 ring-1 ring-inset ring-[rgba(110,121,214,0.40)]">
                                    <Wrench className="mt-[3px] h-3.5 w-3.5 flex-shrink-0 text-[#a9b0f7]" />
                                    <p className="text-[12.5px] leading-relaxed text-[#d6daff]">{x.solution}</p>
                                  </div>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {ok.length > 0 && (
                      <div>
                        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a7f88]">Already working · {ok.length}</p>
                        <ul className="space-y-2">
                          {ok.map(x => <li key={x.tip} className="flex gap-3"><CheckCircle2 className="mt-[2px] h-4 w-4 flex-shrink-0 text-emerald-400" /><p className="text-[13px] leading-snug text-[#d0d3d8]">{x.tip}</p></li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </section>
    </Scroll>
  );
}

// ── Recruiter tab (RecruiterEyeSimulation, role-specific mode) ──────────────

export type RecruiterSim = {
  score: number; pass: boolean; review: number; glance: number;
  standout: string[]; concerns: string[];
  heatmap: { section: string; attention: number; time: number; notes: string }[];
};

const attnBg = (s: number) => (s >= 80 ? "bg-emerald-500" : s >= 60 ? "bg-amber-500" : "bg-red-500");
const attnText = (s: number) => (s >= 80 ? "text-emerald-400" : s >= 60 ? "text-amber-400" : "text-red-400");

export function RecruiterView({ sim, job, live, scroll = 0, scrollFrom = 0, scrollDelay = 0 }: { sim: RecruiterSim; job: string; live: boolean; scroll?: number; scrollFrom?: number; scrollDelay?: number }) {
  return (
    <Scroll by={scroll} from={scrollFrom} delay={scrollDelay} live={live} className="space-y-4 px-6 py-6">
      <motion.div className="space-y-4" initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: live ? 0.3 : 0, ease: EASE }}>
        <div className="rounded-[14px] border border-blue-500/20 bg-blue-500/[0.03] p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-500/15"><Brain className="h-4 w-4 text-blue-400" /></div>
            <div>
              <p className="mb-1 text-xs font-semibold text-blue-400">Role-Specific Simulation</p>
              <p className="text-xs leading-relaxed text-slate-400">AI used its knowledge of {job} hiring to simulate recruiter evaluation.</p>
            </div>
          </div>
        </div>

        <div data-cam="first" className={cn("rounded-[14px] border p-5", sim.pass ? "border-emerald-500/20 bg-emerald-500/[0.03]" : "border-red-500/20 bg-red-500/[0.03]")}>
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", sim.pass ? "bg-emerald-500/15" : "bg-red-500/15")}>
                {sim.pass ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <AlertTriangle className="h-5 w-5 text-red-400" />}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">First Impression</h3>
                <p className={cn("mt-0.5 text-xs", sim.pass ? "text-emerald-400" : "text-red-400")}>{sim.pass ? "Likely to pass initial screening" : "May not pass initial screening"}</p>
              </div>
            </div>
            <div className="flex-shrink-0 text-right"><div className="text-2xl font-bold text-white">{sim.score}</div><div className="text-[11px] text-slate-400">Score</div></div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.042] p-3">
              <Clock className="h-4 w-4 flex-shrink-0 text-indigo-400" />
              <div><p className="text-[11px] text-slate-400">Total review time</p><p className="text-sm font-semibold text-white">{sim.review}s</p></div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.042] p-3">
              <Eye className="h-4 w-4 flex-shrink-0 text-indigo-400" />
              <div><p className="text-[11px] text-slate-400">First glance</p><p className="text-sm font-semibold text-white">{sim.glance}s</p></div>
            </div>
          </div>
        </div>

        <div data-cam="standout" className="rounded-[14px] border border-emerald-500/15 bg-emerald-500/[0.03] p-5">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" /> Elements that stand out</p>
          <div className="space-y-2">{sim.standout.map(el => <div key={el} className="flex items-start gap-2"><div className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" /><p className="text-xs leading-relaxed text-slate-300">{el}</p></div>)}</div>
        </div>

        <div data-cam="concerns" className="rounded-[14px] border border-amber-500/15 bg-amber-500/[0.03] p-5">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-amber-400"><AlertTriangle className="h-3.5 w-3.5" /> Elements that raise concerns</p>
          <div className="space-y-2">{sim.concerns.map(el => <div key={el} className="flex items-start gap-2"><div className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" /><p className="text-xs leading-relaxed text-slate-300">{el}</p></div>)}</div>
        </div>

        <div className="rounded-[14px] border border-white/[0.08] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#6e79d6]"><TrendingUp className="h-4 w-4 text-white" /></div>
              <div>
                <h4 className="text-sm font-semibold text-white">Attention Heatmap</h4>
                <p className="mt-0.5 text-xs text-slate-400">Time spent per section vs. research baseline</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span>Low</span>
              <div className="flex gap-0.5"><div className="h-3 w-3 rounded bg-red-500/40" /><div className="h-3 w-3 rounded bg-amber-500/60" /><div className="h-3 w-3 rounded bg-emerald-500/80" /></div>
              <span>High</span>
            </div>
          </div>
          <div className="space-y-2.5">
            {sim.heatmap.map(pt => (
              <div key={pt.section} className="rounded-xl border border-white/[0.06] bg-white/[0.042] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-white">{pt.section}</span>
                  <div className="flex items-center gap-3">
                    <div className="text-right"><p className="text-[11px] text-slate-400">Time</p><p className="text-xs font-semibold text-white">{pt.time}s</p></div>
                    <div className={cn("h-8 w-2.5 rounded-full", attnBg(pt.attention))} />
                  </div>
                </div>
                <p className={cn("mb-2 text-xs", attnText(pt.attention))}>{pt.notes}</p>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className={cn("h-full rounded-full", attnBg(pt.attention))} style={{ width: `${pt.attention}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </Scroll>
  );
}

// ── Writer tab: the editor and the Tailor tab ───────────────────────────────

export type Tailored = {
  jd: string;
  before: number; after: number; matched: string[]; missing: string[];
  section: string; keywords: string[]; original: string; rewrite: string;
  /** The other suggested changes in the section, collapsed. */
  others: string[];
};

const SUB: { n: string; i: LucideIcon }[] = [
  { n: "Overview", i: BarChart3 }, { n: "Quick Wins", i: Zap }, { n: "Sections", i: FileText }, { n: "Keywords", i: Hash }, { n: "Tailor", i: Target },
];
const LABEL = "mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400";
const INPUT = "w-full rounded-lg border border-white/[0.08] bg-white/[0.042] px-3 py-2 text-xs text-white";

/** A suggested change as TailorChangeCard draws it: collapsed, expanded, or applied. */
function ChangeCard({ n, section, change, keywords, original, rewrite, state }: {
  n: number; section: string; change: string; keywords: string[]; original: string; rewrite: string; state: "closed" | "open" | "applied";
}) {
  if (state === "applied") return (
    <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
      <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-emerald-300">Applied</p><p className="mt-0.5 truncate text-[11px] text-slate-400">{rewrite}</p></div>
    </div>
  );
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-white/[0.06]">
      <div data-cam={n === 1 ? "card1" : undefined} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-bold text-[#d0d3d8]">{n}</span>
        <div className="min-w-0 flex-1">
          <div className="mb-0.5 flex items-center gap-2">
            <p className="truncate text-xs font-semibold text-white">{section}</p>
            <span className="shrink-0 rounded border border-white/[0.1] bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-semibold text-[#d0d3d8]">tailored</span>
          </div>
          <p className="truncate text-xs text-slate-400">{change}</p>
        </div>
        {state === "open" ? <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" /> : <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />}
      </div>
      {state === "open" && (
        <div className="space-y-3 border-t border-white/[0.05] px-4 pb-4 pt-3">
          <div><p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-red-400"><XCircle className="h-3 w-3" /> Current</p><div className="rounded-xl border border-red-500/20 bg-red-500/10 p-2.5"><p className="text-xs leading-relaxed text-slate-300 line-through decoration-red-400/50">{original}</p></div></div>
          <div><p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Improved</p><div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5"><p className="text-xs font-medium leading-relaxed text-white">{rewrite}</p></div></div>
          {keywords.length > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.042] px-3 py-2">
              <Zap className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <div className="flex flex-wrap gap-1">{keywords.map(k => <span key={k} className="rounded border border-white/[0.1] bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-white">{k}</span>)}</div>
            </div>
          )}
          <div className="flex gap-2">
            <span data-cam="applybtn" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white"><Check className="h-3.5 w-3.5" /> Apply</span>
            <span className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-400"><XCircle className="h-3.5 w-3.5" /> Ignore</span>
            <span className="flex items-center gap-1 rounded-xl bg-white/[0.06] px-3 py-2 text-xs text-slate-300"><Copy className="h-3.5 w-3.5" /></span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * The Writer tab with the Tailor sub-tab open. phase "form" is the filled
 * form, "loading" the pressed button, "results" the result; `card` is the
 * first suggested change's state and `save` the editor's save state.
 */
export function WriterTailor({ meta, r, phase, card, save, mark, scroll = 0, scrollFrom = 0, scrollDelay = 0, live }: {
  meta: ResumeMeta; r: Tailored; phase: "form" | "loading" | "results"; card: "closed" | "open" | "applied"; save: SaveState; mark?: string;
  scroll?: number; scrollFrom?: number; scrollDelay?: number; live: boolean;
}) {
  const applied = card === "applied";
  const doc: ResumeDoc = applied ? { ...meta.doc, sections: meta.doc.sections.map(s => ({ ...s, lines: s.lines.map(l => ({ ...l, bullets: l.bullets?.map(b => (b === r.original ? r.rewrite : b)) })) })) } : meta.doc;
  const results = phase === "results";
  const total = 1 + r.others.length;
  return (
    <ResumeTabs meta={meta} tab="Writer"
      left={<Editor doc={doc} mark={mark} save={save} cam={b => (b === r.original || b === r.rewrite ? "line" : undefined)} />}>
      <div className="h-full px-6 py-6">
        <div data-cam="panel" className="flex h-full flex-col overflow-hidden rounded-2xl bg-[#0f1011] ring-1 ring-inset ring-white/[0.07]">
          <div className="flex-shrink-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgba(94,106,210,0.14),transparent_60%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.005))] px-5 pb-0 pt-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[10px] bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]"><PenTool className="h-[18px] w-[18px] text-[#6e79d6]" /></span>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-white">Resume writer</h2>
                  <p className="truncate text-[12.5px] text-[#8a8f98]">Bullet-by-bullet fixes, keywords and tailoring to a job</p>
                </div>
              </div>
              <span className="inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded-lg bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]"><Target className="h-3.5 w-3.5" />{meta.company}</span>
            </div>
            <div className="-mx-5 flex items-center border-b border-white/[0.07] px-2">
              {SUB.map(({ n, i: I }) => {
                const on = n === "Tailor";
                const count = n === "Quick Wins" && results ? total : undefined;
                return (
                  <span key={n} className={cn("relative flex h-11 min-w-fit flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[12.5px] font-medium", on ? "text-white" : "text-[#8a8f98]")}>
                    <I className={cn("h-3.5 w-3.5", on && "text-[#6e79d6]")} />{n}
                    {count !== undefined && <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white/[0.06] px-1 text-[10.5px] font-semibold tabular-nums text-[#8a8f98]">{count}</span>}
                    <span className={cn("absolute -bottom-px left-2 right-2 h-[2px] rounded-full bg-white", on ? "scale-x-100" : "scale-x-0")} />
                  </span>
                );
              })}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            <Scroll by={scroll} from={scrollFrom} delay={scrollDelay} live={live} className="space-y-4 p-4">
              <div data-cam="tailorform" className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.035]">
                <div data-cam="tailorhead" className="flex w-full items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2.5"><Target className="h-4 w-4 text-[#d0d3d8]" /><span className="text-xs font-semibold text-white">{results ? `Tailored for ${meta.job} at ${meta.company}` : "Target Job Details"}</span></div>
                  {results ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronUp className="h-3.5 w-3.5 text-slate-400" />}
                </div>
                {!results && (
                  <div className="space-y-3 border-t border-white/[0.05] px-4 pb-4 pt-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div><span className={LABEL}>Job Title *</span><span className={cn(INPUT, "block")}>{meta.job}</span></div>
                      <div><span className={LABEL}>Company</span><span className={cn(INPUT, "block")}>{meta.company}</span></div>
                    </div>
                    <div><span className={LABEL}>Job Description *</span><span data-cam="jd" className={cn(INPUT, "block h-[62px] overflow-hidden rounded-xl leading-relaxed text-slate-200")}>{r.jd}</span></div>
                    <span data-cam="tailor" className={cn("flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold", phase === "loading" ? "bg-white/[0.06] text-slate-400" : "bg-[#6e79d6] text-white shadow-lg")}>
                      {phase === "loading" ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Tailoring…</> : <><Target className="h-3.5 w-3.5" /> Tailor Resume</>}
                    </span>
                  </div>
                )}
              </div>
              {results && (
                <motion.div className="space-y-3" initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                  <div data-cam="match" className="rounded-xl border border-white/[0.06] bg-white/[0.035] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Job keyword match</p>
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-400"><TrendingUp className="h-3 w-3" />+{r.after - r.before} pts</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-center"><p className={cn("text-xl font-bold tabular-nums", r.before >= 70 ? "text-amber-400" : "text-red-400")}>{r.before}</p><p className="text-[11px] text-slate-400">Before</p></div>
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-red-500/60" style={{ width: `${r.before}%` }} /></div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${r.after}%` }} /></div>
                      </div>
                      <div className="text-center"><p className="text-xl font-bold tabular-nums text-emerald-400">{r.after}</p><p className="text-[11px] text-slate-400">After</p></div>
                    </div>
                  </div>
                  <div data-cam="coverage" className="space-y-2.5 rounded-xl border border-white/[0.06] bg-white/[0.035] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Keyword Coverage</p>
                    <div className="flex flex-wrap gap-1">{r.matched.map(k => <span key={k} className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] text-emerald-300">{k}</span>)}</div>
                    <div data-cam="missing"><p className="mb-1 text-[11px] font-medium text-amber-400">Not shown on your resume:</p><div className="flex flex-wrap gap-1">{r.missing.map(k => <span key={k} className="rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[11px] text-amber-300">{k}</span>)}</div></div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Suggested Changes</p>
                      <p className="text-[11px] text-slate-500">{applied ? total - 1 : total} pending{applied ? " · 1 applied" : ""}</p>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.035]">
                      <div data-cam="sechead" className="flex items-center gap-2 border-b border-white/[0.04] px-4 py-2.5"><FileText className="h-3.5 w-3.5 text-[#d0d3d8]" /><span className="text-xs font-semibold text-white">{r.section}</span><span className="ml-auto text-[11px] text-[#d0d3d8]">+{r.keywords.length} keywords</span></div>
                      <div data-cam="changes" className="space-y-2 p-3">
                        <ChangeCard n={1} section={r.section} change={`${r.original} → ${r.rewrite}`} keywords={r.keywords} original={r.original} rewrite={r.rewrite} state={card} />
                        {r.others.map((c, i) => <ChangeCard key={c} n={i + 2} section={r.section} change={c} keywords={[]} original="" rewrite="" state="closed" />)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </Scroll>
          </div>
        </div>
      </div>
    </ResumeTabs>
  );
}

