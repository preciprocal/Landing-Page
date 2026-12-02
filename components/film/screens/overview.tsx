"use client";
// The Overview home as the app renders it: app/page.tsx and
// components/overview/Sections.tsx, VisaTimelineCard.tsx (Dashboard origin/main).
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Plus, Search, Send, Briefcase, CalendarClock, BellRing, Pencil, ShieldCheck, AlertTriangle, ArrowRight, ChevronRight,
  MailQuestion, Bookmark, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, DISPLAY, GLASS, InfoI, KpiStrip, type Kpi } from "../app-ui";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

export function Greeting({ date, name, summary }: { date: string; name: string; summary: string }) {
  return (
    <section className="px-1 pb-2">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-slate-500">{date}</p>
          <h1 className={cn("mt-1 text-[28px] font-semibold tracking-[-0.024em] text-white", DISPLAY)}>Good morning, {name}</h1>
          <p className="mt-1 min-h-[20px] text-[13px] text-slate-400">{summary}</p>
        </div>
        <div className="flex flex-shrink-0 gap-2">
          <span className={BTN_SECONDARY}><Plus />Track a job</span>
          <span className={BTN_PRIMARY}><Search />Find jobs</span>
        </div>
      </div>
    </section>
  );
}

export const overviewKpis = (o: { applied: number; prev: number; inProgress: number; interviewing: number; interviews: number; next?: string; followUps: number }): Kpi[] => [
  { icon: Send, label: "Applied this week", value: o.applied, trend: o.applied !== o.prev ? { text: `${o.applied > o.prev ? "+" : ""}${o.applied - o.prev}`, up: o.applied > o.prev } : null, sub: `${o.prev} the week before` },
  { icon: Briefcase, label: "In progress", value: o.inProgress, sub: o.interviewing ? `${o.interviewing} interviewing` : "None interviewing yet" },
  { icon: CalendarClock, label: "Interviews, next 7 days", value: o.interviews, tone: o.interviews ? "indigo" : undefined, sub: o.interviews ? `Next ${o.next}` : "None scheduled" },
  { icon: BellRing, label: "Follow-ups due", value: o.followUps, tone: o.followUps ? "amber" : undefined, sub: o.followUps ? "Contacts to reach out to today" : "Add contacts to get reminders" },
];
export { KpiStrip };

export type Visa = {
  months: number; days: number; daysLeft: number; start: string; ends: string; todayPct: number;
  unemploymentLeft: number; unemploymentTotal: 90 | 150; endingSoon?: boolean;
};

/** VisaTimelineCard, OPT only. `live` grows the bars in. */
export function WorkAuthorization({ v, live }: { v: Visa; live: boolean }) {
  const used = v.unemploymentTotal - v.unemploymentLeft;
  const pct = (used / v.unemploymentTotal) * 100;
  const bar = pct >= 80 ? "bg-rose-400" : pct >= 50 ? "bg-amber-400" : "bg-emerald-400";
  return (
    <section data-cam="visa" className={cn(GLASS, "overflow-hidden")}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className={cn("flex items-center gap-2 text-[14px] font-semibold text-white", DISPLAY)}><CalendarClock className="h-4 w-4 text-[#6e79d6]" />Work authorization<InfoI /></h2>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] text-[#8a8f98]"><Pencil className="h-3.5 w-3.5" /> Edit dates</span>
      </div>
      <div className="grid grid-cols-[220px_1fr] gap-5 px-5 pb-5 pt-3">
        <div>
          <p className={cn("font-semibold leading-none tracking-[-0.03em] tabular-nums", DISPLAY, v.endingSoon ? "text-amber-300" : "text-white")}>
            <span className="text-[34px]">{v.months}</span><span className="ml-1 mr-2.5 text-[15px] font-medium text-[#8a8f98]">months</span>
            <span className="text-[34px]">{v.days}</span><span className="ml-1 text-[15px] font-medium text-[#8a8f98]">days</span>
          </p>
          <p className="mt-1.5 text-[12.5px] text-[#8a8f98]"><span className="tabular-nums text-[#d0d3d8]">{v.daysLeft}</span> days left on OPT, ends {v.ends}</p>
        </div>
        <div className="min-w-0 space-y-4">
          <div>
            <div className="relative h-7 overflow-hidden rounded-lg bg-white/[0.04]">
              <motion.div className="absolute bottom-1 left-0 top-1 flex origin-left items-center rounded-md bg-indigo-400 px-2 opacity-80" style={{ width: "100%" }}
                initial={live ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: live ? 0.5 : 0, ease: EASE }}>
                <span className="text-[10.5px] font-semibold text-[#08090a]">OPT</span>
              </motion.div>
              <div className="absolute bottom-0 top-0 w-[2px] bg-white shadow-[0_0_0_3px_rgba(255,255,255,0.15)]" style={{ left: `${v.todayPct}%` }} />
            </div>
            <div className="relative mt-1.5 h-4 text-[11px] tabular-nums text-[#7a7f88]">
              <span className="absolute left-0">{v.start}</span>
              <span className="absolute -translate-x-1/2 font-medium text-white" style={{ left: `${v.todayPct}%` }}>Today</span>
              <span className="absolute right-0">{v.ends}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div data-cam="unemp" className="rounded-xl bg-white/[0.02] px-3.5 py-3 ring-1 ring-inset ring-white/[0.06]">
              <p className="flex items-center gap-1.5 text-[12px] text-[#8a8f98]">Unemployment days<InfoI /></p>
              <p className="mt-1 text-[13px] text-white"><span className="font-semibold tabular-nums">{v.unemploymentLeft}</span> of {v.unemploymentTotal} left</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div className={cn("h-full origin-left rounded-full", bar)} style={{ width: `${pct}%` }}
                  initial={live ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: live ? 0.7 : 0, ease: EASE }} />
              </div>
            </div>
            {v.endingSoon ? (
              <div className="flex gap-2.5 rounded-xl bg-amber-400/[0.05] px-3.5 py-3 ring-1 ring-inset ring-amber-400/20">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                <p className="text-[12.5px] leading-relaxed text-[#8a8f98]">If you qualify, the STEM OPT extension can be filed up to 90 days before your OPT ends. Talk to your DSO about timing.</p>
              </div>
            ) : (
              <div className="flex gap-2.5 rounded-xl bg-white/[0.02] px-3.5 py-3 ring-1 ring-inset ring-white/[0.06]">
                <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-300" />
                <p className="text-[12.5px] leading-relaxed text-[#8a8f98]">Covered through {v.ends} on the dates you entered.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

type Row = { icon: LucideIcon; tone: "indigo" | "amber" | "emerald" | "slate"; title: string; sub: string };
const TONE = {
  indigo: "bg-[rgba(94,106,210,0.12)] border-[rgba(110,121,214,0.40)] text-indigo-200",
  amber: "bg-amber-500/10 border-amber-500/20 text-amber-300",
  emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-300",
  slate: "bg-white/[0.03] border-white/[0.08] text-slate-300",
};
export const UP_NEXT_ICONS = { MailQuestion, Bookmark, BellRing, CalendarClock };

/** The Joined row: "Your pipeline" (two thirds) and "Up next" (one third). */
export function PipelineAndUpNext({ stages, rates, weeks, rows }: {
  stages: { label: string; n: number; cls: string }[]; rates: { response: string; interview: string }; weeks: number[]; rows: Row[];
}) {
  const max = Math.max(1, ...stages.map(s => s.n));
  const wmax = Math.max(1, ...weeks);
  return (
    <div className={cn(GLASS, "grid grid-cols-3 overflow-hidden")}>
      <section className="col-span-2 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className={cn("flex items-center gap-1.5 text-[14px] font-semibold text-white", DISPLAY)}>Your pipeline<InfoI /></h2>
          <span className="flex items-center text-[12.5px] font-medium text-indigo-300">Open tracker<ChevronRight className="h-3.5 w-3.5" /></span>
        </div>
        <div className="space-y-2.5">
          {stages.map(s => (
            <div key={s.label} className="grid grid-cols-[96px_1fr_40px] items-center gap-3">
              <span className="text-[12.5px] text-[#8a8f98]">{s.label}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-white/[0.04]"><span className={cn("block h-full rounded-full", s.cls)} style={{ width: `${(s.n / max) * 100}%` }} /></span>
              <span className="text-right text-[12.5px] tabular-nums text-[#d0d3d8]">{s.n}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 border-t border-white/[0.06] pt-4">
          <div><p className="text-[12px] text-[#8a8f98]">Response rate</p><p className={cn("text-[22px] font-semibold tabular-nums text-white", DISPLAY)}>{rates.response}</p></div>
          <div><p className="text-[12px] text-[#8a8f98]">Interview rate</p><p className={cn("text-[22px] font-semibold tabular-nums text-white", DISPLAY)}>{rates.interview}</p></div>
          <div>
            <p className="text-[12px] text-[#8a8f98]">Applications per week</p>
            <div className="mt-1 flex h-10 items-end gap-1">
              {weeks.map((w, i) => <span key={i} className={cn("flex-1 rounded-sm", i === weeks.length - 1 ? "bg-indigo-400" : "bg-indigo-500/35")} style={{ height: `${Math.max(8, (w / wmax) * 100)}%` }} />)}
            </div>
          </div>
        </div>
      </section>
      <section data-cam="upnext" className="h-full border-l border-white/[0.08] p-5">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className={cn("flex items-center gap-1.5 text-[14px] font-semibold text-white", DISPLAY)}>Up next<InfoI /></h2></div>
        <ul className="space-y-1.5">
          {rows.map(r => {
            const I = r.icon;
            return (
              <li key={r.title} className="-mx-2.5 flex items-center gap-3 rounded-xl px-2.5 py-2.5">
                <span className={cn("flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border", TONE[r.tone])}><I className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium text-white">{r.title}</span><span className="block truncate text-[12px] text-slate-400">{r.sub}</span></span>
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-slate-600" />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className="space-y-4 pt-4">{children}</div>;
}
