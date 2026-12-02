"use client";
// Career Tools as the app renders it: app/(root)/career-tools/page.tsx on
// Dashboard origin/main (ToolPicker, LinkedInForm, OutreachForm, WhatYouGet,
// LoadingCard, LinkedInResults, OutreachResults), with Field from
// components/profile/FormKit.tsx, AppSelect's trigger from
// components/ui/select.tsx and the brand marks from
// components/icons/BrandIcons.tsx. CSS variables are written out as hex.
//
// The page is taller than the film's window, as it is in the app, so it can
// scroll: `scroll` moves the page, the form column sticks under the top bar
// the way the app's `lg:sticky lg:top-[88px]` aside does, and `asideScroll`
// scrolls inside it. Scrolling uses margins and offsets (not transforms) so
// the camera, which measures offsets, sees where things really are.
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Sparkles, Play, Send, Check, Copy, Loader2, Gauge, Edit3, ListChecks, Mail, RefreshCw, CheckCircle2, MessageSquare, Info,
  Target, Star, XCircle, TrendingUp, ChevronDown, Search, AlertTriangle, Users, Zap, ArrowRight, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, DISPLAY, GLASS, PageHeader } from "../app-ui";

const EASE_CAM = [0.62, 0, 0.18, 1] as const;
const EYEBROW = "text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a7f88]";

/**
 * How far the page scrolls before the form column sticks under the top bar:
 * its top in the page, plus the 1px the app's `top-[88px]` leaves above the
 * main area's padding. Checked against the rendered page.
 */
export const STICK = 277;

/** Type `s` out between `at` and `at + ms`. */
export const typed = (s: string, t: number, at: number, ms: number) =>
  t >= at + ms ? s : t <= at ? "" : s.slice(0, Math.max(0, Math.round((s.length * (t - at)) / ms)));

/**
 * A camera or pointer target placed `dy` below its parent. The camera measures
 * the finished, fully scrolled page; a target used before the page scrolls
 * is shifted back down by the distance still to scroll.
 */
export function Ghost({ cam, dy }: { cam: string; dy: number }) {
  return <span aria-hidden="true" data-cam={cam} className="pointer-events-none absolute inset-x-0 h-full" style={{ top: dy }} />;
}

// ── Brand marks (components/icons/BrandIcons.tsx) ──────────────────────────
export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path fill="#fff" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45Z" />
    </svg>
  );
}
/** The Outlook mark, drawn small: the app shows public/brand/outlook.svg. */
export function OutlookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="8" y="3" width="14" height="18" rx="2" fill="#0078D4" />
      <path fill="#28A8EA" d="M8 3h7v6H8z" /><path fill="#0364B8" d="M15 9h7v6h-7z" /><path fill="#14447D" d="M8 15h7v6H8z" />
      <rect x="2" y="6.5" width="11" height="11" rx="1.6" fill="#0A5BC4" />
      <ellipse cx="7.5" cy="12" rx="2.6" ry="3.1" fill="none" stroke="#fff" strokeWidth="1.6" />
    </svg>
  );
}

// ── Form parts ─────────────────────────────────────────────────────────────
function Field({ label, hint, children, cam }: { label: string; hint?: string; children: ReactNode; cam?: string }) {
  return (
    <div data-cam={cam}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-[#d0d3d8]">{label}</span>
        {hint && <span className="truncate text-[11.5px] text-[#5c6068]">{hint}</span>}
      </span>
      {children}
    </div>
  );
}

function Caret() {
  return <span className="ml-px inline-block h-[15px] w-px translate-y-[3px] animate-pulse bg-[#f7f8f8]" />;
}

const FIELD_BASE = "w-full border text-[14px] text-[#f7f8f8] bg-white/[0.03] border-white/[0.08] rounded-[10px]";
const FOCUS = "border-[rgba(110,121,214,0.7)] bg-white/[0.04] shadow-[0_0_0_3px_rgba(110,121,214,0.25)]";

/** `.field`, as an input. */
function Input({ value, placeholder, focus }: { value: string; placeholder: string; focus?: boolean }) {
  return (
    <div className={cn(FIELD_BASE, "flex h-11 items-center overflow-hidden whitespace-nowrap px-3.5 leading-5", focus && FOCUS)}>
      {value ? <span className="truncate">{value}</span> : !focus && <span className="truncate text-[#5c6068]">{placeholder}</span>}
      {focus && <Caret />}
    </div>
  );
}

/** `textarea.field` with AutoTextarea's growth: as tall as its text, never under its rows. */
function Area({ value, placeholder, rows, focus }: { value: string; placeholder: string; rows: number; focus?: boolean }) {
  return (
    <div className={cn(FIELD_BASE, "whitespace-pre-wrap px-3.5 py-[11px] leading-[1.55]", focus && FOCUS)} style={{ minHeight: Math.max(88, rows * 21.7 + 24) }}>
      {value ? value : !focus && <span className="text-[#5c6068]">{placeholder}</span>}
      {focus && <Caret />}
    </div>
  );
}

function Group({ title, children, cam, ghost }: { title: string; children: ReactNode; cam?: string; ghost?: ReactNode }) {
  return (
    <fieldset data-cam={cam} className="relative space-y-4 border-t border-white/[0.06] pt-5 first:border-t-0 first:pt-0">
      {ghost}
      <legend className={cn(EYEBROW, "float-left mb-4 w-full")}>{title}</legend>
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  );
}

function SubmitButton({ label, loadingLabel, loading, cam }: { label: string; loadingLabel: string; loading?: boolean; cam?: string }) {
  return (
    <span data-cam={cam} className={cn(BTN_PRIMARY, "!h-11 w-full justify-center")}>
      {loading ? <><Loader2 className="animate-spin" /> {loadingLabel}</> : <><Sparkles /> {label}</>}
    </span>
  );
}

function Segmented({ value, options }: { value: string; options: { id: string; label: string; icon?: (p: { className?: string }) => ReactNode }[] }) {
  return (
    <div className="flex rounded-lg bg-white/[0.04] p-0.5 ring-1 ring-inset ring-white/[0.06]">
      {options.map(o => {
        const on = value === o.id;
        const I = o.icon;
        return (
          <span key={o.id} className={cn("inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-[12.5px] font-medium transition-colors",
            on ? "bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" : "text-[#7a7f88]")}>
            {I && <I className="h-4 w-4 flex-shrink-0" />}<span className="truncate">{o.label}</span>
          </span>
        );
      })}
    </div>
  );
}

// ── Tool picker ────────────────────────────────────────────────────────────
export type Tool = "linkedin" | "outreach";

function ToolPicker({ active, usage, ghost }: { active: Tool; usage: Record<Tool, string>; ghost?: number }) {
  const tools = [
    { id: "linkedin" as const, title: "LinkedIn profile", desc: "Score your headline and About section, and get rewrites to paste in.", icon: <LinkedInIcon className="h-5 w-5" /> },
    { id: "outreach" as const, title: "Cold outreach", desc: "Write an email or LinkedIn message to a recruiter, hiring manager or alum.", icon: <Send className="h-[18px] w-[18px] text-[#d0d3d8]" /> },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {tools.map(t => {
        const on = active === t.id;
        return (
          <div key={t.id} data-cam={`pick-${t.id}`} className={cn("relative flex items-start gap-4 rounded-2xl p-5 text-left transition-all duration-300",
            on ? "bg-white/[0.05] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16),0_8px_24px_-12px_rgba(0,0,0,0.6)]" : "bg-white/[0.015] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]")}>
            {ghost !== undefined && <Ghost cam={`pick-${t.id}-at-top`} dy={ghost} />}
            <span className={cn("flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-colors", on ? "bg-white/[0.08] ring-white/[0.14]" : "bg-white/[0.03] ring-white/[0.07]")}>{t.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-3">
                <span className={cn("text-[14.5px] font-semibold", on ? "text-white" : "text-[#d0d3d8]")}>{t.title}</span>
                <span className={cn("flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full transition-colors", on ? "bg-white text-black" : "ring-1 ring-inset ring-white/[0.15]")}>
                  {on && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </span>
              <span className="mt-1 block text-[12.5px] leading-relaxed text-[#7a7f88]">{t.desc}</span>
              <span className="mt-2.5 block text-[11.5px] tabular-nums text-[#5c6068]">{usage[t.id]}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── Forms ──────────────────────────────────────────────────────────────────
export type OutreachValues = {
  platform: "email" | "linkedin"; purpose: "job-inquiry" | "referral-request" | "networking" | "follow-up"; tone: "Professional" | "Casual" | "Bold and direct";
  name: string; role: string; company: string; context: string; background: string; jobTitle?: string; jobDesc?: string;
};
type OutreachFocus = "name" | "role" | "company" | "context" | "background" | null;

/** OutreachForm. `ghosts` places targets for moments before the page and the form column scroll. */
export function OutreachFormView({ v, focus, loading, ghosts }: { v: OutreachValues; focus?: OutreachFocus; loading?: boolean; ghosts?: { purpose?: number; who?: number } }) {
  const purposes = [{ id: "job-inquiry", label: "Job inquiry" }, { id: "referral-request", label: "Referral request" }, { id: "networking", label: "Networking" }, { id: "follow-up", label: "After applying" }] as const;
  const job = v.purpose === "job-inquiry" || v.purpose === "follow-up";
  return (
    <div className="space-y-5">
      <Group title="The message">
        <Field label="Send by"><Segmented value={v.platform} options={[{ id: "email", label: "Email", icon: OutlookIcon }, { id: "linkedin", label: "LinkedIn", icon: LinkedInIcon }]} /></Field>
        <Field label="Purpose">
          <div className="grid grid-cols-2 gap-2">
            {purposes.map(p => (
              <span key={p.id} data-cam={`purpose-${p.id}`} className={cn("relative flex h-9 items-center rounded-lg px-3 text-left text-[12.5px] font-medium ring-1 ring-inset transition-colors duration-200",
                v.purpose === p.id ? "bg-white/[0.08] text-white ring-white/[0.16]" : "text-[#8a8f98] ring-white/[0.07]")}>
                {ghosts?.purpose !== undefined && <Ghost cam={`purpose-${p.id}-at-top`} dy={ghosts.purpose} />}
                {p.label}
              </span>
            ))}
          </div>
        </Field>
        <Field label="Tone">
          <div className="flex h-11 w-full items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-left text-sm text-[#f7f8f8]">
            <span className="truncate">{v.tone}</span><ChevronDown className="h-4 w-4 text-slate-400" />
          </div>
        </Field>
      </Group>
      <Group title="Who it is for" cam="who" ghost={ghosts?.who !== undefined ? <Ghost cam="who-at-top" dy={ghosts.who} /> : undefined}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name" hint="Optional"><Input value={v.name} placeholder="Sarah Chen" focus={focus === "name"} /></Field>
          <Field label="Their role"><Input value={v.role} placeholder="Engineering manager" focus={focus === "role"} /></Field>
        </div>
        <Field label="Company"><Input value={v.company} placeholder="e.g. Stripe" focus={focus === "company"} /></Field>
        <Field label="What you know about them" hint="Makes it personal"><Area rows={2} value={v.context} placeholder="A recent post, a mutual connection, a shared school or project" focus={focus === "context"} /></Field>
      </Group>
      {job && (
        <Group title="The job">
          <Field label="Job title"><Input value={v.jobTitle ?? ""} placeholder="e.g. Data analyst" /></Field>
          <Field label="Job description" hint="Optional"><Area rows={3} value={v.jobDesc ?? ""} placeholder="Paste the key requirements" /></Field>
        </Group>
      )}
      <Group title="About you" cam="about-you">
        <Field label="Your background" hint="Uses your profile if blank"><Area rows={2} value={v.background} placeholder="e.g. MS in Business Analytics, interned on a pricing team" focus={focus === "background"} /></Field>
      </Group>
      <SubmitButton label="Write messages" loadingLabel="Writing..." loading={loading} cam="write" />
      <span className="flex h-10 items-center justify-between gap-3 rounded-lg px-3.5 text-[12.5px] text-[#8a8f98] ring-1 ring-inset ring-white/[0.06]">
        <span className="truncate">Or start from one of 40 templates</span><ArrowRight className="h-3.5 w-3.5 flex-shrink-0" />
      </span>
    </div>
  );
}

export type LinkedInValues = { headline: string; about: string; experience: string; targetRole: string; industry: string };
type LinkedInFocus = "headline" | "about" | "experience" | "targetRole" | "industry" | null;

export function LinkedInFormView({ v, focus, loading, ghosts }: { v: LinkedInValues; focus?: LinkedInFocus; loading?: boolean; ghosts?: { headline?: number } }) {
  const ready = !!(v.headline.trim() || v.about.trim());
  return (
    <div className="space-y-5">
      <Group title="Your profile now">
        <div className="relative" data-cam="headline">
          {ghosts?.headline !== undefined && <Ghost cam="headline-at-top" dy={ghosts.headline} />}
          <Field label="Headline"><Input value={v.headline} placeholder="e.g. Data analyst | SQL, Python, Tableau" focus={focus === "headline"} /></Field>
        </div>
        <Field label="About" hint="Leave blank if you have none" cam="about"><Area rows={5} value={v.about} placeholder="Paste your current About section" focus={focus === "about"} /></Field>
        <Field label="Most recent role" hint="Optional"><Area rows={2} value={v.experience} placeholder="e.g. Built dashboards for the sales team as a data intern" focus={focus === "experience"} /></Field>
      </Group>
      <Group title="What you are aiming for" cam="aim">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target role"><Input value={v.targetRole} placeholder="e.g. Data analyst" focus={focus === "targetRole"} /></Field>
          <Field label="Industry"><Input value={v.industry} placeholder="e.g. Fintech" focus={focus === "industry"} /></Field>
        </div>
      </Group>
      <SubmitButton label="Optimise profile" loadingLabel="Analysing..." loading={loading} cam="optimise" />
      {!ready && <p className="-mt-2 text-center text-[11.5px] text-[#5c6068]">Add your headline or About section to start.</p>}
    </div>
  );
}

// ── Before a run, and while it runs ────────────────────────────────────────
export function WhatYouGet({ tool }: { tool: Tool }) {
  const li = tool === "linkedin";
  const items: { icon: LucideIcon; title: string; text: string }[] = li
    ? [
        { icon: Gauge, title: "A profile score", text: "How strong your headline and About read for your target role, and how visible they are in search." },
        { icon: Edit3, title: "Rewrites to copy", text: "A new headline with other options, and a rewritten About section with the keywords it adds." },
        { icon: ListChecks, title: "Quick wins", text: "Small changes to make next, plus missing keywords and skills to add." },
      ]
    : [
        { icon: Mail, title: "Messages to send", text: "A recommended message and other versions, each written for the person and company you name." },
        { icon: RefreshCw, title: "A follow-up", text: "A short follow-up for when you have not heard back, with when to send it." },
        { icon: CheckCircle2, title: "What to change", text: "Ways to make it more personal, and what to avoid." },
      ];
  return (
    <section data-cam="whatyouget" className={cn(GLASS, "flex min-h-[420px] flex-col justify-center p-10")}>
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.05] ring-1 ring-inset ring-white/[0.08]">
        {li ? <LinkedInIcon className="h-5 w-5" /> : <Send className="h-5 w-5 text-[#d0d3d8]" />}
      </span>
      <h2 className={cn("mt-5 text-[22px] font-semibold tracking-[-0.02em] text-white", DISPLAY)}>{li ? "Your results show up here" : "Your messages show up here"}</h2>
      <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[#8a8f98]">
        {li ? "Paste your current headline or About section and choose Optimise profile." : "Name the company or the person’s role, add what you know about them, and choose Write messages."}
      </p>
      {/* xl:grid-cols-3 in the app; the film's window is 1280 wide, so xl applies. */}
      <ol className="mt-8 grid grid-cols-3 gap-3">
        {items.map(({ icon: I, title, text }, i) => (
          <li key={title} className="rounded-xl bg-white/[0.02] p-4 ring-1 ring-inset ring-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] ring-1 ring-inset ring-white/[0.08]"><I className="h-4 w-4 text-[#d0d3d8]" /></span>
              <span className="text-[11px] font-medium tabular-nums text-[#5c6068]">0{i + 1}</span>
            </div>
            <p className="mt-3 text-[13.5px] font-medium text-white">{title}</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#7a7f88]">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LoadingCard({ tool }: { tool: Tool }) {
  const li = tool === "linkedin";
  return (
    <section className={cn(GLASS, "flex h-full min-h-[420px] flex-col items-center justify-center px-6 py-20 text-center")}>
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.08]">
        {li ? <LinkedInIcon className="h-5 w-5" /> : <Send className="h-5 w-5 text-[#d0d3d8]" />}
        <Loader2 className="absolute -bottom-1.5 -right-1.5 h-5 w-5 animate-spin rounded-full bg-[#151618] p-0.5 text-white" />
      </div>
      <p className="mt-5 text-[14.5px] font-medium text-white">{li ? "Reading your LinkedIn profile" : "Writing your messages"}</p>
      <p className="mt-1 max-w-sm text-[12.5px] text-[#7a7f88]">{li ? "Scoring it for search and rewriting your headline and About section." : "A recommended version, other options and a follow-up."}</p>
      <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full w-1/3 animate-[ctSweep_1.4s_ease-in-out_infinite] rounded-full bg-white/60" /><style>{"@keyframes ctSweep{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}"}</style></div>
    </section>
  );
}

// ── Result parts ───────────────────────────────────────────────────────────
function CopyButton({ label = "Copy", copied, cam }: { label?: string; copied?: boolean; cam?: string }) {
  return (
    <span data-cam={cam} className="inline-flex h-7 flex-shrink-0 items-center gap-1.5 rounded-md bg-white/[0.03] px-2.5 text-[12px] font-medium text-[#8a8f98] ring-1 ring-inset ring-white/[0.07]">
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copied" : label}
    </span>
  );
}

function Card({ icon: I, title, aside, children, cam }: { icon?: LucideIcon; title?: string; aside?: ReactNode; children: ReactNode; cam?: string }) {
  return (
    <section data-cam={cam} className={cn(GLASS, "p-5")}>
      {title && (
        <header className="mb-4 flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2.5 text-[14px] font-semibold text-white">
            {I && <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04] ring-1 ring-inset ring-white/[0.08]"><I className="h-3.5 w-3.5 text-[#d0d3d8]" /></span>}
            {title}
          </h3>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

function TextBlock({ label, text, copyLabel, strong, cam, copied }: { label: string; text: string; copyLabel?: string; strong?: boolean; cam?: string; copied?: boolean }) {
  return (
    <div data-cam={cam} className="rounded-xl bg-white/[0.025] ring-1 ring-inset ring-white/[0.07]">
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <span className={EYEBROW}>{label}</span>
        <CopyButton label={copyLabel} copied={copied} cam={cam ? `${cam}-copy` : undefined} />
      </div>
      <p className={cn("whitespace-pre-wrap px-4 pb-4 pt-2 leading-relaxed", strong ? "text-[14.5px] font-medium text-white" : "text-[13.5px] text-[#f7f8f8]")}>{text}</p>
    </div>
  );
}

function Collapsible({ title, badge }: { title: string; badge?: string }) {
  return (
    <div className={cn(GLASS, "overflow-hidden")}>
      <div className="flex h-12 w-full items-center justify-between gap-3 px-5">
        <span className="flex items-center gap-2"><span className="text-[13.5px] font-medium text-white">{title}</span>{badge && <span className="text-[11px] tabular-nums text-[#7a7f88]">{badge}</span>}</span>
        <ChevronDown className="h-4 w-4 text-[#7a7f88]" />
      </div>
    </div>
  );
}

// ── Outreach results ───────────────────────────────────────────────────────
export type OutreachVersion = { subject: string | null; body: string; approach: string; bestFor?: string; openingHook?: string };
export type OutreachResult = {
  primaryMessage: OutreachVersion & { openingHook: string };
  alternativeVersions: (OutreachVersion & { bestFor: string })[];
  followUpTemplate: { timing: string; subject: string; body: string };
  personalizationTips: string[]; doNotDo: string[]; responseRateAdvice: string;
};

export function OutreachResultsView({ data, platform, version = "primary", copied }: { data: OutreachResult; platform: "email" | "linkedin"; version?: "primary" | 0 | 1; copied?: boolean }) {
  const msg = version === "primary" ? data.primaryMessage : data.alternativeVersions[version];
  const versions = [{ key: "primary" as const, label: "Recommended" }, ...data.alternativeVersions.map((_, i) => ({ key: i as 0 | 1, label: `Option ${i + 2}` }))];
  return (
    <div className="space-y-4">
      <Card icon={MessageSquare} title={platform === "linkedin" ? "LinkedIn messages" : "Cold emails"} cam="messages"
        aside={
          <div data-cam="versions" className="inline-flex rounded-lg bg-white/[0.04] p-0.5 ring-1 ring-inset ring-white/[0.06]">
            {versions.map(tab => (
              <span key={String(tab.key)} data-cam={`version-${String(tab.key)}`} className={cn("h-7 whitespace-nowrap rounded-md px-3 text-[12px] font-medium leading-7 transition-colors",
                version === tab.key ? "bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" : "text-[#7a7f88]")}>{tab.label}</span>
            ))}
          </div>
        }>
        <div className="space-y-3">
          {(msg.approach || msg.bestFor) && (
            <div className={cn("grid grid-cols-1 gap-2", msg.approach && msg.bestFor && "grid-cols-2")}>
              {msg.approach && (
                <div data-cam="approach" className="flex items-start gap-2.5 rounded-lg bg-white/[0.02] px-3.5 py-2.5 ring-1 ring-inset ring-white/[0.06]">
                  <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#7a7f88]" />
                  <p className="text-[12.5px] leading-relaxed text-[#d0d3d8]"><span className="text-[#7a7f88]">Approach: </span>{msg.approach}</p>
                </div>
              )}
              {msg.bestFor && (
                <div className="flex items-start gap-2.5 rounded-lg bg-white/[0.02] px-3.5 py-2.5 ring-1 ring-inset ring-white/[0.06]">
                  <Target className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#7a7f88]" />
                  <p className="text-[12.5px] leading-relaxed text-[#d0d3d8]"><span className="text-[#7a7f88]">Best when: </span>{msg.bestFor}</p>
                </div>
              )}
            </div>
          )}
          {platform === "email" && msg.subject && <TextBlock label="Subject line" text={msg.subject} strong cam="subject" />}
          <TextBlock label="Message" text={msg.body} copyLabel="Copy message" cam="body" copied={copied} />
          {msg.openingHook && (
            <div data-cam="hook" className="flex items-start gap-2.5 rounded-lg bg-amber-400/[0.05] px-3.5 py-2.5 ring-1 ring-inset ring-amber-400/15">
              <Star className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-300" />
              <p className="text-[12.5px] leading-relaxed text-[#d0d3d8]"><span className="text-amber-200">Opening hook: </span>&ldquo;{msg.openingHook}&rdquo;</p>
            </div>
          )}
        </div>
      </Card>

      <Card icon={RefreshCw} title="Follow-up" cam="followup" aside={<span className="max-w-[50%] truncate text-right text-[12px] text-[#7a7f88]">{data.followUpTemplate.timing}</span>}>
        <div className="space-y-3">
          {platform === "email" && <TextBlock label="Subject" text={data.followUpTemplate.subject} />}
          <TextBlock label="Message" text={data.followUpTemplate.body} />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card icon={CheckCircle2} title="Make it personal" cam="personal">
          <ul className="space-y-2.5">
            {data.personalizationTips.map(tip => <li key={tip} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#d0d3d8]"><Check className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-emerald-300" />{tip}</li>)}
          </ul>
        </Card>
        <Card icon={XCircle} title="Avoid" cam="avoid">
          <ul className="space-y-2.5">
            {data.doNotDo.map(d => <li key={d} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#d0d3d8]"><XCircle className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-rose-300" />{d}</li>)}
          </ul>
        </Card>
      </div>

      <Card icon={TrendingUp} title="What to expect">
        <p className="text-[13.5px] leading-relaxed text-[#d0d3d8]">{data.responseRateAdvice}</p>
      </Card>
    </div>
  );
}

// ── LinkedIn results ───────────────────────────────────────────────────────
export type LinkedInResult = {
  overallScore: number; overallVerdict: string;
  headline: { currentScore: number; problem: string; rewritten: string; alternatives: string[]; whyItWorks: string };
  about: { currentScore: number; problems: string[]; rewritten: string; keywordsAdded: string[]; whyItWorks: string };
  seoScore: { current: number; potential: number; missingKeywords: string[]; explanation: string };
  quickWins: { action: string; impact: "high" | "medium"; timeRequired: string; reason: string }[];
  sectionRecommendations: { skills: string[] };
};

export const scoreTone = (s: number) => (s >= 75 ? { c: "#34d399", t: "Strong" } : s >= 50 ? { c: "#fbbf24", t: "Needs work" } : { c: "#f87171", t: "Weak" });

function ScoreRing({ score, live }: { score: number; live: boolean }) {
  const r = 30, circ = 2 * Math.PI * r, { c } = scoreTone(score);
  return (
    <div data-cam="ring" className="relative h-[76px] w-[76px] flex-shrink-0">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
        <motion.circle cx="38" cy="38" r={r} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round"
          initial={live ? { strokeDasharray: `0 ${circ}` } : false} animate={{ strokeDasharray: `${(score / 100) * circ} ${circ}` }} transition={{ duration: 0.9, delay: 0.2, ease: [0.4, 0, 0.2, 1] }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[19px] font-semibold leading-none tabular-nums text-white">{score}</span>
        <span className="mt-0.5 text-[10px] text-[#5c6068]">of 100</span>
      </div>
    </div>
  );
}

function ScoreChip({ score }: { score: number }) {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-white/[0.04] px-2 text-[11.5px] font-medium tabular-nums text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]">
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: scoreTone(score).c }} />{score}/100
    </span>
  );
}

const CHIP = "inline-flex h-6 items-center rounded-md bg-white/[0.04] px-2.5 text-[12px] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]";

/** `live` grows the score ring and search bar in; `copied` shows the headline rewrite copied. */
export function LinkedInResultsView({ data, live, copied }: { data: LinkedInResult; live: boolean; copied?: boolean }) {
  const tone = scoreTone(data.overallScore);
  return (
    <div className="space-y-4">
      <section data-cam="strength" className={cn(GLASS, "p-6")}>
        <div className="flex items-center gap-5">
          <ScoreRing score={data.overallScore} live={live} />
          <div className="min-w-0 flex-1">
            <p className={EYEBROW}>Profile strength</p>
            <p className={cn("mt-1 text-[20px] font-semibold tracking-[-0.01em] text-white", DISPLAY)}>{tone.t}</p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#8a8f98]">{data.overallVerdict}</p>
          </div>
        </div>
        <div data-cam="seo" className="mt-5 border-t border-white/[0.06] pt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[12.5px] text-[#8a8f98]"><Search className="h-3.5 w-3.5" /> Search visibility</span>
            <span className="text-[12.5px] tabular-nums text-white">{data.seoScore.current}<span className="mx-1.5 text-[#5c6068]">to</span><span className="text-emerald-300">{data.seoScore.potential}</span></span>
          </div>
          <div className="relative h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div className="absolute inset-y-0 left-0 rounded-full bg-emerald-400/30" initial={live ? { width: 0 } : false} animate={{ width: `${data.seoScore.potential}%` }} transition={{ duration: 0.9, delay: 0.5, ease: EASE_CAM }} />
            <motion.div className="absolute inset-y-0 left-0 rounded-full bg-white/60" initial={live ? { width: 0 } : false} animate={{ width: `${data.seoScore.current}%` }} transition={{ duration: 0.7, delay: 0.3, ease: EASE_CAM }} />
          </div>
          <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#7a7f88]">{data.seoScore.explanation}</p>
        </div>
      </section>

      <Card icon={Edit3} title="Headline" aside={<ScoreChip score={data.headline.currentScore} />} cam="hl-card">
        <div className="space-y-3">
          <div data-cam="hl-problem" className="flex items-start gap-2.5 rounded-xl bg-rose-500/[0.05] px-4 py-3 ring-1 ring-inset ring-rose-500/15">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-rose-300" />
            <p className="text-[13px] leading-relaxed text-[#d0d3d8]">{data.headline.problem}</p>
          </div>
          <TextBlock label="Rewritten" text={data.headline.rewritten} strong cam="hl-rewritten" copied={copied} />
          <p className="px-1 text-[12.5px] leading-relaxed text-[#7a7f88]">{data.headline.whyItWorks}</p>
        </div>
        <div data-cam="hl-options" className="mt-4 border-t border-white/[0.06] pt-4">
          <p className={cn(EYEBROW, "mb-2.5")}>Other options</p>
          <ul className="space-y-2">
            {data.headline.alternatives.map(alt => (
              <li key={alt} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.02] px-3.5 py-2.5 ring-1 ring-inset ring-white/[0.06]">
                <p className="flex-1 text-[13px] leading-relaxed text-[#f7f8f8]">{alt}</p><CopyButton />
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card icon={Users} title="About section" aside={<ScoreChip score={data.about.currentScore} />} cam="ab-card">
        <ul className="mb-3 space-y-2">
          {data.about.problems.map(p => (
            <li key={p} className="flex items-start gap-2.5 rounded-xl bg-rose-500/[0.05] px-4 py-2.5 ring-1 ring-inset ring-rose-500/15">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-rose-300" />
              <p className="text-[13px] leading-relaxed text-[#d0d3d8]">{p}</p>
            </li>
          ))}
        </ul>
        <TextBlock label="Rewritten" text={data.about.rewritten} copyLabel="Copy all" cam="ab-rewritten" />
        <div data-cam="keywords" className="mt-4">
          <p className={cn(EYEBROW, "mb-2")}>Keywords added</p>
          <div className="flex flex-wrap gap-1.5">{data.about.keywordsAdded.map(kw => <span key={kw} className={CHIP}>{kw}</span>)}</div>
        </div>
      </Card>

      <Card icon={Zap} title="Quick wins" cam="wins">
        <ol className="divide-y divide-white/[0.05]">
          {data.quickWins.map((w, i) => (
            <li key={w.action} className="flex items-start gap-3.5 py-3 first:pt-0 last:pb-0">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-white/[0.05] text-[11.5px] font-semibold tabular-nums text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13.5px] font-medium text-white">{w.action}</p>
                  {w.impact === "high" && <span className="inline-flex h-5 items-center rounded bg-amber-400/10 px-1.5 text-[10.5px] font-medium text-amber-300">High impact</span>}
                  {w.timeRequired && <span className="text-[11.5px] text-[#5c6068]">{w.timeRequired}</span>}
                </div>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#8a8f98]">{w.reason}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Collapsible title="Missing keywords" badge={String(data.seoScore.missingKeywords.length)} />
      <Collapsible title="Skills and sections" badge={String(data.sectionRecommendations.skills.length)} />
    </div>
  );
}

// ── The page ───────────────────────────────────────────────────────────────
/**
 * The whole Career Tools page. `scroll` is how far the page has scrolled and
 * `asideScroll` how far the form column has scrolled inside itself.
 */
export function CareerToolsPage({ tool, usage, form, results, scroll = 0, asideScroll = 0, live }: {
  tool: Tool; usage: Record<Tool, string>; form: ReactNode; results: ReactNode; scroll?: number; asideScroll?: number; live: boolean;
}) {
  const move = { duration: 0.9, ease: EASE_CAM };
  return (
    <motion.div className="space-y-5 py-2" initial={false} animate={{ marginTop: -scroll }} transition={live ? move : { duration: 0 }}>
      <PageHeader icon={Sparkles} title="Career Tools" sub="Polish your LinkedIn profile and write outreach that gets read" crumbs={["Career Tools"]}
        actions={<span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>} />
      <div className="relative">
        {/* Picker targets as they sit before the page scrolls ("pick-<tool>-at-top"). */}
        <ToolPicker active={tool} usage={usage} ghost={scroll} />
      </div>
      <div className="grid grid-cols-[minmax(0,440px)_minmax(0,1fr)] items-start gap-5">
        <motion.aside data-cam="aside" className={cn(GLASS, "relative max-h-[656px] overflow-hidden p-6")} initial={false}
          animate={{ top: Math.max(0, scroll - STICK) }} transition={live ? move : { duration: 0 }}>
          <motion.div initial={false} animate={{ marginTop: -asideScroll }} transition={live ? move : { duration: 0 }}>
            {form}
          </motion.div>
        </motion.aside>
        <div data-cam="results" className="min-w-0">{results}</div>
      </div>
    </motion.div>
  );
}
