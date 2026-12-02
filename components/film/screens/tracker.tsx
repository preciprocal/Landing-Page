"use client";
// The Job Tracker as the app renders it: app/(root)/job-tracker/page.tsx
// (StatusBadge, EverifyBadge, H1bBadge, AppCard, filters), TrackerKpis.tsx,
// CompanyLogo.tsx and InterviewScheduleRow.tsx on Dashboard origin/main.
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Briefcase, Play, Shield, Plus, Search, Filter, ChevronDown, SlidersHorizontal, MapPin, Globe, Laptop, Building2, Calendar, DollarSign,
  ShieldCheck, Landmark, Send, UserSearch, CalendarPlus, Clock, Pencil, Mic, CheckCircle2, ExternalLink, Edit3, Trash2,
  MessageSquareReply, CalendarClock, Hourglass,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PILL, BTN_PRIMARY, BTN_SECONDARY, FIELD, GLASS, KpiStrip, PageHeader, type Kpi } from "../app-ui";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

export type Status = "Wishlist" | "Applied" | "Phone Screen" | "Technical" | "Final Round" | "Offer" | "Rejected" | "Ghosted" | "Withdrew";
export const STATUS: Record<Status, { text: string; bg: string; border: string; dot: string }> = {
  Wishlist: { text: "text-slate-400", bg: "bg-slate-500/10", border: "border-slate-500/20", dot: "bg-slate-400" },
  Applied: { text: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", dot: "bg-blue-400" },
  "Phone Screen": { text: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20", dot: "bg-violet-400" },
  Technical: { text: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", dot: "bg-indigo-400" },
  "Final Round": { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", dot: "bg-amber-400" },
  Offer: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", dot: "bg-emerald-400" },
  Rejected: { text: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", dot: "bg-red-400" },
  Ghosted: { text: "text-slate-500", bg: "bg-slate-500/10", border: "border-slate-500/20", dot: "bg-slate-500" },
  Withdrew: { text: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20", dot: "bg-orange-400" },
};
const ORDER: Status[] = ["Wishlist", "Applied", "Phone Screen", "Technical", "Final Round", "Offer", "Rejected", "Ghosted", "Withdrew"];

const LOGO_TINTS = ["#5b6cff", "#0ea5e9", "#14b8a6", "#a855f7", "#f59e0b", "#ec4899", "#22c55e", "#f97316"];
function hash(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }

/** CompanyLogo: a real mark on white for Google, otherwise the app's initials fallback. */
export function CompanyLogo({ name, size = 36 }: { name: string; size?: number }) {
  if (name === "Google") return (
    <span className="relative flex items-center justify-center overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.35)] ring-1 ring-inset ring-white/[0.08]" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" style={{ width: size * 0.56, height: size * 0.56 }} aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
        <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
      </svg>
    </span>
  );
  const c = LOGO_TINTS[hash(name) % LOGO_TINTS.length];
  const initials = name.split(/\s+/).filter(w => /[A-Za-z]/.test(w[0] ?? "")).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  return <span className="flex items-center justify-center rounded-xl text-[11px] font-semibold tracking-wide" style={{ width: size, height: size, color: c, background: `${c}1f`, border: `1px solid ${c}40` }}>{initials}</span>;
}

export function StatusBadge({ status, cam }: { status: Status; cam?: string }) {
  const s = STATUS[status];
  return (
    <span data-cam={cam} className="flex items-center gap-1.5">
      <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold", s.text, s.bg, s.border)}>
        <span className={cn("h-1.5 w-1.5 flex-shrink-0 rounded-full", s.dot)} />{status}
      </span>
      <ChevronDown className="h-3 w-3 text-slate-500" />
    </span>
  );
}

/** The open status menu. */
export function StatusMenu({ current, hover }: { current: Status; hover?: Status }) {
  return (
    <div className="absolute left-0 top-full z-50 mt-2 min-w-[175px] rounded-xl border border-white/[0.08] bg-[#151618] py-1 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
      {ORDER.map(s => (
        <span key={s} className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs",
          s === current ? cn(STATUS[s].text, "bg-white/[0.05] font-semibold") : s === hover ? "bg-white/[0.04] text-slate-200" : "text-slate-400")}>
          <span className={cn("h-2 w-2 rounded-full", STATUS[s].dot)} />{s}
          {s === current && <CheckCircle2 className="ml-auto h-3 w-3 opacity-60" />}
        </span>
      ))}
    </div>
  );
}

export type EverifyState = "verified" | "ending" | "ended" | "none";
export function EverifyBadge({ state, until, cam }: { state: EverifyState; until?: string; cam?: string }) {
  const base = "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold";
  const v = {
    verified: ["text-emerald-300 bg-emerald-500/10 border-emerald-500/25", "E-Verified"],
    ending: ["text-amber-300 bg-amber-500/10 border-amber-500/25", `E-Verified until ${until}`],
    ended: ["text-red-300 bg-red-500/10 border-red-500/25", "No longer E-Verified"],
    none: ["text-slate-400 bg-white/[0.03] border-white/[0.08]", "E-Verified: no match found"],
  }[state];
  return <span data-cam={cam} className={cn(base, v[0])}><ShieldCheck className="h-3 w-3" />{v[1]}</span>;
}

export function H1bBadge({ count, year, cam }: { count: number | null; year?: string; cam?: string }) {
  const base = "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold";
  return count === null
    ? <span data-cam={cam} className={cn(base, "border-white/[0.08] bg-white/[0.03] text-slate-400")}><Landmark className="h-3 w-3" />H-1B: none on record</span>
    : <span data-cam={cam} className={cn(base, "border-sky-500/25 bg-sky-500/10 text-sky-300")}><Landmark className="h-3 w-3" />H-1B · {count.toLocaleString("en-US")} in {year}</span>;
}

export type Job = {
  company: string; role: string; location: string; type: "Remote" | "Hybrid" | "Onsite"; when: string; salary?: string;
  everify?: EverifyState; everifyUntil?: string; h1b?: { count: number | null; year?: string };
  status: Status; source: string; notes?: string; interview?: string;
};

/** AppCard. `cam` prefixes the card's camera targets (card, h1b, status, apply, practise). */
export function AppCard({ job, cam, menu, hoverStatus, highlight }: { job: Job; cam?: string; menu?: boolean; hoverStatus?: Status; highlight?: boolean }) {
  const TypeIcon = job.type === "Remote" ? Globe : job.type === "Hybrid" ? Laptop : Building2;
  const c = (n: string) => (cam ? `${cam}${n}` : undefined);
  const interviewing = ["Phone Screen", "Technical", "Final Round"].includes(job.status);
  return (
    <div data-cam={c("card")} className={cn(GLASS, "group relative flex flex-col bg-[#0f1011]", highlight && "border-white/[0.14]")}>
      <div className="flex-1 p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <CompanyLogo name={job.company} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold leading-tight text-white">{job.company}</p>
              <p className="mt-0.5 truncate text-xs text-slate-400">{job.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 opacity-0">
            {[ExternalLink, Edit3, Trash2].map((I, i) => <span key={i} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500"><I className="h-3.5 w-3.5" /></span>)}
          </div>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <span className="flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" /> {job.location}</span>
          <span className="flex items-center gap-1 text-xs text-slate-500"><TypeIcon className="h-3 w-3" /> {job.type}</span>
          <span className="flex items-center gap-1 text-xs text-slate-500"><Calendar className="h-3 w-3" /> {job.when}</span>
          {job.salary && <span className="flex items-center gap-1 text-xs text-slate-500"><DollarSign className="h-3 w-3" /> {job.salary}</span>}
          {job.everify && <EverifyBadge state={job.everify} until={job.everifyUntil} cam={c("everify")} />}
          {job.h1b && <H1bBadge count={job.h1b.count} year={job.h1b.year} cam={c("h1b")} />}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="relative">
            <StatusBadge status={job.status} cam={c("status")} />
            <AnimatePresence>
              {menu && (
                <motion.span className="block" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.18 }}>
                  <StatusMenu current={job.status} hover={hoverStatus} />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <span className="truncate text-xs text-slate-500">{job.source}</span>
        </div>
        {job.notes && <p className="mt-2.5 line-clamp-2 border-t border-white/[0.05] pt-2.5 text-xs leading-relaxed text-slate-500">{job.notes}</p>}
      </div>
      <AnimatePresence initial={false}>
        {interviewing && job.interview && (
          <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} transition={{ duration: 0.4, ease: EASE }}>
            <div className="space-y-2 px-4 pb-2">
              <span className="flex w-full items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0d0e10] px-3 py-2 text-left">
                <Clock className="h-3.5 w-3.5 text-[#8a8f98]" />
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-white">{job.interview}</span>
                <Pencil className="h-3.5 w-3.5 text-slate-400" />
              </span>
              <span data-cam={c("practise")} className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] py-2 text-xs font-semibold text-emerald-300">
                <Mic className="h-3.5 w-3.5" /> Practise this interview
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* The films never show applying from the tracker (owner, 2026-12-01), so a
          Wishlist card has no Apply button here; other stages keep Prep pack. */}
      {job.status !== "Wishlist" && (
        <div className="px-4 pb-2">
          <span data-cam={c("apply")} className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-white/[0.05] text-[12.5px] font-semibold text-[#f7f8f8] ring-1 ring-inset ring-white/[0.09]">
            <Send className="h-3.5 w-3.5" /> Prep pack and follow-up
          </span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 px-4 pb-4">
        <span data-cam={c("contacts")} className="flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium text-[#d0d3d8] ring-1 ring-inset ring-white/[0.07]"><UserSearch className="h-3.5 w-3.5 text-sky-300" /> Find Contacts</span>
        <span data-cam={c("plan")} className="flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium text-[#d0d3d8] ring-1 ring-inset ring-white/[0.07]"><CalendarPlus className="h-3.5 w-3.5 text-emerald-300" /> Create Plan</span>
      </div>
    </div>
  );
}

export const trackerKpis = (o: { applied: number; prev: number; replied: number; sent: number; interviews: number; next?: string; waiting: number }): Kpi[] => [
  { icon: Send, label: "Applied this week", value: o.applied, trend: o.applied !== o.prev ? { text: `${o.applied > o.prev ? "+" : ""}${o.applied - o.prev}`, up: o.applied > o.prev } : null, sub: `${o.prev} the week before` },
  { icon: MessageSquareReply, label: "Response rate", value: `${Math.round((o.replied / o.sent) * 100)}%`, sub: `${o.replied} of ${o.sent} sent got a reply` },
  { icon: CalendarClock, label: "Interviews, next 7 days", value: o.interviews, tone: o.interviews ? "indigo" : undefined, sub: o.interviews ? `Next ${o.next}` : "None scheduled" },
  { icon: Hourglass, label: "Waiting over a week", value: o.waiting, tone: o.waiting ? "amber" : undefined, sub: o.waiting ? "Click to see them and follow up" : "Nothing waiting" },
];

const STAGE_ORDER: Status[] = ["Wishlist", "Applied", "Phone Screen", "Technical", "Final Round", "Offer"];

/** The whole page: header, KPI strip, pipeline, filters and the card grid. */
export function TrackerPage({ kpis, jobs, children, left = "Unlimited" }: { kpis: Kpi[]; jobs: ReactNode; children?: ReactNode; left?: string }) {
  return (
    <div className="space-y-4 pt-4">
      <PageHeader icon={Briefcase} title="Job Tracker" sub="Every application from wishlist to offer" crumbs={["Job Tracker"]} actions={<>
        <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
        <span className={BTN_PILL}><Shield />{left}</span>
        <span data-cam="addapp" className={BTN_PRIMARY}><Plus />Add Application</span>
      </>} />
      <KpiStrip items={kpis} cam="kpis" />
      {children}
      <div className="flex flex-row gap-2.5">
        <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" /><span className={cn(FIELD, "pl-10 text-[#5c6068]")}>Search by company, role, or location…</span></div>
        {[{ I: Filter, t: "All" }, { I: null, t: "All Types" }, { I: SlidersHorizontal, t: "Recent First" }].map(({ I, t }) => (
          <span key={t} className="flex h-11 min-w-[130px] items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.04] px-3.5 text-[13px] font-medium text-slate-400">
            {I && <I className="h-3.5 w-3.5" />}<span className="flex-1 truncate text-left">{t}</span><ChevronDown className="h-3.5 w-3.5" />
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 items-start gap-4">{jobs}</div>
    </div>
  );
}

/** The stacked pipeline bar and stage chips under the KPIs. */
export function Pipeline({ counts }: { counts: Partial<Record<Status, number>> }) {
  const total = STAGE_ORDER.reduce((n, s) => n + (counts[s] ?? 0), 0) || 1;
  return (
    <div className="flex items-center gap-2.5 px-0.5">
      <div className="flex h-2 w-64 flex-shrink-0 overflow-hidden rounded-full bg-white/[0.05]">
        {STAGE_ORDER.filter(s => counts[s]).map(s => <span key={s} className={STATUS[s].dot} style={{ width: `${((counts[s] ?? 0) / total) * 100}%` }} />)}
      </div>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        {STAGE_ORDER.filter(s => counts[s]).map(s => (
          <span key={s} className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] text-[#8a8f98]">
            <span className={cn("h-1.5 w-1.5 rounded-full", STATUS[s].dot)} />{s}<span className="tabular-nums text-[#d0d3d8]">{counts[s] ?? 0}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
