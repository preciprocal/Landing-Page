"use client";
// More of the Job Tracker, for the tracker and planner films: the page with
// the KPI strip as TrackerKpis.tsx renders it (the waiting KPI as a toggle,
// only the stages that have cards), the count line over the grid, the
// "Upcoming interviews" strip (components/calendar/UpcomingInterviews.tsx),
// the "Update from email" panel (components/outcomes/InboundEmailPanel.tsx),
// and the "Create Prep Plan" modal and its loading card from
// app/(root)/job-tracker/page.tsx. Copied from Dashboard origin/main,
// 2026-12-01. Cards are screens/tracker.tsx AppCard.
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Briefcase, Play, Shield, Plus, Search, Filter, ChevronDown, SlidersHorizontal, CalendarClock, Mic, Inbox, Copy, RotateCcw,
  CalendarPlus, X, Sparkles, Loader2, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PILL, BTN_PRIMARY, BTN_SECONDARY, DISPLAY, FIELD, GLASS, InfoI, PageHeader, type Kpi } from "../app-ui";
import { STATUS, type Status } from "./tracker";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;
const PIPELINE: Status[] = ["Wishlist", "Applied", "Phone Screen", "Technical", "Final Round", "Offer"];

/** TrackerKpis: four figures, the last a button that filters to applications waiting over a week. */
export function TrackerKpiStrip({ items, active }: { items: Kpi[]; active?: number }) {
  return (
    <div data-cam="kpis" className={cn(GLASS, "grid grid-cols-4 overflow-hidden")}>
      {items.map((k, i) => {
        const I = k.icon;
        return (
          <div key={k.label} data-cam={`kpi${i}`} className={cn("block border-white/[0.08] p-5 text-left transition-colors duration-300", i > 0 && "border-l", active === i && "bg-white/[0.035]")}>
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[12px] text-[#8a8f98]"><I className="h-3.5 w-3.5 text-[#7a7f88]" />{k.label}</p>
              <InfoI />
            </div>
            <div className="mt-2.5 flex items-end gap-2">
              <p className={cn("text-[26px] font-semibold leading-none tabular-nums tracking-[-0.02em]", DISPLAY,
                k.tone === "indigo" ? "text-indigo-200" : k.tone === "amber" ? "text-amber-200" : "text-white")}>{k.value}</p>
              {k.trend && <span className={cn("mb-0.5 inline-flex items-center text-[11.5px] font-medium tabular-nums", k.trend.up ? "text-emerald-400" : "text-rose-400")}>{k.trend.up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}{k.trend.text}</span>}
            </div>
            <p className="mt-1.5 truncate text-[12px] text-[#7a7f88]">{k.sub}</p>
          </div>
        );
      })}
    </div>
  );
}

/** The pipeline bar under the KPIs: only stages with cards get a chip. */
export function StagePipeline({ counts }: { counts: Partial<Record<Status, number>> }) {
  const stages = PIPELINE.filter(s => counts[s]);
  const total = stages.reduce((n, s) => n + (counts[s] ?? 0), 0) || 1;
  return (
    <div className="flex items-center gap-2.5 px-0.5"><div data-cam="pipeline" className="inline-flex items-center gap-2.5">
      <div className="flex h-2 w-64 flex-shrink-0 overflow-hidden rounded-full bg-white/[0.05]">
        {stages.map(s => <span key={s} className={cn(STATUS[s].dot, "transition-[width] duration-500")} style={{ width: `${((counts[s] ?? 0) / total) * 100}%` }} />)}
      </div>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        {stages.map(s => (
          <span key={s} className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] text-[#8a8f98]">
            <span className={cn("h-1.5 w-1.5 rounded-full", STATUS[s].dot)} />{s}<span className="tabular-nums text-[#d0d3d8]">{counts[s]}</span>
          </span>
        ))}
      </div>
    </div></div>
  );
}

/**
 * The whole tracker page. `scroll` moves the page up by that many pixels (the
 * page scrolling to its cards); with `live` it scrolls at `scrollAt` ms.
 */
export function TrackerBoard({ kpis, activeKpi, counts, panels, total, count, jobs, modal, scroll = 0, scrollAt = 0, t, live }: {
  kpis: Kpi[]; activeKpi?: number; counts: Partial<Record<Status, number>>; panels?: ReactNode; total: number; count: ReactNode; jobs: ReactNode;
  modal?: ReactNode; scroll?: number; scrollAt?: number; t: number; live: boolean;
}) {
  const scrolled = !live || t >= scrollAt;
  return (
    <div className="relative h-full">
      <motion.div className="space-y-4 pt-4" initial={false} animate={{ marginTop: scrolled ? -scroll : 0 }} transition={{ duration: live ? 1 : 0, ease: [0.62, 0, 0.18, 1] }}>
        <PageHeader icon={Briefcase} title="Job Tracker" sub="Every application from wishlist to offer" crumbs={["Job Tracker"]} actions={<>
          <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
          <span className={BTN_PILL}><Shield />Unlimited</span>
          <span className={BTN_PRIMARY}><Plus />Add Application</span>
        </>} />
        <div className="space-y-3">
          <TrackerKpiStrip items={kpis} active={activeKpi} />
          <StagePipeline counts={counts} />
        </div>
        {panels}
        <div className="flex flex-row gap-2.5">
          <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" /><span className={cn(FIELD, "pl-10 text-[#5c6068]")}>Search by company, role, or location…</span></div>
          {[{ I: Filter, t: `All (${total})` }, { I: null, t: "All Types" }, { I: SlidersHorizontal, t: "Recent First" }].map(({ I, t: label }) => (
            <span key={label} className="flex h-11 min-w-[130px] items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.04] px-3.5 text-[13px] font-medium text-slate-400">
              {I && <I className="h-3.5 w-3.5" />}<span className="flex-1 truncate text-left">{label}</span><ChevronDown className="h-3.5 w-3.5" />
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-500"><span data-cam="count">{count}</span></p>
        <div className="grid grid-cols-3 items-start gap-4">{jobs}</div>
      </motion.div>
      {modal}
    </div>
  );
}

/** UpcomingInterviews: the next 14 days of scheduled interviews. */
export function UpcomingInterviews({ items }: { items: { day: string; time: string; title: string; stage: string }[] }) {
  return (
    <section data-cam="upcoming" className={cn(GLASS, "p-4")}>
      <div className="mb-3 flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-indigo-300" />
        <h2 className="text-sm font-semibold text-white">Upcoming interviews</h2>
        <span className="text-xs text-slate-400">next 14 days</span>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {items.map(s => (
          <li key={s.title} data-cam="upcoming-row" className="flex min-w-0 items-center gap-3 rounded-[10px] border border-white/[0.08] bg-[#0d0e10] px-3 py-2.5">
            <span className="w-[72px] flex-shrink-0 text-left">
              <span className="block text-xs font-semibold text-indigo-300">{s.day}</span>
              <span className="block text-xs tabular-nums text-slate-300">{s.time}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-white">{s.title}</span>
              <span className="block text-xs text-slate-400">{s.stage}</span>
            </span>
            <span data-cam="prepare" className="inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded-[10px] bg-[#f7f8f8] px-3 text-xs font-semibold text-[#08090a]"><Mic className="h-3.5 w-3.5" /> Prepare</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type InboundItem = { title: string; desc: string; evidence?: string; undo?: boolean };

/** InboundEmailPanel, open: the private address, its buttons, and what each forwarded email did. */
export function InboundEmailPanel({ address, items, show }: { address: string; items: InboundItem[]; show: boolean }) {
  const pill = BTN_PILL;
  return (
    <section data-cam="inbound" className={cn(GLASS, "p-4")}>
      <div className="flex w-full items-start justify-between gap-3 text-left">
        <div className="flex min-w-0 items-start gap-3">
          <Inbox className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white">Update from email</h2>
            <p className="mt-0.5 text-xs text-slate-400">Forward recruiter emails to your private address and the tracker moves the card for you.</p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 rotate-180 text-slate-400" />
      </div>
      <div className="mt-3 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <code data-cam="address" className="break-all rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 font-mono text-xs text-slate-200">{address}</code>
          <span className={pill}><Copy />Copy</span>
          <span className={pill}><RotateCcw />New address</span>
          <span className={pill}>How to set it up</span>
        </div>
        <div className="relative min-h-[64px]">
          <AnimatePresence initial={false} mode="wait">
            {show ? (
              <motion.ul key="list" className="space-y-2" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                {items.map(e => (
                  <li key={e.title} data-cam="inbound-row" className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs text-slate-200">{e.title}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{e.desc}</p>
                        {e.evidence && <p className="mt-0.5 line-clamp-2 text-xs italic text-slate-500">&ldquo;{e.evidence}&rdquo;</p>}
                      </div>
                      {e.undo && <span data-cam="undo" className={cn(pill, "shrink-0")}>Undo</span>}
                    </div>
                  </li>
                ))}
              </motion.ul>
            ) : (
              <motion.p key="none" className="text-xs text-slate-400" exit={{ opacity: 0, transition: { duration: 0.15 } }}>Nothing forwarded yet.</motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

const PRESETS = ["3 days", "1 week", "2 weeks", "3 weeks", "1 month"];

/**
 * CreatePlanModal and the loading card after "Generate Plan". The app draws
 * them over the whole window (fixed); here they cover the page area.
 */
export function CreatePlanModal({ role, company, selected = "1 week", hover, phase }: { role: string; company: string; selected?: string; hover?: string; phase: "pick" | "generating" }) {
  const tile = (on: boolean, hv: boolean) => cn("rounded-xl border py-2.5 text-center text-xs font-semibold transition-colors duration-200",
    on ? "border-white/[0.16] bg-white/[0.1] text-white" : hv ? "border-white/[0.14] bg-white/[0.03] text-white" : "border-white/[0.07] bg-white/[0.03] text-slate-400");
  return (
    <div className="absolute -inset-6 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/85" />
      <AnimatePresence mode="wait" initial={false}>
        {phase === "pick" ? (
          <motion.div key="pick" data-cam="planmodal" className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/[0.09] bg-[#151618] shadow-[0_32px_64px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18 } }} transition={{ duration: 0.3, ease: EASE }}>
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]"><CalendarPlus className="h-4 w-4 text-[#d0d3d8]" /></div>
                <div><p className="text-sm font-bold text-white">Create Prep Plan</p><p className="max-w-[180px] truncate text-xs text-slate-400">{role} @ {company}</p></div>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400"><X className="h-4 w-4" /></span>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-xs leading-relaxed text-slate-400">When is your interview? We&apos;ll build a day-by-day plan to get you ready.</p>
              <div data-cam="presets" className="grid grid-cols-3 gap-2">
                {PRESETS.map(p => <span key={p} data-cam={`preset-${p.replace(" ", "")}`} className={tile(selected === p, hover === p)}>{p}</span>)}
                <span className={tile(selected === "Custom", hover === "Custom")}>Custom</span>
              </div>
              <div className="flex gap-2 pt-1">
                <span data-cam="generate" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#f7f8f8] py-2.5 text-sm font-semibold text-[#08090a]"><Sparkles className="h-4 w-4" /> Generate Plan</span>
                <span className="rounded-xl border border-white/[0.07] bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-300">Cancel</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="gen" data-cam="generating" className={cn(GLASS, "relative p-8 text-center")}
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, ease: EASE }}>
            <div className="relative mx-auto mb-4 h-12 w-12"><Loader2 className="h-12 w-12 animate-spin text-[#a9b0f7]" /><Sparkles className="absolute inset-0 m-auto h-4 w-4 text-[#a9b0f7]" /></div>
            <p className="mb-1 text-sm font-bold text-white">Generating your prep plan…</p><p className="text-xs text-slate-400">Building your personalised prep roadmap</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
