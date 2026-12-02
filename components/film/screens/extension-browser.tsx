"use client";
// The Chrome extension film's screens: a Chrome window on a made-up job board
// ("jobboard", at jobboard.example) laid out like a two-pane job search page,
// with the Preciprocal extension's own UI on top, the way it injects it.
//
// The job board is generic on purpose: no real site's name, logo or colours.
// Everything Preciprocal draws is copied from the extension on Dashboard
// origin/main (manifest 1.16.0, read 2026-12-01):
//   extension/banner.js   createBannerElement, renderFit, renderJobSignals,
//                         _showApplyConfirmModal, _toast, LabelInjector
//                         (Saved / Applied chips), CardFacts (list chips),
//                         EasyApplyEngine (modal status banner), injectStyles
//   extension/content.css .preciprocal-banner states (filling, ready)
//   extension/sensitive-answers.js  flag() outline and showSummary()
// Wording is the extension's; sizes and colours are its CSS values.
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, RotateCw, Star, Puzzle, X, Minus, Square, Plus, Search, Home, Briefcase, MessageSquare, Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DISPLAY } from "../app-ui";
import { CompanyLogo } from "./tracker";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;
const INTER = "[font-family:var(--font-inter),-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif]";

// ── Chrome window ──────────────────────────────────────────────────────────

/** A Chrome window (dark theme): tab strip, toolbar with the Preciprocal icon, then the page. */
export function ChromeWindow({ tab, url, children }: { tab: string; url: { host: string; path: string }; children: ReactNode }) {
  return (
    <div className={cn("flex h-full w-full flex-col bg-[#1f2023]", INTER)}>
      <div className="flex h-10 shrink-0 items-end gap-1 pl-2 pr-0">
        <div className="relative flex h-[34px] w-[268px] items-center gap-2 rounded-t-[10px] bg-[#35363a] px-3">
          <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#e8eaed] text-[10px] font-bold leading-none text-[#202124]">j</span>
          <span className="min-w-0 flex-1 truncate text-[12px] text-[#e8eaed]">{tab}</span>
          <X className="h-3.5 w-3.5 text-[#9aa0a6]" />
        </div>
        <div className="flex h-[34px] w-[200px] items-center gap-2 px-3">
          <Image src="/logo.png" alt="" width={16} height={16} className="h-4 w-4" />
          <span className="min-w-0 flex-1 truncate text-[12px] text-[#9aa0a6]">Job Tracker | Preciprocal</span>
          <X className="h-3.5 w-3.5 text-[#6f7378]" />
        </div>
        <span className="mb-2 flex h-6 w-6 items-center justify-center rounded-full text-[#9aa0a6]"><Plus className="h-4 w-4" /></span>
        <div className="ml-auto flex h-full items-start">
          {[Minus, Square, X].map((I, i) => <span key={i} className="flex h-8 w-11 items-center justify-center text-[#9aa0a6]"><I className={i === 1 ? "h-3 w-3" : "h-3.5 w-3.5"} /></span>)}
        </div>
      </div>
      <div className="flex h-11 shrink-0 items-center gap-1.5 bg-[#35363a] px-2.5">
        {[ArrowLeft, ArrowRight, RotateCw].map((I, i) => <span key={i} className="flex h-8 w-8 items-center justify-center rounded-full text-[#c4c7c5]"><I className="h-[17px] w-[17px]" /></span>)}
        <div className="mx-1 flex h-8 min-w-0 flex-1 items-center rounded-full bg-[#202124] px-4 text-[13.5px]">
          <span className="text-[#e8eaed]">{url.host}</span><span className="truncate text-[#9aa0a6]">{url.path}</span>
          <Star className="ml-auto h-4 w-4 shrink-0 text-[#9aa0a6]" />
        </div>
        <span data-cam="exticon" className="flex h-8 w-8 items-center justify-center rounded-full"><Image src="/logo.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" /></span>
        <span className="flex h-8 w-8 items-center justify-center text-[#c4c7c5]"><Puzzle className="h-[17px] w-[17px]" /></span>
        <span className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#6e79d6] text-[11px] font-semibold text-white">A</span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#121316]">{children}</div>
    </div>
  );
}

// ── The job board ──────────────────────────────────────────────────────────

/** A list chip from CardFacts (banner.js): E-Verify and H-1B under the company line. */
export type CardFact = { tone: "good" | "warn" | "bad" | "muted"; text: string };
const CF_TONE: Record<CardFact["tone"], string> = {
  good: "text-[#22a35a] border-[rgba(34,163,90,0.4)] bg-[rgba(34,163,90,0.08)]",
  warn: "text-[#d97706] border-[rgba(217,119,6,0.4)] bg-[rgba(217,119,6,0.08)]",
  bad: "text-[#dc2626] border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.08)]",
  muted: "text-[#8a8f98] border-[rgba(138,143,152,0.35)] bg-transparent",
};

export type Posting = {
  id: string; company: string; role: string; location: string; workplace: string; posted: string; applicants?: string;
  facts: CardFact[];
};

/** LabelInjector._chipEl: the Saved / Applied chip at the card's bottom right. */
export function CardChip({ type, live }: { type: "saved" | "applied"; live: boolean }) {
  return (
    <motion.span initial={live ? { opacity: 0, scale: 0.8 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, ease: EASE }}
      className={cn("absolute bottom-3 right-3 z-[5] inline-flex items-center rounded-full px-[9px] py-[3px] text-[10.5px] font-bold uppercase leading-[1.6] tracking-[0.04em] text-white",
        type === "applied" ? "bg-[linear-gradient(135deg,#5b6ef5,#7c3aed)] shadow-[0_2px_8px_-2px_rgba(91,110,245,0.6)]" : "bg-[#16a34a] shadow-[0_2px_8px_-2px_rgba(22,163,74,0.55)]")}>
      {type === "applied" ? "✓ Applied" : "Saved"}
    </motion.span>
  );
}

function ListCard({ p, on, chip, cam, live }: { p: Posting; on: boolean; chip?: "saved" | "applied"; cam?: string; live: boolean }) {
  return (
    <li data-cam={cam} className={cn("relative flex gap-3 border-b border-white/[0.07] px-4 py-3.5", on && "bg-white/[0.05] shadow-[inset_3px_0_0_#e8eaed]")}>
      <CompanyLogo name={p.company} size={44} />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-[14.5px] font-semibold leading-snug", on ? "text-[#f1f3f4]" : "text-[#d7dadc]")}>{p.role}</p>
        <p className="truncate text-[13px] text-[#c4c7c5]">{p.company}</p>
        <div className="mb-[2px] mt-1 flex flex-wrap gap-1">
          {p.facts.map(f => (
            <span key={f.text} className={cn("inline-flex h-[18px] items-center gap-1 rounded-full border px-1.5 text-[11px] font-semibold leading-none", CF_TONE[f.tone])}>
              <span className="h-[5px] w-[5px] rounded-full bg-current" />{f.text}
            </span>
          ))}
        </div>
        <p className="truncate text-[12.5px] text-[#9aa0a6]">{p.location} ({p.workplace})</p>
        <p className="mt-0.5 text-[12px] text-[#9aa0a6]">{p.posted} · Easy Apply</p>
      </div>
      {chip && <CardChip type={chip} live={live} />}
    </li>
  );
}

/** The job board's page: its top bar, the results list, and the open job's pane. */
export function JobBoard({ list, open, chips = {}, pane, overlay, live }: {
  list: Posting[]; open: string; chips?: Record<string, "saved" | "applied">; pane: ReactNode; overlay?: ReactNode; live: boolean;
}) {
  return (
    <div className="relative flex h-full flex-col">
      <header className="flex h-[52px] shrink-0 items-center gap-6 border-b border-white/[0.08] bg-[#1b1d21] px-6">
        <span className="text-[20px] font-bold tracking-[-0.03em] text-[#f1f3f4]">jobboard</span>
        <span className="flex h-[34px] w-[300px] items-center gap-2 rounded-md bg-[#2a2d31] px-3 text-[13px] text-[#9aa0a6]"><Search className="h-4 w-4" />software engineer</span>
        <nav className="ml-auto flex h-full items-stretch gap-1 text-[11.5px] text-[#9aa0a6]">
          {[{ I: Home, t: "Home" }, { I: Briefcase, t: "Jobs", on: true }, { I: MessageSquare, t: "Messages" }, { I: Bell, t: "Alerts" }].map(({ I, t, on }) => (
            <span key={t} className={cn("flex w-[72px] flex-col items-center justify-center gap-0.5", on && "text-[#f1f3f4] shadow-[inset_0_-2px_0_#f1f3f4]")}><I className="h-[18px] w-[18px]" />{t}</span>
          ))}
          <span className="flex w-[60px] flex-col items-center justify-center gap-0.5"><span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#6e79d6] text-[9.5px] font-semibold text-white">AK</span>Me</span>
        </nav>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="w-[400px] shrink-0 overflow-hidden border-r border-white/[0.08] bg-[#16181b]">
          <div className="border-b border-white/[0.07] px-4 py-3">
            <p className="text-[15px] font-semibold text-[#f1f3f4]">Software engineer jobs</p>
            <p className="text-[12.5px] text-[#9aa0a6]">United States · 2,418 results</p>
          </div>
          <ul>{list.map(p => <ListCard key={p.id} p={p} on={p.id === open} chip={chips[p.id]} cam={`list-${p.id}`} live={live} />)}</ul>
        </aside>
        <main className="relative min-w-0 flex-1 overflow-hidden">{pane}</main>
      </div>
      {overlay}
    </div>
  );
}

/** The open job's top card: company, title, what the board prints about it, and its buttons. */
export function PostTop({ p, cam }: { p: Posting; cam?: string }) {
  return (
    <div data-cam={cam}>
      <div className="flex items-center gap-2.5">
        <CompanyLogo name={p.company} size={32} />
        <span className="text-[14px] font-medium text-[#e8eaed]">{p.company}</span>
      </div>
      <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.01em] text-[#f1f3f4]">{p.role}</h1>
      <p data-cam={cam ? `${cam}-meta` : undefined} className="mt-1.5 text-[13.5px] text-[#9aa0a6]">{[p.location, p.posted, p.applicants].filter(Boolean).join(" · ")}</p>
      <div className="mt-3 flex gap-2">
        {[p.workplace, "Full-time"].map(x => <span key={x} className="rounded-md bg-white/[0.07] px-2.5 py-1 text-[12.5px] font-medium text-[#d7dadc]">{x}</span>)}
      </div>
      <div className="mt-4 flex gap-2">
        <span className="inline-flex h-9 items-center rounded-full bg-[#e8eaed] px-5 text-[14.5px] font-semibold text-[#16181b]">Easy Apply</span>
        <span className="inline-flex h-9 items-center rounded-full border border-[#9aa0a6] px-5 text-[14.5px] font-semibold text-[#e8eaed]">Save</span>
      </div>
    </div>
  );
}

/** The slim header the board pins to the top of the pane once the post is scrolled. */
export function PinnedHeader({ p }: { p: Posting }) {
  return (
    <div className="relative z-10 flex shrink-0 items-center gap-3 border-b border-white/[0.08] bg-[#121316] px-6 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-[#f1f3f4]">{p.role}</p>
        <p className="truncate text-[12.5px] text-[#9aa0a6]">{p.company} · {p.location} · {p.posted}</p>
      </div>
      <span className="inline-flex h-8 items-center rounded-full bg-[#e8eaed] px-4 text-[13.5px] font-semibold text-[#16181b]">Easy Apply</span>
      <span className="inline-flex h-8 items-center rounded-full border border-[#9aa0a6] px-4 text-[13.5px] font-semibold text-[#e8eaed]">Save</span>
    </div>
  );
}

// ── The extension's banner (banner.js createBannerElement + renderFit + renderJobSignals) ──

const B = { fg: "rgba(255,255,255,0.92)", muted: "rgba(255,255,255,0.62)", border: "rgba(255,255,255,0.12)", soft: "rgba(255,255,255,0.06)", ring: "rgba(255,255,255,0.12)", brand: "#a5b0ff", tag: "rgba(165,176,255,0.14)" };

export type Fact = { tone: "good" | "warn" | "bad" | "muted"; text: string; cam?: string; tip?: string };
export type Fit = { score: number; matched: string[]; missing: string[] };
export type Signals = { risk: "low" | "medium" | "high"; odds: string; list: { sev: "good" | "info" | "warn" | "bad"; text: string }[] };

function Ring({ score }: { score: number }) {
  const size = 64, stroke = 6, r = size / 2 - stroke, c = 2 * Math.PI * r;
  const [a, b] = score >= 70 ? ["#34d399", "#10b981"] : score >= 40 ? ["#7c8cff", "#38bdf8"] : ["#94a3b8", "#64748b"];
  const id = `prcg-${score}`;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }} aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={B.ring} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[17px] font-bold leading-none tracking-[-0.02em] tabular-nums" style={{ color: B.fg }}>
        {score}<small className="ml-px translate-y-px self-center text-[9px] font-semibold" style={{ color: B.muted }}>%</small>
      </span>
    </span>
  );
}

const FACT_DOT = { good: "#22c55e", warn: "#f59e0b", bad: "#ef4444", muted: "#94a3b8" } as const;

/** The JS tooltip banner.js draws over a [data-tip] element. */
function Tip({ text }: { text: string }) {
  return (
    <motion.span initial={{ opacity: 0, y: 3, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
      className="absolute bottom-[calc(100%+8px)] left-1/2 z-20 w-max max-w-[240px] whitespace-normal rounded-[7px] border border-[rgba(99,102,241,0.25)] bg-[rgba(10,14,30,0.97)] px-[11px] py-[7px] text-center text-[12px] font-medium leading-[1.45] text-[#f1f5f9] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
      {text}
    </motion.span>
  );
}

function FactPill({ f, tip }: { f: Fact; tip: boolean }) {
  return (
    <span data-cam={f.cam} className="relative inline-flex h-6 items-center gap-1.5 rounded-full border px-[9px] text-[12px] font-medium"
      style={{ color: f.tone === "bad" ? "#ef4444" : f.tone === "muted" ? B.muted : B.fg, borderColor: f.tone === "bad" ? "rgba(239,68,68,0.4)" : B.border }}>
      <i className="h-1.5 w-1.5 rounded-full" style={{ background: FACT_DOT[f.tone] }} />{f.text}
      <AnimatePresence>{tip && f.tip && <Tip text={f.tip} />}</AnimatePresence>
    </span>
  );
}

const RISK = {
  low: ["Looks active", "text-[#34d399] border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.08)]"],
  medium: ["Some warning signs", "text-[#fbbf24] border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.08)]"],
  high: ["Likely a ghost job", "text-[#f87171] border-[rgba(248,113,113,0.35)] bg-[rgba(248,113,113,0.08)]"],
} as const;
const SIG_DOT = { good: "#34d399", info: "#60a5fa", warn: "#fbbf24", bad: "#f87171" } as const;

const btn = "relative inline-flex h-[34px] flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[14px] font-semibold";

export type BannerProps = {
  /** Before the fit comes back the slot shows its loading skeleton. */
  loaded: boolean;
  fit: Fit; facts: Fact[];
  signals: Signals | null;
  apply?: "idle" | "filling" | "done";
  tracked?: boolean;
  /** Which fact shows its tooltip (the pointer is on it). */
  tipOn?: string;
  live: boolean;
};

/** #preciprocal-inline-banner, the card the extension puts under the job's Apply row. */
export function Banner({ loaded, fit, facts, signals, apply = "idle", tracked, tipOn, live }: BannerProps) {
  const total = fit.matched.length + fit.missing.length;
  const fade = (delay = 0) => ({ initial: live ? { opacity: 0 } : false, animate: { opacity: 1 }, transition: { duration: 0.35, delay, ease: EASE } }) as const;
  return (
    <div data-cam="banner" className="my-4" style={{ fontFamily: "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" }}>
      <div className="relative overflow-hidden rounded-xl border border-[rgba(129,140,248,0.38)] bg-[linear-gradient(135deg,rgba(91,110,245,0.16)_0%,rgba(124,58,237,0.07)_55%,rgba(91,110,245,0.02)_100%)] px-[18px] pb-4 pt-[18px]">
        <span className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#5b6ef5_0%,#7c3aed_100%)]" />
        <div className="mb-3.5 flex items-start gap-3.5">
          <Image src="/logo.png" alt="" width={34} height={34} className="h-[34px] w-[34px] rounded-[9px] p-[5px]" style={{ background: B.tag }} />
          <div className="min-w-0">
            <p className={cn("mb-0.5 text-[15px] font-bold leading-[1.3] tracking-[-0.01em]", DISPLAY)} style={{ color: B.brand }}>Preciprocal</p>
            <h3 className="m-0 text-[14px] font-normal leading-[1.45]" style={{ color: B.muted }}>Stop retyping your details. Fill this application in one click.</h3>
          </div>
        </div>

        <div className="mb-3.5">
          {!loaded ? (
            <div className="flex items-center gap-3.5 rounded-[10px] p-3" style={{ background: B.soft }}>
              <span className="h-16 w-16 shrink-0 rounded-full border-[6px]" style={{ borderColor: B.ring }} />
              <span className="flex flex-1 flex-col gap-2"><span className="h-2.5 animate-pulse rounded" style={{ background: B.ring }} /><span className="h-2.5 w-[60%] animate-pulse rounded" style={{ background: B.ring }} /></span>
            </div>
          ) : (
            <motion.div {...fade()}>
              <div data-cam="fit" className="flex items-center gap-3.5 rounded-[10px] p-3" style={{ background: B.soft }}>
                <Ring score={fit.score} />
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[14px] font-semibold leading-[1.35]" style={{ color: B.fg }}>{fit.matched.length} of {total} skills this job names are on your resume</p>
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    {([["On your resume", fit.matched, true], ["Missing", fit.missing, false]] as const).map(([lbl, list, on]) => list.length > 0 && (
                      <div key={lbl} className="flex items-start gap-2.5">
                        <span className="flex-[0_0_96px] text-[11.5px] font-medium leading-[22px]" style={{ color: B.muted }}>{lbl}</span>
                        <div className="flex min-w-0 flex-wrap gap-[5px]">
                          {list.map(s => (
                            <span key={s} className={cn("inline-flex h-[22px] items-center rounded-md px-2 text-[12px] font-medium", on ? "border border-[rgba(22,163,74,0.35)] bg-[rgba(22,163,74,0.08)] text-[#16a34a]" : "border border-dashed")}
                              style={on ? undefined : { color: B.muted, borderColor: B.border }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div data-cam="facts" className="mt-2.5 flex flex-wrap gap-1.5">
                {facts.map(f => <FactPill key={f.text} f={f} tip={tipOn === f.cam} />)}
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <span data-cam="autoapply" className={cn(btn, "border-transparent text-white",
            apply === "done" ? "bg-[#15803d]" : "bg-[linear-gradient(135deg,#5b6ef5_0%,#6d4ee8_100%)] shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_14px_-4px_rgba(91,110,245,0.55)]",
            apply === "filling" && "opacity-70")}>
            {apply === "done" ? "Review & Submit" : apply === "filling" ? "Filling…" : "Easy Apply"}
          </span>
          <span className={btn} style={{ color: B.fg, borderColor: B.border }}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            Cover letter
          </span>
          <span data-cam="track" className={cn(btn, "ml-auto w-[34px] p-0", tracked && "border-[rgba(22,163,74,0.45)] bg-[rgba(22,163,74,0.08)] text-[#16a34a]")}
            style={tracked ? undefined : { color: B.muted, borderColor: B.border }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={tracked ? 2 : 1.75} d={tracked ? "M5 13l4 4L19 7" : "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"} /></svg>
          </span>
        </div>

        {signals && (
          <motion.div {...fade()} data-cam="signals" className="mt-3.5 border-t pt-3" style={{ borderColor: B.border }}>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span data-cam="risk" className={cn("rounded-full border px-[9px] py-[3px] text-[12px] font-bold", RISK[signals.risk][1])}>{RISK[signals.risk][0]}</span>
              <span className="text-[12px]" style={{ color: B.muted }}>{signals.odds}</span>
            </div>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {signals.list.slice(0, 3).map(s => (
                <li key={s.text} className="relative pl-3.5 text-[12.5px] leading-[1.45]" style={{ color: B.muted }}>
                  <span className="absolute left-0.5 top-[7px] h-1.5 w-1.5 rounded-full" style={{ background: SIG_DOT[s.sev] }} />{s.text}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ── Toast (banner.js _toast, current design, dark) ─────────────────────────

export function Toast({ msg, sub, link, show, live, cam = "toast" }: { msg: string; sub?: string; link?: string; show: boolean; live: boolean; cam?: string }) {
  return (
    <motion.div data-cam={cam} initial={false} animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.96 }} transition={{ duration: live ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
      className={cn("absolute bottom-6 right-6 z-40", INTER)}>
      <div className="relative flex min-w-[300px] max-w-[380px] items-start gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#151618] py-3.5 pl-4 pr-3.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]">
        <span className="absolute inset-x-0 top-0 h-0.5 bg-[linear-gradient(90deg,#5b6ef5,#7c3aed)]" />
        <span className="mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-[13px] w-[13px]" aria-hidden="true"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold leading-[1.4] text-[#f7f8f8]">{msg}</p>
          {sub && <p className="mt-0.5 max-w-[220px] truncate text-[12.5px] leading-[1.4] text-[#a4a9b1]">{sub}</p>}
          <p className="mt-1 text-[11px] font-semibold text-[#8b96ff]">Preciprocal</p>
        </div>
        {link && <span className="h-[30px] shrink-0 self-center rounded-full bg-[linear-gradient(135deg,#5b6ef5,#7c3aed)] px-3 text-[12.5px] font-semibold leading-[30px] text-white">{link}</span>}
      </div>
    </motion.div>
  );
}

// ── "Did you apply?" (banner.js _showApplyConfirmModal) ─────────────────────

/** Kept mounted (at zero opacity when closed) so the camera can always measure its buttons. */
export function ApplyConfirm({ role, company, open, live }: { role: string; company: string; open: boolean; live: boolean }) {
  return (
    <motion.div initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: live ? 0.25 : 0 }}
      className={cn("absolute inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[4px]", INTER)}>
      <div data-cam="confirm" className="w-[90%] max-w-[400px] rounded-2xl border border-white/10 bg-[#0f172a] px-8 py-7 shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
        <div className="mb-[18px] flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[linear-gradient(135deg,#6366f1,#8b5cf6)]">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <p className="m-0 text-[15px] font-semibold text-[#f1f5f9]">Did you apply?</p>
        </div>
        <p className="mb-[22px] text-[13px] leading-normal text-[#94a3b8]">Did you complete your application for <strong className="text-[#e2e8f0]">{role}</strong> at <strong className="text-[#e2e8f0]">{company}</strong>?</p>
        <div className="flex gap-2.5">
          <span data-cam="yes" className="flex-1 rounded-[10px] bg-[linear-gradient(135deg,#6366f1,#8b5cf6)] p-2.5 text-center text-[13px] font-semibold text-white">Yes, I applied</span>
          <span className="flex-1 rounded-[10px] border border-white/10 bg-white/[0.04] p-2.5 text-center text-[13px] font-semibold text-[#94a3b8]">No, I did not</span>
        </div>
      </div>
    </motion.div>
  );
}

// ── Easy Apply dialog with the extension's status banner and flagged questions ──

export type ModalState = {
  /** How many of the contact fields are filled so far. */
  filled: number;
  /** The sensitive questions are outlined and the note is up. */
  flagged: boolean;
  /** The student's own answers, once they click them. */
  answers: [string | null, string | null];
};

const FIELDS: { label: string; value: string; wide?: boolean }[] = [
  { label: "First name", value: "Aisha" }, { label: "Last name", value: "Khan" },
  { label: "Email address", value: "aisha@example.edu" }, { label: "Mobile phone number", value: "(617) 555-0142" },
  { label: "City", value: "Boston, Massachusetts, United States", wide: true },
];
export const FIELD_COUNT = FIELDS.length;
const QUESTIONS = ["Are you legally authorized to work in the United States?", "Will you now or in the future require visa sponsorship?"];

function Radio({ label, on, cam }: { label: string; on: boolean; cam?: string }) {
  return (
    <span data-cam={cam} className="flex items-center gap-2 text-[14px] text-[#e8eaed]">
      <span className={cn("flex h-[18px] w-[18px] items-center justify-center rounded-full border-2", on ? "border-[#e8eaed]" : "border-[#9aa0a6]")}>{on && <span className="h-2 w-2 rounded-full bg-[#e8eaed]" />}</span>{label}
    </span>
  );
}

export function EasyApplyModal({ company, s, live }: { company: string; s: ModalState; live: boolean }) {
  const ready = s.flagged;
  return (
    <motion.div initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="absolute inset-0 z-30 flex items-start justify-center bg-black/60 pt-4">
      <motion.div data-cam="modal" initial={live ? { opacity: 0, y: 14, scale: 0.98 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4, ease: EASE }}
        className={cn("w-[620px] overflow-hidden rounded-[10px] bg-[#1f2226] shadow-[0_24px_64px_rgba(0,0,0,0.6)]", INTER)}>
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-3">
          <p className="text-[17px] font-semibold text-[#f1f3f4]">Apply to {company}</p>
          <X className="h-5 w-5 text-[#9aa0a6]" />
        </div>
        {/* .preciprocal-banner: the extension's status line at the top of the form. */}
        <div data-cam="modalbanner" className={cn("sticky top-0 flex items-center gap-2 rounded-t-lg border-b px-4 py-2.5 text-[13px]",
          ready ? "border-[rgba(134,239,172,0.2)] bg-[linear-gradient(135deg,rgba(10,30,20,0.97)_0%,rgba(15,45,30,0.97)_100%)] text-[#86efac]"
            : "border-[rgba(139,92,246,0.25)] bg-[linear-gradient(135deg,rgba(10,20,45,0.97)_0%,rgba(20,35,70,0.97)_100%)] text-[#93c5fd]")}>
          <Image src="/logo.png" alt="" width={16} height={16} className="h-4 w-4 shrink-0 rounded-[3px] object-contain" />
          <span className="flex-1 font-medium">{ready ? "Answer the outlined question, then click Next" : "Filling in your details…"}</span>
          {!ready && <span className="h-[13px] w-[13px] shrink-0 animate-spin rounded-full border-2 border-[rgba(147,197,253,0.3)] border-t-[#93c5fd]" />}
          <span className="shrink-0 rounded px-1 py-0.5 text-[12px] leading-none text-[rgba(134,239,172,0.6)]">✕</span>
        </div>
        <div className="px-6 pb-3 pt-3">
          <p className="text-[15px] font-semibold text-[#f1f3f4]">Contact info</p>
          <div data-cam="fields" className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
            {FIELDS.map((f, i) => {
              const on = i < s.filled;
              const typing = live && i === s.filled - 1 && !s.flagged;
              return (
                <label key={f.label} className={cn("block", f.wide && "col-span-2")}>
                  <span className="text-[12.5px] text-[#b0b3b8]">{f.label}<span className="text-[#f28b82]"> *</span></span>
                  <span className={cn("mt-1 flex h-8 items-center rounded border px-3 text-[14px] text-[#e8eaed] transition-colors duration-300", typing ? "border-[#e8eaed] shadow-[0_0_0_1px_#e8eaed]" : "border-[#5c6068]", "bg-[#16181c]")}>
                    {on && <motion.span initial={live ? { opacity: 0, x: -4 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>{f.value}</motion.span>}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        <div data-cam="lower">
        <div className="px-6 pb-4">
          <p className="mt-1 text-[15px] font-semibold text-[#f1f3f4]">Work authorization</p>
          <div data-cam="questions" className="mt-2.5 space-y-3.5">
            {QUESTIONS.map((q, i) => (
              <fieldset key={q} data-cam={`q${i}`} className="rounded-md transition-[outline-color] duration-300"
                style={{ outline: s.flagged ? "2px solid #f59e0b" : "2px solid transparent", outlineOffset: 3 }}>
                <legend className="text-[14px] text-[#e8eaed]">{q}<span className="text-[#f28b82]"> *</span></legend>
                <div className="mt-1.5 flex gap-6">
                  <Radio label="Yes" on={s.answers[i] === "Yes"} cam={`q${i}yes`} />
                  <Radio label="No" on={s.answers[i] === "No"} />
                </div>
              </fieldset>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-2.5">
          <span className="text-[12.5px] text-[#9aa0a6]">Resume: Aisha_Khan_Resume.pdf</span>
          <span data-cam="submit" className="inline-flex h-9 items-center rounded-full bg-[#e8eaed] px-5 text-[14px] font-semibold text-[#16181b]">Submit application</span>
        </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** sensitive-answers.js showSummary(): the note, bottom left, listing what is left for the student. */
export function NeedsYou({ items, show, live }: { items: string[]; show: boolean; live: boolean }) {
  return (
    <motion.div data-cam="needsyou" initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 8 }} transition={{ duration: live ? 0.3 : 0 }}
      className="absolute bottom-5 left-5 z-40 max-w-[320px] rounded-xl border border-[rgba(245,158,11,0.45)] bg-[#0f172a] px-3.5 py-3 text-[13px] leading-[1.45] text-[#e2e8f0] shadow-[0_8px_28px_rgba(0,0,0,0.4)]"
      style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <span className="absolute right-2 top-1.5 text-[18px] leading-none text-[#64748b]">×</span>
      <p className="mb-1 font-bold text-[#fbbf24]">{items.length} question{items.length === 1 ? "" : "s"} left for you</p>
      <p className="mb-1.5 text-[12px] text-[#94a3b8]">We never answer these for you. They are outlined in amber. Save answers in your Preciprocal profile to fill them next time.</p>
      <ul className="m-0 list-disc pl-4">{items.map(i => <li key={i}>{i}</li>)}</ul>
    </motion.div>
  );
}

