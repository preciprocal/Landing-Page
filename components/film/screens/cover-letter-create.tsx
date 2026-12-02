"use client";
// The New Cover Letter page as the app renders it at a desktop width:
// app/(root)/cover-letter/create/page.tsx (PageHeader, the "Written from"
// strip, the job and style form, the letter card with its AuthenticityPanel)
// and lib/ai/writing-check.ts for what the checks say. Dashboard origin/main,
// read 2026-12-01. CSS variables are written as hex.
//
// The page is taller than the window, so it scrolls: a negative top margin
// (the film measures camera targets with offsetTop, which a margin moves and
// a transform would not), with the letter card held 23px below the top bar
// the way `xl:sticky xl:top-[88px]` holds it under the 65px header.
import { animate, motion, useMotionValue } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  Pen, Shield, Play, History, FileText, Download, Copy, Check, Wand2, Loader2, CheckCircle2, RefreshCw, ChevronDown, Save, FileDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PILL, BTN_PRIMARY, BTN_SECONDARY, DISPLAY, GLASS, PageHeader } from "../app-ui";
import { EASE } from "../parts";

/** lib/ai/writing-check.ts, as the API returns it with every letter. */
export type Authenticity = {
  aiTells: { phrase: string; suggestion: string }[];
  unsupported: { text: string; kind: "number" | "tool" }[];
  companyMentions: number;
  verdict: "ready" | "review" | "rework";
};

const FIELD = "w-full h-11 px-3.5 text-[14px] leading-5 text-[#f7f8f8] bg-white/[0.03] border border-white/[0.08] rounded-[10px]";
const AREA = "w-full px-3.5 py-[11px] text-[14px] leading-[1.55] text-[#f7f8f8] bg-white/[0.03] border border-white/[0.08] rounded-[10px] min-h-[88px] whitespace-pre-wrap";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-[#d0d3d8]">{label}</span>
        {hint && <span className="truncate text-[11.5px] text-[#5c6068]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Part({ n, title, desc, first, children }: { n: number; title: string; desc: string; first?: boolean; children: ReactNode }) {
  return (
    <section className={cn(!first && "mt-7 border-t border-white/[0.06] pt-6")}>
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-[11px] font-semibold tabular-nums text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]">{n}</span>
        <div className="min-w-0">
          <h2 className={cn("text-[15px] font-semibold leading-6 text-white", DISPLAY)}>{title}</h2>
          <p className="text-[12.5px] text-[#7a7f88]">{desc}</p>
        </div>
      </div>
      <div className="space-y-4 pl-9">{children}</div>
    </section>
  );
}

function ReadyChip({ ok, label, neutral }: { ok: boolean; label: string; neutral?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[#d0d3d8]">
      <span className={cn("h-1.5 w-1.5 rounded-full transition-colors duration-300", ok ? "bg-emerald-400" : neutral ? "bg-white/[0.2]" : "bg-amber-400")} aria-hidden="true" />
      {label}
    </span>
  );
}

/** AuthenticityPanel, line for line. */
function Checks({ a, company }: { a: Authenticity; company: string }) {
  const head = {
    ready: { text: "Reads like you, and every claim is in your resume", cls: "text-emerald-400 border-emerald-500/25 bg-emerald-500/[0.05]" },
    review: { text: "Worth a quick read before you send it", cls: "text-amber-300 border-amber-500/25 bg-amber-500/[0.05]" },
    rework: { text: "Fix these before sending", cls: "text-red-300 border-red-500/25 bg-red-500/[0.05]" },
  }[a.verdict];
  const numbers = a.unsupported.filter(u => u.kind === "number");
  const tools = a.unsupported.filter(u => u.kind === "tool");
  return (
    <div data-cam="checks" className={cn("rounded-xl border p-3", head.cls)}>
      <p className="text-xs font-semibold">{head.text}</p>
      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
        {numbers.length > 0 && <li><span className="font-semibold text-red-300">Not in your resume: </span>{numbers.map(n => n.text).join(", ")}. Remove these numbers or add them to your resume if they are true. A recruiter will ask.</li>}
        {tools.length > 0 && <li><span className="font-semibold text-amber-300">Check these tools: </span>{tools.map(t => t.text).join(", ")} {tools.length === 1 ? "is" : "are"} not in your resume. Fine if the letter says you want to learn {tools.length === 1 ? "it" : "them"}, not if it claims experience.</li>}
        {a.aiTells.map(t => <li key={t.phrase}><span className="font-semibold text-amber-300">Sounds like AI: </span>&ldquo;{t.phrase}&rdquo;. {t.suggestion}</li>)}
        {company && a.companyMentions === 0 && <li><span className="font-semibold text-amber-300">Generic: </span>the letter never names {company}. Add one line on why this company.</li>}
        {a.verdict === "ready" && <li>No stock AI phrases, every number and tool is in your own material, and it names the company.</li>}
      </ul>
    </div>
  );
}

export type LetterState = {
  role: string; company: string; jd: string;
  tone: string;
  profile: string; resumes: number;
  /** "Write like me": open, the sample in the box, and the saved one. */
  voiceOpen: boolean; sample: string; savedSample: string;
  /** The right card: generating, the letter and its checks. */
  generating: boolean; fact?: string;
  letter: string; seconds?: number; checks?: Authenticity;
  copied?: boolean; menu?: boolean; menuHover?: boolean; saved?: boolean;
};

const TONES = ["professional", "enthusiastic", "formal", "friendly", "confident"];

/** Moves the page up by `scroll` px and keeps the letter card sticky, measured from the real layout. */
export function CoverLetterCreate({ s, left, scroll, scrollFrom, scrollDelay = 0, live }: {
  s: LetterState; left: number; scroll: number; scrollFrom?: number; scrollDelay?: number; live: boolean;
}) {
  const sv = useMotionValue(live ? scrollFrom ?? scroll : scroll);
  const mt = useMotionValue(-(live ? scrollFrom ?? scroll : scroll));
  const shift = useMotionValue(0);
  const grid = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), formCard = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState({ top: 0, room: 0 });
  // Where the grid starts and how far the card can travel inside it (the form is the taller column).
  useLayoutEffect(() => {
    const g = grid.current, c = card.current, f = formCard.current;
    if (!g || !c || !f) return;
    const next = { top: g.offsetTop, room: Math.max(0, f.offsetHeight - c.offsetHeight) };
    setGeo(g => (g.top === next.top && g.room === next.room ? g : next));
  }, [s]);
  useEffect(() => {
    const place = (v: number) => { mt.set(-v); shift.set(Math.min(geo.room, Math.max(0, v - geo.top - 1))); };
    place(sv.get());
    return sv.on("change", place);
  }, [sv, mt, shift, geo]);
  useEffect(() => {
    if (!live) { sv.set(scroll); return; }
    const c = animate(sv, scroll, { duration: 0.9, delay: scrollDelay, ease: [0.62, 0, 0.18, 1] });
    return () => c.stop();
  }, [sv, scroll, scrollDelay, live]);

  const words = s.letter.split(/\s+/).filter(Boolean).length;
  return (
    <motion.div className="relative space-y-4 pt-4" style={{ marginTop: mt }}>
      <PageHeader icon={Pen} title="New Cover Letter" sub="A personalised, professional letter for one role" crumbs={["Cover Letters", "New"]}
        actions={<>
          <span className={cn(BTN_PILL, "[&>svg]:h-4 [&>svg]:w-4")}><Shield /> {left} left</span>
          <span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span>
          <span className={BTN_SECONDARY}><History /> History</span>
        </>} />

      <div data-cam="from" className={cn(GLASS, "flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5 text-[12.5px]")}>
        <span className="text-[#7a7f88]">Written from</span>
        <ReadyChip ok label={`${s.profile} profile`} />
        <ReadyChip ok={s.resumes > 0} label={`${s.resumes} resume${s.resumes === 1 ? "" : "s"}`} />
        <ReadyChip ok={!!s.savedSample} neutral label={s.savedSample ? "Your writing voice" : "No writing sample"} />
      </div>

      <div ref={grid} className="grid grid-cols-2 items-start gap-4">
        <div ref={formCard} data-cam="form" className={cn(GLASS, "p-6")}>
          <Part first n={1} title="The job" desc="The full posting gives the closest match to what the employer asks for.">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Role"><span className={cn(FIELD, "flex items-center truncate")}>{s.role}</span></Field>
              <Field label="Company" hint="optional"><span className={cn(FIELD, "flex items-center truncate")}>{s.company}</span></Field>
            </div>
            <div data-cam="jd">
              <Field label="Job description" hint={s.jd ? `${s.jd.length.toLocaleString("en-US")} characters` : "optional"}>
                {s.jd
                  ? <motion.p key="jd" className={AREA} initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>{s.jd}</motion.p>
                  : <p className={cn(AREA, "min-h-[152px] text-[#5c6068]")}>Paste the job description here...</p>}
              </Field>
            </div>
            {s.jd && <p className="-mt-2 text-[12px] text-[#7a7f88]">Clear description</p>}
          </Part>

          <Part n={2} title="The style" desc="How the letter should sound.">
            <Field label="Tone">
              <div className="flex flex-wrap gap-1.5">
                {TONES.map(t => (
                  <span key={t} className={cn("inline-flex h-8 items-center rounded-full px-3.5 text-[12.5px] font-medium capitalize",
                    s.tone === t ? "bg-white/[0.1] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]" : "text-[#8a8f98] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]")}>{t}</span>
                ))}
              </div>
            </Field>
            <div data-cam="voice" className="rounded-xl bg-white/[0.02] ring-1 ring-inset ring-white/[0.07]">
              <div data-cam="voicehead" className="flex h-11 w-full items-center justify-between gap-3 px-4 text-left">
                <span className="flex items-center gap-2 text-[13px] text-[#f7f8f8]">
                  Write like me
                  {s.savedSample && <motion.span initial={live ? { opacity: 0, scale: 0.8 } : false} animate={{ opacity: 1, scale: 1 }} className="inline-flex h-5 items-center gap-1 rounded-full bg-emerald-400/10 px-2 text-[10.5px] text-emerald-200">On</motion.span>}
                </span>
                <ChevronDown className={cn("h-4 w-4 text-[#7a7f88] transition-transform duration-300", s.voiceOpen && "rotate-180")} />
              </div>
              {s.voiceOpen && (
                <div className="space-y-2.5 px-4 pb-4">
                  <p className="text-[12.5px] leading-relaxed text-[#8a8f98]">Paste a few paragraphs you wrote yourself: an email, a post, a past cover letter. Letters will match how you sound. Only the voice is used, never the content.</p>
                  {s.sample
                    ? <motion.p key="sample" data-cam="sample" className={AREA} initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>{s.sample}</motion.p>
                    : <p data-cam="sample" className={cn(AREA, "min-h-[131px] text-[#5c6068]")}>Something you wrote, in your own words...</p>}
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] tabular-nums text-[#7a7f88]">{s.sample.length}/2500</span>
                    <span data-cam="savevoice" className={cn(BTN_SECONDARY, "!h-8 !text-[12.5px]", s.sample.trim() === s.savedSample.trim() && "opacity-40")}>{s.sample.trim() ? "Save my voice" : "Remove"}</span>
                  </div>
                </div>
              )}
            </div>
          </Part>

          <div className="mt-6 flex gap-2.5 border-t border-white/[0.06] pt-5">
            <span data-cam="write" className={cn(BTN_PRIMARY, "flex-1 justify-center", s.generating && "opacity-50")}>
              {s.generating ? <><Loader2 className="animate-spin" /> Writing your letter</> : <><Wand2 /> {s.letter ? "Write it again" : "Write my letter"}</>}
            </span>
            {s.letter && <span className={BTN_SECONDARY}><RefreshCw className="!h-3.5 !w-3.5" /><span>Start over</span></span>}
          </div>
        </div>

        <motion.div ref={card} data-cam="card" className={cn(GLASS, "relative flex min-h-[460px] flex-col p-6")} style={{ top: shift }}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className={cn("text-[15px] font-semibold text-white", DISPLAY)}>Your letter</h2>
              <p className="truncate text-[12px] text-[#7a7f88]">
                {s.letter && !s.generating ? `${words} words · written from your resume · ${(s.seconds ?? 0).toFixed(1)}s` : "It appears here, ready to edit and save"}
              </p>
            </div>
            {s.letter && !s.generating && (
              <div className="flex flex-shrink-0 items-center gap-1.5">
                <span data-cam="copy" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8a8f98]">
                  {s.copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </span>
                <div className="relative">
                  <span data-cam="download" className={cn("flex h-9 items-center gap-1 rounded-lg px-2 text-[#8a8f98]", s.menu && "bg-white/[0.06] text-white")}><Download className="h-4 w-4" /><ChevronDown className="h-3 w-3" /></span>
                  {s.menu && (
                    <motion.div initial={live ? { opacity: 0, y: -4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}
                      className="absolute right-0 top-full z-20 mt-1.5 w-48 rounded-xl bg-[#151618] p-1 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_16px_40px_-12px_rgba(0,0,0,0.75),0_4px_12px_-4px_rgba(0,0,0,0.4)]">
                      <span className={cn("flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-[12.5px]", s.menuHover ? "bg-white/[0.05] text-white" : "text-[#d0d3d8]")}><FileDown className="h-4 w-4" /> Download as PDF</span>
                      <span className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-[12.5px] text-[#d0d3d8]"><FileDown className="h-4 w-4" /> Download as Word</span>
                    </motion.div>
                  )}
                </div>
                {s.saved
                  ? <span data-cam="save" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 text-[13px] text-[#f7f8f8] ring-1 ring-inset ring-white/[0.08]"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Saved</span>
                  : <span data-cam="save" className={cn(BTN_PRIMARY, "!h-9 !text-[13px]")}><Save /> Save</span>}
              </div>
            )}
          </div>

          {s.generating && (
            <div className="flex flex-1 flex-col justify-center rounded-xl bg-white/[0.015] p-6 ring-1 ring-inset ring-white/[0.06]">
              <div className="space-y-2.5" aria-hidden="true">
                {[92, 100, 85, 97, 60, 0, 95, 100, 88, 70].map((w, i) => w
                  ? <motion.span key={i} className="block h-2.5 rounded bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0.09)_50%,rgba(255,255,255,0.04)_100%)] bg-[length:200%_100%]" style={{ width: `${w}%` }}
                      animate={live ? { backgroundPositionX: ["100%", "-100%"] } : undefined} transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity }} />
                  : <span key={i} className="block h-3" />)}
              </div>
              {s.fact && <p className="mt-6 min-h-[40px] text-center text-[12.5px] text-[#8a8f98]">{s.fact}</p>}
            </div>
          )}

          {!s.generating && !s.letter && (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] p-8 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.08]"><FileText className="h-5 w-5 text-[#7a7f88]" /></span>
              <p className="mt-4 text-[14px] text-white">No letter yet</p>
              <p className="mt-1 max-w-xs text-[12.5px] text-[#7a7f88]">Add the role, and the job description if you have it, then press Write my letter.</p>
            </div>
          )}

          {s.letter && !s.generating && (
            <motion.div key={s.letter.slice(0, 40)} className="flex min-h-0 flex-1 flex-col gap-3" initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
              <div data-cam="letter" className="flex-1 rounded-xl bg-white/[0.02] p-5 ring-1 ring-inset ring-white/[0.06]">
                <div className="whitespace-pre-wrap text-[13.5px] leading-[1.75] text-[#f7f8f8]">{s.letter}</div>
              </div>
              {s.checks && <Checks a={s.checks} company={s.company} />}
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
