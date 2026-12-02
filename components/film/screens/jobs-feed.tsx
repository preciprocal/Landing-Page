"use client";
// The Jobs page (the job feed) as the app renders it. Copied from Dashboard
// origin/main, read 2026-12-01:
//   app/(root)/jobs/page.tsx         search bar, filter row, roles row, results
//                                    bar with the Apply mode switch ("Review
//                                    each step" / "Auto-apply")
//   components/jobs/JobCard.tsx      JobCard, SponsorSignals, SkillMeter,
//                                    MatchRing, FitSide (Apply / Auto-apply,
//                                    Save, Hide)
//   components/apply/AutoApplyDetailsNotice.tsx  (see autoapply-run.tsx)
//   app/globals.css                  .prc-job (outlined inside .app-main), .prc-rail
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Briefcase, Search, MapPin, ShieldCheck, Landmark, FolderCheck, Check, ChevronDown, Play, ArrowUpRight, Bookmark, Ban, AlertTriangle, Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, PageHeader } from "../app-ui";
import { CompanyLogo } from "./tracker";
import { DetailsNotice } from "./autoapply-run";
import { Ghost } from "./mock-kit";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

export type FeedEverify = "enrolled" | "ended" | "not-found";
export type FeedCard = {
  id: string; title: string; company: string; family: string; posted: string; fresh?: boolean;
  line: string[]; pay?: string;
  skills: { matched: number; total: number }; score: number | null;
  everify: FeedEverify; h1b: number;
  /** What the posting says about sponsorship: null is "No sponsorship limits". */
  flag?: "No sponsorship" | "US citizens only" | null;
};

// ── Bits from JobCard.tsx ──────────────────────────────────────────────────

const matchWord = (s: number) => (s >= 70 ? "Strong match" : s >= 40 ? "Fair match" : "Low match");
const ringStops = (s: number): [string, string] => (s >= 70 ? ["#34d399", "#10b981"] : s >= 40 ? ["#7c8cff", "#38bdf8"] : ["#94a3b8", "#64748b"]);

function MatchRing({ score, size = 64, stroke = 5, id }: { score: number; size?: number; stroke?: number; id: string }) {
  const r = size / 2 - stroke, c = 2 * Math.PI * r;
  const [a, b] = ringStops(score);
  return (
    <span className="relative inline-flex flex-shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <span className="absolute font-semibold tabular-nums tracking-tight text-white" style={{ fontSize: size * 0.3 }}>
        {score}<span className="ml-px text-[0.5em] font-medium text-slate-400">%</span>
      </span>
    </span>
  );
}

function SkillMeter({ matched, total }: { matched: number; total: number }) {
  const n = Math.min(10, total);
  const on = Math.round((matched / total) * n);
  const score = Math.round((matched / total) * 100);
  const color = score >= 70 ? "bg-emerald-400" : score >= 40 ? "bg-sky-400" : "bg-slate-400";
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex gap-[3px]" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => <span key={i} className={cn("h-3.5 w-2.5 rounded-[3px]", i < on ? color : "bg-white/[0.08]")} />)}
      </span>
      <span className="whitespace-nowrap text-[12.5px] text-[#d0d3d8]"><span className="font-semibold tabular-nums text-white">{matched}</span> of {total} skills</span>
    </span>
  );
}

const CELL = "inline-flex items-center gap-1.5 h-7 px-2.5 text-[12px] whitespace-nowrap";

/** SponsorSignals: E-Verify, past H-1B approvals, and what the posting says. `cam` prefixes its targets. */
function SponsorSignals({ job, year, cam, ghost }: { job: FeedCard; year: string; cam?: string; ghost?: number }) {
  const everified = job.everify === "enrolled";
  return (
    <div data-cam={cam && `${cam}signals`} className="relative inline-flex max-w-full flex-nowrap items-stretch divide-x divide-white/[0.07] overflow-hidden rounded-lg ring-1 ring-inset ring-white/[0.07]">
      {cam && ghost !== undefined && <Ghost cam={`${cam}signals0`} dy={ghost} />}
      <span className={CELL}>
        <ShieldCheck className={cn("h-3.5 w-3.5", everified ? "text-emerald-400" : job.everify === "ended" ? "text-rose-400" : "text-[#5c6068]")} />
        <span className={everified ? "text-[#f7f8f8]" : "text-[#7a7f88]"}>{everified ? "E-Verified" : job.everify === "ended" ? "E-Verify ended" : "E-Verify unknown"}</span>
      </span>
      <span data-cam={cam && `${cam}h1b`} className={cn(CELL, "relative")}>
        {cam && ghost !== undefined && <Ghost cam={`${cam}h1b0`} dy={ghost} />}
        <Landmark className={cn("h-3.5 w-3.5", job.h1b > 0 ? "text-sky-400" : "text-[#5c6068]")} />
        <span className={job.h1b > 0 ? "text-[#f7f8f8]" : "text-[#7a7f88]"}>{job.h1b > 0 ? <><span className="tabular-nums">{job.h1b.toLocaleString("en-US")}</span> H-1B FY{year.slice(2)}</> : "No H-1B record"}</span>
      </span>
      {job.flag ? (
        <span className={cn(CELL, "bg-rose-500/[0.08]")}><AlertTriangle className="h-3.5 w-3.5 text-rose-300" /><span className="text-rose-200">{job.flag}</span></span>
      ) : (
        <span className={CELL}><Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.5} /><span className="text-[#f7f8f8]">No sponsorship limits</span></span>
      )}
    </div>
  );
}

const SIDE_BTN = "inline-flex items-center justify-center gap-1.5 h-8 rounded-lg text-[12.5px] font-medium ring-1 ring-inset ring-white/[0.07]";

/** One job in the feed (JobCard + FitSide). */
export function JobCard({ job, year, auto, cam, press, ghost }: { job: FeedCard; year: string; auto: boolean; cam?: string; press?: boolean;
  /** Where the card sat before the page moved by this many px: adds `<cam>card0`, `signals0`, `h1b0` targets. */
  ghost?: number }) {
  return (
    <article data-cam={cam && `${cam}card`} className="relative flex overflow-hidden rounded-2xl border border-white/[0.08]">
      {cam && ghost !== undefined && <Ghost cam={`${cam}card0`} dy={ghost} />}
      {job.fresh && <span className="absolute bottom-5 left-0 top-5 w-[3px] rounded-r-full bg-emerald-400/80" aria-hidden="true" />}
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-start gap-4">
          <CompanyLogo name={job.company} size={48} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="line-clamp-2 text-[16px] font-semibold leading-snug tracking-[-0.01em] text-white">{job.title}</h3>
                <p className="mt-0.5 truncate text-[13px] text-[#8a8f98]"><span className="font-medium text-[#f7f8f8]">{job.company}</span> · {job.family}</p>
              </div>
              <p className={cn("flex-shrink-0 text-[12px]", job.fresh ? "text-emerald-300" : "text-[#7a7f88]")}>{job.posted}</p>
            </div>
            <p className="mt-2 truncate text-[12.5px] text-[#8a8f98]">
              <MapPin className="-mt-0.5 mr-1 inline h-3.5 w-3.5 text-[#5c6068]" />{job.line.join("  ·  ")}
            </p>
            {job.pay && <p className="mt-2 text-[14px] font-semibold tabular-nums text-white">{job.pay}</p>}
            <div className="mt-3"><SkillMeter {...job.skills} /></div>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <SponsorSignals job={job} year={year} cam={cam} ghost={ghost} />
          <span className="ml-auto inline-flex flex-shrink-0 items-center gap-1 text-[12.5px] text-[#7a7f88]">Details<ArrowUpRight className="h-3.5 w-3.5" /></span>
        </div>
      </div>
      {/* FitSide */}
      <div className="flex w-[214px] flex-shrink-0 flex-col gap-3 border-l border-white/[0.06] bg-[radial-gradient(120%_90%_at_100%_0%,rgba(94,106,210,0.14),transparent_60%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.005))] p-5">
        {job.score !== null ? (
          <span className="flex items-center gap-3">
            <MatchRing score={job.score} id={`ring-${job.id}`} />
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold leading-tight text-white">{matchWord(job.score)}</span>
              <span className="mt-0.5 block text-[11.5px] text-[#7a7f88]">Compatibility</span>
            </span>
          </span>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-[64px] w-[64px] flex-shrink-0 items-center justify-center rounded-full text-[13px] font-medium text-[#5c6068] ring-[5px] ring-inset ring-white/[0.07]">N/A</span>
            <p className="text-[12px] leading-snug text-[#8a8f98]">Too few named skills to score</p>
          </div>
        )}
        <div className="mt-auto space-y-2 border-t border-white/[0.07] pt-3">
          <motion.span data-cam={cam && `${cam}apply`} animate={{ scale: press ? 0.96 : 1 }} transition={{ duration: 0.12 }} className={cn(BTN_PRIMARY, "!h-9 w-full !text-[13px]")}>
            {auto ? "Auto-apply" : "Apply"}
          </motion.span>
          <div className="grid grid-cols-2 gap-2">
            <span className={cn(SIDE_BTN, "text-[#d0d3d8]")}><Bookmark className="h-3.5 w-3.5" />Save</span>
            <span className={cn(SIDE_BTN, "text-[#8a8f98]")}><Ban className="h-3.5 w-3.5" />Hide</span>
          </div>
        </div>
      </div>
    </article>
  );
}

// ── The page (app/(root)/jobs/page.tsx) ────────────────────────────────────

const LEVELS = [{ l: "Internship", on: true }, { l: "Entry level", on: true }, { l: "Mid level" }, { l: "Senior" }];
const toggle = (on: boolean) => cn("inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12.5px] font-medium",
  on ? "text-white bg-[rgba(94,106,210,0.12)] ring-1 ring-inset ring-[rgba(110,121,214,0.40)]" : "text-slate-400 bg-white/[0.035]");
const chip = (on: boolean) => cn("inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12.5px] font-medium",
  on ? "bg-white/[0.1] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]" : "text-[#8a8f98] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]");
const Select = ({ children, w }: { children: ReactNode; w: number }) => (
  <span className="flex h-8 items-center justify-between gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 text-[12.5px] text-[#f7f8f8]" style={{ minWidth: w }}>
    <span className="truncate">{children}</span><ChevronDown className="h-4 w-4 text-slate-400" />
  </span>
);

/**
 * The Jobs page with the given cards. `auto` is the Apply mode; the notice
 * under the results bar comes in when it is on. `pressMode` dips the
 * Auto-apply switch, `pressApply` the first card's button.
 */
export function JobsFeed({ jobs, total, year, auto, live, pressMode, pressApply, role, roles, updated, ghost }: {
  jobs: FeedCard[]; total: number; year: string; auto: boolean; live: boolean; pressMode?: boolean; pressApply?: boolean; ghost?: number;
  role: string; roles: string[]; updated: string;
}) {
  return (
    <div className="space-y-5 pt-4">
      <PageHeader icon={Briefcase} title="Jobs" sub="Open roles from employers' own job boards, checked before you apply." crumbs={["Jobs"]}
        actions={<span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>} />

      {/* Search and filters */}
      <section className="space-y-3">
        <div className="flex flex-row items-center rounded-xl bg-[#0d0e10] ring-1 ring-inset ring-white/[0.06]">
          <span className="relative flex flex-1 items-center">
            <Search className="absolute left-4 h-[18px] w-[18px] text-slate-500" />
            <span className="flex h-12 w-full items-center pl-11 pr-4 text-[14px] text-slate-500">Search by title or company</span>
          </span>
          <span className="h-6 w-px bg-white/[0.08]" />
          <span className="relative flex w-72 items-center">
            <MapPin className="absolute left-4 h-[18px] w-[18px] text-slate-500" />
            <span className="flex h-12 w-full items-center pl-11 pr-4 text-[14px] text-slate-500">City or state</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-0.5">
          <div className="flex rounded-full bg-white/[0.035] p-0.5 ring-1 ring-inset ring-white/[0.05]">
            {LEVELS.map(l => (
              <span key={l.l} className={cn("flex h-7 items-center rounded-full px-3 text-[12.5px] font-medium", l.on ? "bg-white/[0.1] text-white shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]" : "text-slate-400")}>{l.l}</span>
            ))}
          </div>
          <Select w={140}>Software</Select>
          <Select w={130}>Last 30 days</Select>
          <span className="mx-0.5 h-5 w-px bg-white/[0.08]" />
          <span className={toggle(false)}><ShieldCheck className="h-3.5 w-3.5" />E-Verified</span>
          <span className={toggle(false)}><Landmark className="h-3.5 w-3.5" />H-1B sponsor</span>
          <span className={toggle(false)}>Remote</span>
          <span className={toggle(true)}><FolderCheck className="h-3.5 w-3.5" />Hide tracked</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          <span className="mr-1 text-[12px] text-[#7a7f88]">Roles</span>
          <span className={chip(false)}>All roles</span>
          {[role, ...roles].map((r, i) => (
            <span key={r} className={chip(i === 0)}>
              {i === 0 && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}{r}
              {i === 0 && <span className="text-[10.5px] font-normal text-[#5c6068]">your role</span>}
            </span>
          ))}
        </div>
      </section>

      {/* Results bar, and the notice Auto-apply brings in */}
      <div data-cam="modezone" className="space-y-5">
      <div className="flex flex-row items-center gap-3 px-1">
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-2">
            <span className="text-[20px] font-semibold tabular-nums tracking-tight text-white">{total.toLocaleString("en-US")}</span>
            <span className="text-[13px] text-slate-400">open roles</span>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500">
            <span className="text-indigo-300">Matching your job preferences</span>
            <span>Edit</span><span aria-hidden="true">·</span><span>Clear</span>
            <span aria-hidden="true">·</span><span>Updated {updated}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1 text-[12px] text-slate-500">Apply mode<Info className="h-3.5 w-3.5 text-[#5c6068]" /></span>
          <div data-cam="mode" className="flex rounded-full bg-white/[0.035] p-0.5 ring-1 ring-inset ring-white/[0.06]">
            {[{ v: false, label: "Review each step" }, { v: true, label: "Auto-apply" }].map(o => (
              <motion.span key={o.label} data-cam={o.v ? "modeauto" : undefined} animate={{ scale: o.v && pressMode ? 0.95 : 1 }} transition={{ duration: 0.12 }}
                className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-medium transition-all duration-200",
                  auto === o.v ? "bg-white/[0.08] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_4px_12px_-4px_rgba(91,108,255,0.8)]" : "text-slate-400")}>
                {o.label}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {auto && (
        <motion.div initial={live ? { opacity: 0, y: -6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
          <DetailsNotice cam="notice" />
        </motion.div>
      )}
      </div>

      <div className="space-y-3">
        {jobs.map((j, i) => <JobCard key={j.id} job={j} year={year} auto={auto} cam={i === 0 ? "g" : undefined} press={i === 0 && pressApply} ghost={i === 0 ? ghost : undefined} />)}
      </div>
    </div>
  );
}

/** How far the notice pushes the cards down: its height plus the page's gap (space-y-5). */
export const NOTICE_SHIFT = 42 + 20;
