"use client";
// The Interview Journal as the app renders it: app/(root)/debrief/page.tsx on
// Dashboard origin/main (header, KPI strip, Journal Log / Stats / AI Analysis
// tabs, the entry list, the "New journal entry" form built from
// components/profile/FormKit.tsx, and the AI Pattern Analysis panel).
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  ArrowRight, BarChart3, BookOpen, Brain, CheckCircle2, Building2, Calendar, CalendarDays, ChevronDown, Clock, Edit3, Filter,
  Loader2, MessageSquare, NotebookPen, Play, Plus, RefreshCw, Save, Search, Shield, Star, Target, Trash2, X, Zap, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PILL, BTN_PRIMARY, BTN_SECONDARY, DISPLAY, FIELD, GLASS, InfoI, PageHeader } from "../app-ui";
import { FormSection, Input } from "./mock-create";
import { Ghost, Press } from "./mock-kit";

export type Stage = "phone-screen" | "technical" | "behavioral" | "system-design" | "final" | "onsite";
export type Outcome = "pending" | "moved-forward" | "rejected" | "ghosted" | "withdrew" | "offer" | "practice";
export type Feeling = "confident" | "nervous" | "neutral" | "excited" | "anxious" | "exhausted";

export const STAGE: Record<Stage, string> = {
  "phone-screen": "Phone Screen", technical: "Technical", behavioral: "Behavioral", "system-design": "System Design", final: "Final Round", onsite: "Onsite",
};
const OUTCOME_COLORS: Record<Outcome, string> = {
  pending: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  "moved-forward": "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  rejected: "text-red-400 bg-red-400/10 border-red-400/20",
  ghosted: "text-slate-400 bg-slate-400/10 border-slate-400/20",
  withdrew: "text-slate-300 bg-white/[0.05] border-white/[0.1]",
  offer: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  practice: "text-sky-300 bg-sky-400/10 border-sky-400/20",
};
export const OUTCOME: Record<Outcome, string> = {
  pending: "Pending", "moved-forward": "Moved Forward", rejected: "Rejected", ghosted: "Ghosted", withdrew: "Withdrew", offer: "Offer", practice: "Practice",
};
const FEELING: Record<Feeling, string> = { confident: "Confident", nervous: "Nervous", neutral: "Neutral", excited: "Excited", anxious: "Anxious", exhausted: "Exhausted" };

export type Entry = {
  company: string; title: string; date: string; stage: Stage; outcome: Outcome; minutes: number; score: number;
  before: Feeling; after: Feeling; difficulty: number; questions: number;
};

// ── Header, KPIs, tabs ─────────────────────────────────────────────────────
export function JournalHeader({ form, t, live, press }: { form?: boolean; t: number; live: boolean; press?: number }) {
  return (
    <PageHeader icon={NotebookPen} title="Interview Journal" sub="Log real interviews and let AI find your patterns" crumbs={["Interview Journal"]} actions={<>
      <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
      <span className={BTN_PILL}><Shield />Unlimited</span>
      <Press t={t} live={live} press={press} cam="log" className={BTN_PRIMARY}>{form ? <X /> : <Plus />}{form ? "Cancel" : "Log Interview"}</Press>
    </>} />
  );
}

function Kpi({ label, value, sub, tone, className }: { label: string; value: ReactNode; sub: string; tone?: string; className?: string }) {
  return (
    <div className={cn("border-white/[0.08] px-5 py-4", className)}>
      <p className="flex items-center gap-1.5 text-[12px] text-[#8a8f98]">{label}<InfoI /></p>
      <p className={cn("mt-1.5 text-[26px] font-semibold tabular-nums tracking-[-0.02em]", DISPLAY, tone ?? "text-white")}>{value}</p>
      <p className="mt-0.5 truncate text-[12px] text-[#7a7f88]">{sub}</p>
    </div>
  );
}

/** The stats row, worked out from the entries the way the page does it. */
export function JournalKpis({ entries }: { entries: Entry[] }) {
  const real = entries.filter(e => e.outcome !== "practice");
  const practice = entries.length - real.length;
  const avg = real.length ? Math.round(real.reduce((s, e) => s + e.score, 0) / real.length) : 0;
  const adv = real.filter(e => e.outcome === "moved-forward" || e.outcome === "offer").length;
  const rate = real.length ? Math.round((adv / real.length) * 100) : 0;
  const offers = entries.filter(e => e.outcome === "offer").length;
  const qs = entries.reduce((n, e) => n + e.questions, 0);
  return (
    <div data-cam="kpis" className={cn(GLASS, "grid grid-cols-5 overflow-hidden")}>
      <Kpi label="Rounds logged" value={real.length} sub={`${practice} practice session${practice === 1 ? "" : "s"}`} />
      <Kpi className="border-l" label="Moved forward" value={`${rate}%`} sub={`${adv} of ${real.length} rounds`} tone={rate >= 50 ? "text-emerald-300" : undefined} />
      <Kpi className="border-l" label="Offers" value={offers} sub={offers ? "Congratulations" : "None yet"} tone={offers ? "text-emerald-300" : undefined} />
      <Kpi className="border-l" label="Avg self-score" value={`${avg}%`} sub="How you rated your rounds" />
      <Kpi className="border-l" label="Questions saved" value={qs} sub="Across all entries" />
    </div>
  );
}

/** `ghost`: the page scrolls this far after the tabs are clicked, so their camera names sit where they were. */
export function TabBar<T extends string>({ tabs, active, cam, ghost }: { tabs: { id: T; label: string; icon: LucideIcon }[]; active: T; cam?: (id: T) => string | undefined; ghost?: number }) {
  return (
    <div className="flex w-fit gap-1 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1">
      {tabs.map(tb => (
        <span key={tb.id} data-cam={ghost ? undefined : cam?.(tb.id)} className={cn("relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-[12px] font-semibold transition-all duration-150",
          active === tb.id ? "bg-white/[0.08] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" : "text-slate-400")}>
          {ghost && cam?.(tb.id) ? <Ghost cam={cam(tb.id)!} dy={ghost} /> : null}
          <tb.icon className="h-3.5 w-3.5" />{tb.label}
        </span>
      ))}
    </div>
  );
}

export type View = "log" | "insights" | "ai";
export const MAIN_TABS: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "log", label: "Journal Log", icon: BookOpen }, { id: "insights", label: "Stats", icon: BarChart3 }, { id: "ai", label: "AI Analysis", icon: Brain },
];

// ── The log ────────────────────────────────────────────────────────────────
/** Search and outcome filter above the list. */
export function LogFilters() {
  return (
    <div className="flex flex-row gap-2.5">
      <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" /><span className={cn(FIELD, "pl-9 text-[#5c6068]")}>Search by company or role…</span></div>
      <span className="flex h-11 w-48 items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-sm text-[#f7f8f8]">
        <span className="flex items-center gap-2"><Filter className="h-4 w-4 text-[#7a7f88]" />All Outcomes</span><ChevronDown className="h-4 w-4 text-slate-400" />
      </span>
    </div>
  );
}

function Row({ e, cam, fresh, live }: { e: Entry; cam?: string; fresh?: boolean; live: boolean }) {
  return (
    <motion.div data-cam={cam} className={cn("p-4", fresh && "bg-[rgba(94,106,210,0.12)]")}
      initial={fresh && live ? { opacity: 0, y: -8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]"><Building2 className="h-4 w-4 text-[#8a8f98]" /></div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h3 className="min-w-0 break-words text-[14px] font-bold text-white">{e.company}</h3>
              <span data-cam={cam ? `${cam}-outcome` : undefined} className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", OUTCOME_COLORS[e.outcome])}>{OUTCOME[e.outcome]}</span>
            </div>
            <p className="text-[12px] text-slate-400">{e.title} · {STAGE[e.stage]}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-slate-500"><Calendar className="h-3 w-3" />{e.date}</span>
              <span className="flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3 w-3" />{e.minutes}m</span>
              <span className="flex items-center gap-1 text-xs text-slate-500"><Star className="h-3 w-3" />{e.score}%</span>
              <span className="text-[13px] text-[#d0d3d8]">{FEELING[e.before]} to {FEELING[e.after]}</span>
              <span className="text-xs text-amber-400">{"★".repeat(e.difficulty)}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-0.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500"><Edit3 className="h-3.5 w-3.5" /></span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500"><Trash2 className="h-3.5 w-3.5" /></span>
          <ChevronDown className="ml-1 h-4 w-4 text-slate-500" />
        </div>
      </div>
    </motion.div>
  );
}

export function EntryList({ entries, live, fresh, cams, children }: { entries: Entry[]; live: boolean; fresh?: string; cams?: Record<string, string>; children?: ReactNode }) {
  return (
    <div data-cam="list" className={cn(GLASS, "divide-y divide-white/[0.06] overflow-hidden")}>
      {children}
      {entries.map(e => <Row key={e.company + e.date} e={e} live={live} fresh={fresh === e.company} cam={cams?.[e.company]} />)}
    </div>
  );
}

// ── The form ───────────────────────────────────────────────────────────────
export type Draft = {
  company: string; title: string; date: string; stage: Stage; outcome: Outcome; minutes: number; interviewers: number;
  before?: Feeling; after?: Feeling; score: number; difficulty: number;
  questions: string[]; well: string; poorly: string; surprises: string; followUp: string; notes: string;
  /** The field being typed into. */
  focus?: string;
};

const LAB = "mb-1.5 block text-[12.5px] font-medium text-[#d0d3d8]";
const pick = (on: boolean) => cn("rounded-xl p-2 text-center text-[11px] ring-1 ring-inset transition-colors duration-200", on ? "bg-white/[0.1] text-white ring-white/[0.18]" : "bg-white/[0.02] text-slate-400 ring-white/[0.07]");

function Select({ value, cam, open, ghost }: { value: string; cam?: string; open?: boolean; ghost?: { cam: string; dy: number } }) {
  return (
    <span data-cam={cam} className={cn("relative flex h-11 w-full items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-left text-sm text-[#f7f8f8]",
      open && "border-[rgba(110,121,214,0.40)] shadow-[0_0_0_3px_rgba(94,106,210,0.12)]")}>
      {ghost && <Ghost cam={ghost.cam} dy={ghost.dy} />}
      <span className="truncate">{value}</span><ChevronDown className="h-4 w-4 text-slate-400" />
    </span>
  );
}

/** Which form sections to render; the page scrolls between them. */
/** `pre` are the camera targets visited before the page scrolls by `ghost` px in its scene. */
export function JournalForm({ d, ghost = 0, pre = [], press, t, live }: { d: Draft; ghost?: number; pre?: string[]; press?: { save?: number }; t: number; live: boolean }) {
  const filled = (v: string) => (v.trim() ? 1 : 0);
  const asked = d.questions.filter(q => q.trim()).length;
  const early = (cam: string) => ghost !== 0 && pre.includes(cam);
  const g = (cam: string) => (early(cam) ? { cam, dy: ghost } : undefined);
  const c = (cam: string) => (early(cam) ? undefined : cam);
  return (
    <div className={cn(GLASS, "overflow-hidden")}>
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-7 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]"><Edit3 className="h-4 w-4 text-[#d0d3d8]" /></span>
        <div>
          <h2 className={cn("text-[16px] font-semibold text-white", DISPLAY)}>New journal entry</h2>
          <p className="mt-0.5 text-[12.5px] text-[#7a7f88]">The more you log, the more the insights can tell you.</p>
        </div>
      </div>
      <div className="px-7 py-6">
        <FormSection first title="The round" desc="Which interview this was and how it ended." done={filled(d.company) + filled(d.title)} total={2} cam={c("round")} ghost={g("round")}>
          <div className="grid grid-cols-3 gap-4">
            <div><span className={LAB}>Company</span><Input value={d.company} placeholder="e.g. Google" focus={d.focus === "company"} /></div>
            <div><span className={LAB}>Job title</span><Input value={d.title} placeholder="e.g. Data Analyst" focus={d.focus === "title"} /></div>
            <div><span className={LAB}>Interview date</span>
              <span className={cn(FIELD, "relative gap-2.5 pr-9")}><CalendarDays className="h-4 w-4 flex-shrink-0 text-[#7a7f88]" /><span className="truncate">{d.date}</span>
                <span className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#7a7f88]"><X className="h-3.5 w-3.5" /></span></span></div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div><span className={LAB}>Stage</span><Select value={STAGE[d.stage]} cam={c("stage")} ghost={g("stage")} open={d.focus === "stage"} /></div>
            <div><span className={LAB}>Outcome</span><Select value={OUTCOME[d.outcome]} open={d.focus === "outcome"} /></div>
            <div><span className={LAB}>Duration (min)</span><Input value={String(d.minutes)} focus={d.focus === "minutes"} /></div>
            <div><span className={LAB}>Interviewers</span><Input value={String(d.interviewers)} focus={d.focus === "interviewers"} /></div>
          </div>
        </FormSection>

        <FormSection title="How it went" desc="How you felt going in and coming out, and how you would score the round." cam={c("feel")} ghost={g("feel")}>
          <div className="grid grid-cols-2 gap-5">
            {(["before", "after"] as const).map(k => (
              <div key={k}>
                <span className={LAB}>{k === "before" ? "Feeling before" : "Feeling after"}</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.keys(FEELING) as Feeling[]).map(e => <span key={e} data-cam={d[k] === e ? `feel-${k}` : undefined} className={pick(d[k] === e)}><span className="block leading-none">{FEELING[e]}</span></span>)}
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div data-cam={c("score")}>
              <span className={LAB}>Self score: <span className="font-semibold tabular-nums text-white">{d.score}%</span></span>
              <span className="relative mt-2.5 block h-1.5 rounded-full bg-white/[0.18]">
                <span className="absolute inset-y-0 left-0 rounded-full bg-white transition-[width] duration-500" style={{ width: `${d.score}%` }} />
                <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow transition-[left] duration-500" style={{ left: `${d.score}%` }} />
              </span>
            </div>
            <div>
              <span className={LAB}>Difficulty</span>
              <div className="flex gap-1">{[1, 2, 3, 4, 5].map(n => <span key={n} className={cn("text-xl transition-colors", n <= d.difficulty ? "text-amber-400" : "text-slate-600")}>★</span>)}</div>
            </div>
          </div>
        </FormSection>

        <FormSection title="Questions they asked" desc="Write them down while they are fresh. They show up later as practice." done={asked} total={Math.max(1, d.questions.length)} cam={c("questions")} ghost={g("questions")}>
          <div className="space-y-2">
            {d.questions.map((q, i) => (
              <motion.div key={i} className="flex gap-2" initial={live && i > 0 ? { opacity: 0, y: -4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                <Input value={q} placeholder={`Question ${i + 1}`} focus={d.focus === `q${i}`} />
                <span className="flex h-11 flex-shrink-0 items-center rounded-lg px-3 text-[12.5px] font-medium text-[#7a7f88]">Remove</span>
              </motion.div>
            ))}
          </div>
          <span className={cn(BTN_SECONDARY, "!h-9 !text-[13px]")}><Plus className="!h-3.5 !w-3.5" /> Add question</span>
        </FormSection>

        <FormSection title="Reflection" desc="What to keep doing, what to fix, and what to do next." done={[d.well, d.poorly, d.surprises, d.followUp].filter(v => v.trim()).length} total={4} cam="reflection">
          <div className="grid grid-cols-2 gap-4">
            {[
              { k: "well", label: "What went well", dot: "bg-emerald-400", ph: "Strong answers, good rapport", v: d.well },
              { k: "poorly", label: "What went poorly", dot: "bg-rose-400", ph: "Got stuck on the SQL question", v: d.poorly },
              { k: "surprises", label: "Surprises", dot: "bg-amber-400", ph: "They asked about something I didn't prepare", v: d.surprises },
              { k: "followUp", label: "Follow-up actions", dot: "bg-sky-400", ph: "Study window functions, send a thank-you", v: d.followUp },
            ].map(fd => (
              <div key={fd.k} data-cam={`r-${fd.k}`}>
                <span className={cn(LAB, "flex items-center gap-2")}><span className={cn("h-1.5 w-1.5 rounded-full", fd.dot)} />{fd.label}</span>
                <Input area value={fd.v} placeholder={fd.ph} focus={d.focus === fd.k} />
              </div>
            ))}
          </div>
          <div>
            <span className={LAB}>Overall notes</span>
            <Input area value={d.notes} placeholder="General impressions, the culture, the interviewer's style" />
          </div>
        </FormSection>

        <div className="flex items-center justify-end gap-2 border-t border-white/[0.06] pt-5">
          <span className={BTN_SECONDARY}>Cancel</span>
          <Press t={t} live={live} press={press?.save} cam="save" className={BTN_PRIMARY}>
            {live && press?.save !== undefined && t >= press.save + 80 ? <Loader2 className="animate-spin" /> : <Save />}
            {live && press?.save !== undefined && t >= press.save + 80 ? "Saving" : "Save to journal"}
          </Press>
        </div>
      </div>
    </div>
  );
}

// ── AI Analysis (AIInsightsPanel) ──────────────────────────────────────────
function SectionCard({ children, className, cam }: { children: ReactNode; className?: string; cam?: string }) {
  return <div data-cam={cam} className={cn(GLASS, "p-5", className)}>{children}</div>;
}

/** Before the analysis runs. */
export function AIStart({ count, cam, t, live, press }: { count: number; cam?: string; t: number; live: boolean; press?: number }) {
  return (
    <SectionCard className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(94,106,210,0.12)]"><Brain className="h-6 w-6 text-[#a9b0f7]" /></div>
      <h3 className="mb-2 text-[15px] font-bold text-white">AI Pattern Analysis</h3>
      <p className="mx-auto mb-1.5 max-w-sm text-[13px] leading-relaxed text-slate-400">Analyse all {count} debrief entries and identify what&apos;s actually holding you back.</p>
      <p className="mb-6 text-xs text-amber-400">Brutally honest. No sugarcoating.</p>
      <Press t={t} live={live} press={press} cam={cam} className="inline-flex items-center gap-2 rounded-xl bg-[#f7f8f8] px-6 py-3 text-[13px] font-semibold text-[#08090a]">
        <Zap className="h-4 w-4" /> Analyse My Interviews
      </Press>
    </SectionCard>
  );
}

export function AILoading({ count }: { count: number }) {
  return (
    <SectionCard>
      <div className="flex flex-col items-center justify-center gap-4 py-14">
        <div className="relative">
          <Loader2 className="h-9 w-9 animate-spin text-[#a9b0f7]" />
          <div className="absolute inset-0 flex items-center justify-center"><Brain className="h-3.5 w-3.5 text-[#a9b0f7]" /></div>
        </div>
        <div className="text-center">
          <p className="mb-1 text-[14px] font-semibold text-white">Analysing your interview history…</p>
          <p className="text-[12px] text-slate-400">Identifying patterns across {count} entries</p>
        </div>
      </div>
    </SectionCard>
  );
}

function Gauge({ score, label }: { score: number; label: string }) {
  const color = score >= 70 ? "#10b981" : score >= 45 ? "#f59e0b" : "#ef4444";
  const angle = (score / 100) * 180;
  return (
    <div className="flex flex-shrink-0 flex-col items-center">
      <div className="relative h-14 w-28 overflow-hidden">
        <svg viewBox="0 0 100 50" className="h-full w-full">
          <path d="M 5 50 A 45 45 0 0 1 95 50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" strokeLinecap="round" />
          <path d="M 5 50 A 45 45 0 0 1 95 50" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(angle / 180) * 141.3} 141.3`} />
          <line x1="50" y1="50" x2={50 + 35 * Math.cos(Math.PI - (angle * Math.PI) / 180)} y2={50 - 35 * Math.sin(Math.PI - (angle * Math.PI) / 180)} stroke="white" strokeWidth="2" strokeLinecap="round" />
          <circle cx="50" cy="50" r="3" fill="white" />
        </svg>
      </div>
      <p className="-mt-1 text-2xl font-bold tabular-nums" style={{ color }}>{score}</p>
      <p className="mt-0.5 text-xs font-semibold" style={{ color }}>{label}</p>
    </div>
  );
}

export type Pattern = { pattern: string; evidence: string; impact: "positive" | "negative" | "mixed"; explanation: string };
export type Strength = { area: string; evidence: string; how: string };
export type Analysis = { readiness: number; label: string; verdict: string; count: number; strengths: Strength[]; patterns: Pattern[] };
type Section = "overview" | "patterns" | "plan" | "questions";
const SECTION_TABS: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: BarChart3 }, { id: "patterns", label: "Patterns", icon: Brain }, { id: "plan", label: "30-Day Plan", icon: Target }, { id: "questions", label: "Questions", icon: MessageSquare },
];

function PatternCard({ p, cam }: { p: Pattern; cam?: string }) {
  const dot = p.impact === "positive" ? "bg-emerald-400" : p.impact === "negative" ? "bg-red-400" : "bg-amber-400";
  const chip = p.impact === "positive" ? "bg-emerald-500/15 text-emerald-400" : p.impact === "negative" ? "bg-red-500/15 text-red-400" : "bg-amber-500/15 text-amber-400";
  return (
    <SectionCard cam={cam}>
      <div className="mb-3 flex items-center gap-2">
        <span className={cn("h-2 w-2 flex-shrink-0 rounded-full", dot)} />
        <h4 className="flex-1 text-[13px] font-bold text-white">{p.pattern}</h4>
        <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize", chip)}>{p.impact}</span>
      </div>
      <p className="mb-2 text-xs italic text-slate-500">Evidence: {p.evidence}</p>
      <p className="text-[13px] leading-relaxed text-slate-300">{p.explanation}</p>
    </SectionCard>
  );
}

/** The analysis: readiness gauge and verdict, its own tabs, then the open section. */
export function AIResults({ a, section, live, children }: { a: Analysis; section: Section; live: boolean; children?: ReactNode }) {
  return (
    <div className="relative space-y-3">
      <SectionCard cam="verdict">
        <div className="mb-4 flex items-start justify-between">
          <div><h3 className="text-[13px] font-bold text-white">AI Career Coach Analysis</h3><p className="mt-0.5 text-xs text-slate-500">Based on {a.count} entries</p></div>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500"><RefreshCw className="h-3.5 w-3.5" /></span>
        </div>
        <div className="flex flex-row items-center gap-5">
          <Gauge score={a.readiness} label={a.label} />
          <div className="w-full flex-1">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-500">Coach&apos;s Verdict</p>
              <p className="text-[13px] italic leading-relaxed text-white">&ldquo;{a.verdict}&rdquo;</p>
            </div>
          </div>
        </div>
      </SectionCard>
      <TabBar tabs={SECTION_TABS} active={section} cam={id => `sec-${id}`} />
      <AnimatePresence initial={false} mode="wait">
        {section === "overview" && (
          <motion.div key="overview" className="space-y-3" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <SectionCard>
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]"><CheckCircle2 className="h-4 w-4 text-emerald-400" /></div>
                <h4 className="text-[13px] font-bold text-white">Your Strengths</h4>
              </div>
              <div className="space-y-2.5">
                {a.strengths.map(st => (
                  <div key={st.area} className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] p-3">
                    <p className="mb-1 text-[13px] font-semibold text-emerald-300">{st.area}</p>
                    <p className="mb-2 text-[12px] text-slate-400">{st.evidence}</p>
                    <div className="flex items-start gap-1.5"><ArrowRight className="mt-0.5 h-3 w-3 flex-shrink-0 text-emerald-400" /><p className="text-[12px] text-emerald-400">{st.how}</p></div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </motion.div>
        )}
        {section === "patterns" && (
          <motion.div key="patterns" className="space-y-3" initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            {a.patterns.map((p, i) => <PatternCard key={p.pattern} p={p} cam={i === 0 ? "pattern" : undefined} />)}
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  );
}

/** A Ghost for the "Analyse My Interviews" button, laid over the results in the finished copy. */
export function AIStartGhost({ count, dy = 0 }: { count: number; dy?: number }) {
  return (
    <div aria-hidden="true" className="invisible absolute inset-x-0" style={{ top: dy }}>
      <AIStart count={count} cam="analyse" t={0} live={false} />
    </div>
  );
}
