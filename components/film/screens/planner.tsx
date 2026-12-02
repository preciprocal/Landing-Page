"use client";
// The Preparation Planner as the app renders it: the plan list
// (app/(root)/planner/page.tsx, components/planner/PlanCard.tsx) and one plan
// (app/(root)/planner/[id]/page.tsx, components/planner/DayView.tsx,
// components/planner/ReadinessScore.tsx). Copied from Dashboard origin/main,
// 2026-12-01; CSS variables written out as hex.
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Calendar, CalendarDays, ChevronDown, ChevronRight, ChevronUp, CheckCircle2, Circle, Clock, Code, ExternalLink, FileText, Filter,
  Flame, Home, Lightbulb, MessageSquare, MoreHorizontal, Play, Plus, Search, Sparkles, Target, TrendingUp, Brain, AlertTriangle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_GLASS, BTN_PRIMARY, BTN_SECONDARY, DISPLAY, FIELD, GLASS, InfoI, PageHeader } from "../app-ui";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

// ── Data shapes (types/planner.ts) ─────────────────────────────────────────
export type Task = { title: string; description: string; priority: "low" | "medium" | "high"; minutes: number; done?: boolean };
export type Resource = { type: "youtube" | "leetcode" | "article"; title: string; duration?: string };
export type Day = {
  day: number; date: string; focus: string; topics: string[]; hours: number; tasks: Task[];
  resources?: Resource[]; behavioral?: { framework: string; topic: string; question: string; tips: string[] }; tip?: string; aiTips?: string[];
};
export type Plan = { company: string; role: string; level: string; days: number; done: number; total: number; when: string; date: string };

// ── The plan list ──────────────────────────────────────────────────────────
function ListKpi({ i, label, value, sub, cam }: { i: number; label: string; value: ReactNode; sub: string; cam?: string }) {
  return (
    <div data-cam={cam} className={cn("block border-white/[0.08] px-5 py-4", i > 0 && "border-l")}>
      <p className="flex items-center gap-1.5 text-[12px] text-[#8a8f98]">{label}<InfoI /></p>
      <p className={cn("mt-1.5 text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-white", DISPLAY)}>{value}</p>
      <p className="mt-0.5 truncate text-[12px] text-[#7a7f88]">{sub}</p>
    </div>
  );
}

/** PlanCard: one plan as a row. */
export function PlanRow({ p, cam }: { p: Plan; cam?: string }) {
  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
  return (
    <div data-cam={cam} className="relative grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_150px_40px] items-center gap-x-5 gap-y-3 px-5 py-4">
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium uppercase tracking-[0.06em] text-[#7a7f88]">{p.company}</p>
        <p className="mt-0.5 truncate text-[14.5px] font-semibold text-white">{p.role}</p>
        <p className="mt-0.5 text-[12px] capitalize text-[#8a8f98]">{p.level} level · {p.days}-day plan</p>
      </div>
      <div className="min-w-0">
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-[#8a8f98]"><span className="tabular-nums text-white">{p.done}</span> of {p.total} tasks</span>
          <span className="text-[12.5px] font-semibold tabular-nums text-white">{pct}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-[#6e79d6]" style={{ width: `${Math.max(2, pct)}%` }} /></div>
      </div>
      <div className="text-[12.5px]">
        <p className="font-medium text-[#d0d3d8]">{p.when}</p>
        <p className="mt-0.5 flex items-center gap-1 text-[#7a7f88]"><CalendarDays className="h-3.5 w-3.5" />{p.date}</p>
      </div>
      <div className="relative flex items-center justify-self-end">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7a7f88]"><MoreHorizontal className="h-4 w-4" /></span>
        <ChevronRight className="-mr-1 h-4 w-4 text-[#5c6068]" />
      </div>
    </div>
  );
}

export function PlannerList({ plans, kpis }: { plans: Plan[]; kpis: { next: ReactNode; nextSub: string; done: number; doneTotal: number; streak: number; streakSub: string; active: number; completed: number } }) {
  return (
    <div className="space-y-5 pt-4">
      <PageHeader icon={Calendar} title="Preparation Planner" sub="Day-by-day study plans for your interviews" crumbs={["Planner"]} actions={<>
        <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
        <span className={BTN_PRIMARY}><Plus />New plan</span>
      </>} />
      <div data-cam="plan-kpis" className={cn(GLASS, "grid grid-cols-4 overflow-hidden")}>
        <ListKpi i={0} cam="kpi-next" label="Next interview" value={kpis.next} sub={kpis.nextSub} />
        <ListKpi i={1} label="Done this week" value={kpis.done} sub={`${kpis.doneTotal} done in total`} />
        <ListKpi i={2} label="Day streak" value={kpis.streak} sub={kpis.streakSub} />
        <ListKpi i={3} label="Active plans" value={kpis.active} sub={`${kpis.completed} completed`} />
      </div>
      <div className="flex flex-row items-center gap-3">
        <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7f88]" /><span className={cn(FIELD, "pl-10 text-[#5c6068]")}>Search by role or company</span></div>
        <div className="flex rounded-full bg-white/[0.035] p-0.5 ring-1 ring-inset ring-white/[0.06]">
          {[["All", plans.length], ["Active", plans.length], ["Completed", 0]].map(([l, n], i) => (
            <span key={l} className={cn("h-8 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-medium leading-8", i === 0 ? "bg-white/[0.1] text-white" : "text-[#8a8f98]")}>{l} <span className="tabular-nums opacity-60">{n}</span></span>
          ))}
        </div>
        <span className={cn(BTN_SECONDARY, "!h-9 justify-between !text-[12.5px]")}><span className="flex items-center gap-1.5"><Filter className="!h-3.5 !w-3.5" /> Latest First</span><ChevronDown className="!h-3.5 !w-3.5" /></span>
      </div>
      <div className={cn(GLASS, "divide-y divide-white/[0.06] overflow-hidden")}>
        <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_150px_40px] gap-5 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a7f88]">
          <span>Plan</span><span>Progress</span><span>Interview</span><span />
        </div>
        {plans.map((p, i) => <PlanRow key={p.role} p={p} cam={i === 0 ? "planrow" : undefined} />)}
      </div>
    </div>
  );
}

// ── One plan ───────────────────────────────────────────────────────────────
function ProgressRing({ pct }: { pct: number }) {
  const R = 18, SIZE = 44, CIRC = 2 * Math.PI * R;
  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90" aria-hidden>
      <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
      <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={pct === 100 ? "#10b981" : "#6e79d6"} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - pct / 100)} style={{ transition: "stroke-dashoffset 0.5s ease-out" }} />
    </svg>
  );
}

/** PageHeader with the plan's date, days left and tasks as its description, and the progress ring. */
function PlanHeader({ title, date, left, done, total }: { title: string; date: string; left: string; done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <header data-cam="planhead" className="mb-6">
      <ol className="-ml-1.5 mb-2.5 flex items-center gap-0.5 text-[12.5px] leading-none">
        <li className="inline-flex h-7 items-center gap-1.5 px-1.5 text-[#7a7f88]"><Home className="h-3.5 w-3.5" />Home</li>
        <li className="inline-flex items-center gap-0.5"><ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" /><span className="inline-flex h-7 items-center px-1.5 text-[#7a7f88]">Planner</span></li>
        <li className="inline-flex items-center gap-0.5"><ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" /><span className="inline-flex h-7 items-center px-1.5 text-[#d0d3d8]">{title}</span></li>
      </ol>
      <div className="flex items-end gap-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/[0.08] bg-[#0f1011] text-[#6e79d6]", APP_GLASS)}><Calendar className="h-[18px] w-[18px]" strokeWidth={1.75} /></div>
          <div className="min-w-0">
            <h1 className={cn("truncate text-[24px] font-semibold leading-tight tracking-[-0.024em] text-[#f7f8f8]", DISPLAY)}>{title}</h1>
            <p className="mt-1 text-[13px] leading-snug text-[#8a8f98]">
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{date}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{left}</span>
                <span className="inline-flex items-center gap-1.5"><Target className="h-3.5 w-3.5" /><span className="tabular-nums">{done}/{total}</span> tasks</span>
              </span>
            </p>
          </div>
        </div>
        <div data-cam="ring" className="flex flex-shrink-0 items-center gap-3">
          <div className="text-right">
            <p className="text-xl font-semibold leading-none tabular-nums text-white">{pct}%</p>
            <p className="mt-1 text-xs text-slate-400">Complete</p>
          </div>
          <ProgressRing pct={pct} />
        </div>
      </div>
    </header>
  );
}

const TABS: { label: string; icon: LucideIcon }[] = [
  { label: "Overview", icon: Calendar }, { label: "Tasks", icon: Target }, { label: "Analytics", icon: TrendingUp }, { label: "AI Coach", icon: MessageSquare },
];

export type Readiness = {
  score: number; level: "Just Beginning" | "Getting Started" | "Building Up" | "Almost Ready" | "Interview Ready"; recommendation: string;
  cats: { tasks: [number, string]; quiz: [number, string]; interviews: [number, string]; consistency: [number, string] };
  strong: string[]; weak: string[];
};
const LEVEL: Record<Readiness["level"], { color: string; bg: string; border: string }> = {
  "Interview Ready": { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  "Almost Ready": { color: "text-[#a9b0f7]", bg: "bg-[rgba(94,106,210,0.12)]", border: "border-[rgba(110,121,214,0.40)]" },
  "Building Up": { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
  "Getting Started": { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
  "Just Beginning": { color: "text-slate-400", bg: "bg-slate-500/10", border: "border-slate-500/20" },
};
// The app builds these class names from the accent name; written out here.
const CATS = [
  { key: "tasks", icon: Target, label: "Tasks", weight: 40, box: "bg-indigo-500/[0.08] border-indigo-500/20", ico: "text-indigo-400", bar: "bg-indigo-500" },
  { key: "quiz", icon: Brain, label: "Quiz", weight: 25, box: "bg-violet-500/[0.08] border-violet-500/20", ico: "text-violet-400", bar: "bg-violet-500" },
  { key: "interviews", icon: MessageSquare, label: "Interviews", weight: 20, box: "bg-blue-500/[0.08] border-blue-500/20", ico: "text-blue-400", bar: "bg-blue-500" },
  { key: "consistency", icon: Flame, label: "Consistency", weight: 15, box: "bg-orange-500/[0.08] border-orange-500/20", ico: "text-orange-400", bar: "bg-orange-500" },
] as const;

/** ReadinessScore. `live` grows the bars in. */
export function ReadinessScore({ r, live }: { r: Readiness; live: boolean }) {
  const cfg = LEVEL[r.level];
  const grow = (d: number) => ({ initial: live ? { scaleX: 0 } : false, animate: { scaleX: 1 }, transition: { duration: 0.9, delay: live ? d : 0, ease: EASE } } as const);
  return (
    <div className="space-y-3">
      <div data-cam="readiness" className={cn(GLASS, "p-5")}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl border", cfg.bg, cfg.border)}><TrendingUp className={cn("h-5 w-5", cfg.color)} /></div>
            <div><p className="text-sm font-bold text-white">Readiness Score</p><p className={cn("text-xs font-medium", cfg.color)}>{r.level}</p></div>
          </div>
          <div className="text-right"><p className={cn("text-3xl font-bold tabular-nums", cfg.color)}>{r.score}</p><p className="text-[11px] text-slate-500">/ 100</p></div>
        </div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/[0.05]">
          <motion.div className="h-full origin-left rounded-full" style={{ width: `${r.score}%`, background: r.score >= 70 ? "#10b981" : r.score >= 40 ? "#6e79d6" : "#f59e0b" }} {...grow(0.4)} />
        </div>
        <p className="text-xs leading-relaxed text-slate-400">{r.recommendation}</p>
      </div>
      <div data-cam="readiness-cats" className="grid grid-cols-2 gap-3">
        {CATS.map((c, i) => {
          const [score, detail] = r.cats[c.key];
          const I = c.icon;
          return (
            <div key={c.key} className={cn(GLASS, "p-4")}>
              <div className="mb-2 flex items-center justify-between">
                <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg border", c.box)}><I className={cn("h-3.5 w-3.5", c.ico)} /></div>
                <span className="text-lg font-bold tabular-nums text-white">{score}%</span>
              </div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-widest text-slate-400">{c.label} <span className="text-slate-500">({c.weight}%)</span></p>
              <div className="mb-1.5 h-1 overflow-hidden rounded-full bg-white/[0.05]"><motion.div className={cn("h-full origin-left rounded-full", c.bar)} style={{ width: `${score}%` }} {...grow(0.5 + i * 0.08)} /></div>
              <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500">{detail}</p>
            </div>
          );
        })}
      </div>
      {(r.strong.length > 0 || r.weak.length > 0) && (
        <div className={cn(GLASS, "p-4")}>
          <div className="flex gap-4">
            {r.strong.length > 0 && (
              <div className="flex-1">
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Strong</p>
                <div className="flex flex-wrap gap-1.5">{r.strong.map(a => <span key={a} className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] capitalize text-emerald-400">{a}</span>)}</div>
              </div>
            )}
            {r.weak.length > 0 && (
              <div className="flex-1">
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-amber-400"><AlertTriangle className="h-3 w-3" /> Needs work</p>
                <div className="flex flex-wrap gap-1.5">{r.weak.map(a => <span key={a} className="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[11px] capitalize text-amber-400">{a}</span>)}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** lucide's Youtube icon, which the app uses; this lucide version dropped brand icons. */
function Youtube({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}
const RES_ICON = { youtube: Youtube, leetcode: Code, article: FileText } as const;
const RES_BOX = { youtube: "bg-red-500/10 border-red-500/20", leetcode: "bg-orange-500/10 border-orange-500/20", article: "bg-blue-500/10 border-blue-500/20" } as const;
const PRIORITY = { high: "bg-red-500/10 border-red-500/20 text-red-400", medium: "bg-amber-500/10 border-amber-500/20 text-amber-400", low: "bg-slate-500/10 border-slate-700 text-slate-400" } as const;

/** DayView: one day of the plan, collapsed or open. `cam` prefixes its targets. */
export function DayView({ d, open, cam }: { d: Day; open?: boolean; cam?: string }) {
  const done = d.tasks.filter(t => t.done).length;
  const progress = d.tasks.length ? Math.round((done / d.tasks.length) * 100) : 0;
  const c = (n: string) => (cam ? `${cam}${n}` : undefined);
  return (
    <div data-cam={c("day")} className="rounded-2xl border border-white/[0.08] bg-white/[0.024]">
      <div data-cam={c("head")} className="rounded-t-2xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-inset ring-white/[0.08]">
                <div className="text-center"><span className="block text-xs text-blue-200">Day</span><span className="block text-xl font-semibold text-white">{d.day}</span></div>
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-lg font-semibold text-white">{d.focus}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-400"><Clock className="h-4 w-4" /><span>{d.date}</span><span>•</span><span>{d.hours}h</span></div>
              </div>
            </div>
            <div data-cam={c("topics")} className="mb-4 flex flex-wrap gap-2">
              {d.topics.slice(0, 4).map(t => <span key={t} className="rounded border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-400">{t}</span>)}
              {d.topics.length > 4 && <span className="rounded border border-white/[0.08] bg-white/[0.042] px-2 py-1 text-xs text-slate-400">+{d.topics.length - 4}</span>}
            </div>
            <div className="flex items-center gap-4">
              <div className="h-2 flex-1 overflow-hidden rounded-full border border-white/[0.08] bg-white/[0.042]"><div className="h-full bg-[#6e79d6] transition-all duration-500" style={{ width: `${progress}%` }} /></div>
              <div className="flex items-center gap-2"><span className="text-sm font-medium tabular-nums text-white">{done}/{d.tasks.length}</span>{progress === 100 && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}</div>
            </div>
          </div>
          <span data-cam={c("toggle")} className="ml-4 rounded-lg border border-white/[0.08] p-2">{open ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}</span>
        </div>
      </div>
      {open && (
        <div className="space-y-6 border-t border-white/[0.08] bg-white/[0.025] p-6">
          <div data-cam={c("tasks")}>
            <h4 className="mb-4 flex items-center gap-2 text-sm font-medium text-white"><span className="flex h-6 w-6 items-center justify-center rounded border border-blue-500/20 bg-blue-500/10"><Target className="h-3 w-3 text-blue-400" /></span>Tasks</h4>
            <div className="space-y-3">
              {d.tasks.map((t, i) => (
                <div key={t.title} data-cam={c(`task${i}`)} className="flex items-start gap-3 rounded-lg border border-white/[0.08] bg-white/[0.042] p-4">
                  <span data-cam={c(`check${i}`)} className="mt-1 flex-shrink-0">{t.done ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <Circle className="h-5 w-5 text-slate-500" />}</span>
                  <div className="flex-1">
                    <p className={cn("mb-1 text-sm font-medium transition-colors duration-300", t.done ? "text-slate-500 line-through" : "text-white")}>{t.title}</p>
                    <p className="mb-2 text-sm text-slate-400">{t.description}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("rounded border px-2 py-0.5 text-xs font-medium", PRIORITY[t.priority])}>{t.priority}</span>
                      <span className="flex items-center rounded border border-white/[0.08] bg-white/[0.06] px-2 py-0.5 text-xs text-slate-400"><Clock className="mr-1 h-3 w-3" />{t.minutes}m</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {d.resources && d.resources.length > 0 && (
            <div data-cam={c("resources")}>
              <h4 className="mb-4 flex items-center gap-2 text-sm font-medium text-white"><span className="flex h-6 w-6 items-center justify-center rounded border border-[rgba(110,121,214,0.40)] bg-[rgba(94,106,210,0.12)]"><FileText className="h-3 w-3 text-[#a9b0f7]" /></span>Resources</h4>
              <div className="space-y-2">
                {d.resources.map(r => {
                  const I = RES_ICON[r.type];
                  return (
                    <div key={r.title} className="flex items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.042] p-3">
                      <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg border", RES_BOX[r.type])}><I className="h-4 w-4 text-white" /></div>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{r.title}</p>{r.duration && <p className="text-xs text-slate-400">{r.duration}</p>}</div>
                      <ExternalLink className="h-4 w-4 flex-shrink-0 text-slate-400" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {d.behavioral && (
            <div data-cam={c("behavioral")} className="rounded-xl border border-[rgba(110,121,214,0.40)] bg-white/[0.042] p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-[rgba(110,121,214,0.40)] bg-[rgba(94,106,210,0.12)]"><MessageSquare className="h-5 w-5 text-[#a9b0f7]" /></div>
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2"><h5 className="text-sm font-medium text-white">Behavioral Interview</h5><span className="rounded border border-[rgba(110,121,214,0.40)] bg-[rgba(94,106,210,0.12)] px-2 py-0.5 text-xs text-[#a9b0f7]">{d.behavioral.framework}</span></div>
                  <p className="mb-1 text-sm font-medium text-[#a9b0f7]">{d.behavioral.topic}</p>
                  <p className="mb-3 text-sm italic text-slate-400">&quot;{d.behavioral.question}&quot;</p>
                  <div className="space-y-2">{d.behavioral.tips.map(tip => <div key={tip} className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#a9b0f7]" /><span className="text-sm text-slate-400">{tip}</span></div>)}</div>
                </div>
              </div>
            </div>
          )}
          {d.tip && (
            <div className="rounded-xl border border-blue-500/20 bg-white/[0.042] p-5">
              <div className="flex items-start gap-3"><Lightbulb className="mt-1 h-5 w-5 flex-shrink-0 text-blue-400" /><div><h5 className="mb-2 text-sm font-medium text-white">Communication Tip</h5><p className="text-sm text-slate-400">{d.tip}</p></div></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * The plan page on its Overview tab. `scroll` moves the page up by that many
 * pixels (scrolling to the days); with `live` it scrolls at `scrollAt` ms.
 */
export function PlanPage({ plan, readiness, days, live, t, scroll = 0, scrollAt = 0, children }: {
  plan: { title: string; date: string; left: string; done: number; total: number }; readiness: Readiness; days: ReactNode;
  live: boolean; t: number; scroll?: number; scrollAt?: number; children?: ReactNode;
}) {
  const scrolled = !live || t >= scrollAt;
  const pct = plan.total ? Math.round((plan.done / plan.total) * 100) : 0;
  return (
    <motion.div className="space-y-4" initial={false} animate={{ marginTop: scrolled ? -scroll : 0 }} transition={{ duration: live ? 1 : 0, ease: [0.62, 0, 0.18, 1] }}>
      <PlanHeader {...plan} />
      <div className={cn(GLASS, "flex items-center gap-1 p-1.5")}>
        {TABS.map(({ label, icon: I }, i) => (
          <span key={label} className={cn("flex h-10 min-w-fit flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[13px] font-medium",
            i === 0 ? "bg-white/[0.08] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" : "text-slate-400")}><I className="h-4 w-4" />{label}</span>
        ))}
      </div>
      <div className="space-y-3">
        <ReadinessScore r={readiness} live={live} />
        {days}
      </div>
      {children}
      <div className={cn(GLASS, "p-4")}>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[13px] text-slate-400"><span className="font-medium text-white">Final quiz</span> unlocks when every task is done</p>
          <span className="text-[13px] font-medium tabular-nums text-white">{plan.done}/{plan.total}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-[#6e79d6] transition-all duration-500" style={{ width: `${pct}%` }} /></div>
      </div>
    </motion.div>
  );
}
