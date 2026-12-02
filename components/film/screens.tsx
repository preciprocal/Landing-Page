"use client";
// The six screens of the homepage film, copied from the Dashboard app. Each
// is a finished app screen from the first frame: its own animation only moves
// things that are already there (a card arriving, a status changing, bars
// growing, transcript lines arriving). With `live` off a screen shows its
// finished state. `t` is the scene's time; what happens when (and where the
// pointer clicks) is in film.ts, CUE.
import { AnimatePresence, motion } from "framer-motion";
import {
  ShieldCheck, Landmark, Plus, MapPin, Clock, ChevronDown, Sparkles, Users, Calendar as CalendarIcon, Mic, Video, PhoneOff,
  ScanSearch, Eye, Activity, PenTool, Check, ArrowRight, RotateCcw, Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  FEEDBACK, HOME_KPIS, JOB, OTHER_JOBS, PANEL, STATUS_COLOR, STUDENT, TAILOR, TRACKER_KPIS, TRANSCRIPT, VISA, type Status,
} from "./data";
import { CUE } from "./film";
import { APPEAR, Bar, C, EASE, Num, Panel, Tag, type ScreenProps } from "./parts";

const ink = "text-[#f7f8f8]", body = "text-[#d0d3d8]", muted = "text-[#8a8f98]", faint = "text-[#62666d]";

function Header({ title, sub, right }: { title: string; sub: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className={cn("text-[20px] font-semibold tracking-[-0.02em]", ink)}>{title}</p>
        <p className={cn("mt-0.5 text-[12.5px]", muted)}>{sub}</p>
      </div>
      {right}
    </div>
  );
}

function Kpi({ label, value, sub, live, delay = 0 }: { label: string; value: React.ReactNode; sub: string; live?: boolean; delay?: number }) {
  return (
    <motion.div className="min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3"
      initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: live ? delay : 0, ease: EASE }}>
      <p className={cn("truncate text-[11.5px]", muted)}>{label}</p>
      <p className={cn("mt-1 text-[22px] font-semibold tabular-nums tracking-[-0.02em]", ink)}>{value}</p>
      <p className={cn("mt-0.5 truncate text-[10.5px]", faint)}>{sub}</p>
    </motion.div>
  );
}

// ── 1. Overview: the Work authorization card ───────────────────────────────

export function OverviewScreen({ live }: ScreenProps) {
  const used = VISA.unemploymentTotal - VISA.unemploymentLeft;
  return (
    <div className="grid gap-3.5">
      <div className="flex items-end justify-between">
        <div>
          <p className={cn("text-[20px] font-semibold tracking-[-0.02em]", ink)}>Good morning, {STUDENT.name}</p>
          <p className={cn("mt-0.5 text-[12.5px]", muted)}>One interview this week and three follow-ups due.</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-lg bg-[#f7f8f8] px-3 py-1.5 text-[12px] font-medium text-[#08090a]"><Plus size={13} strokeWidth={2.5} />Track a job</span>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {HOME_KPIS.map((k, i) => <Kpi key={k.label} label={k.label} sub={k.sub} live={live} delay={i * 0.06} value={<Num value={k.value} live={live} delay={i * 0.06} from={0} />} />)}
      </div>

      <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-3">
        <Panel cam="visa" title="Work authorization" meta={<span className={faint}>Edit dates</span>}>
          <div className="p-4">
            <p className={cn("text-[34px] font-semibold leading-none tracking-[-0.03em]", ink)}>{VISA.headline}</p>
            <p className={cn("mt-2 text-[12.5px]", muted)}>{VISA.daysLeft} days left on OPT, ends {VISA.ends}</p>

            <div className="relative mt-5">
              <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.span className="block h-full origin-left rounded-full bg-[#818cf8]" style={{ width: "100%" }}
                  initial={live ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: live ? APPEAR : 0, ease: EASE }} />
              </div>
              <span className="absolute -top-1 h-4 w-0.5 rounded-full bg-white shadow-[0_0_0_3px_rgb(8_9_10)]" style={{ left: `${VISA.todayPct}%` }} />
              <div className={cn("relative mt-2 flex justify-between text-[10.5px]", faint)}>
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#818cf8]" />OPT</span>
                <span className="absolute -translate-x-1/2 font-medium text-[#f7f8f8]" style={{ left: `${VISA.todayPct}%` }}>Today</span>
                <span>{VISA.ends}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3">
              <div data-cam="unemp" className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
                <p className={cn("text-[11.5px]", muted)}>Unemployment days</p>
                <p className={cn("mt-1 text-[20px] font-semibold tabular-nums tracking-[-0.02em]", ink)}>
                  {VISA.unemploymentLeft} <span className={cn("text-[13px] font-medium", muted)}>of {VISA.unemploymentTotal} left</span>
                </p>
                <Bar pct={(used / VISA.unemploymentTotal) * 100} color={C.good} live={live} delay={0.15} className="mt-2.5" />
              </div>
              <p className={cn("self-center text-[11.5px] leading-relaxed", muted)}>{VISA.reminder}</p>
            </div>
          </div>
        </Panel>

        <Panel title="Up next" meta="This week">
          <ul className="divide-y divide-white/[0.05] px-3.5">
            {[
              { t: "Phone screen", s: "Brightline Labs · Thu, 2:00 PM", c: STATUS_COLOR["Phone Screen"] },
              { t: "Follow up", s: "Northwind Health · applied 8 days ago", c: C.warn },
              { t: "Follow up", s: "Parcel & Co · applied 9 days ago", c: C.warn },
              { t: "Plan", s: "System design, day 3 of 7", c: C.accent },
            ].map(r => (
              <li key={r.s} className="flex items-center gap-2.5 py-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: r.c }} />
                <span className="min-w-0">
                  <span className={cn("block text-[12px] font-medium", ink)}>{r.t}</span>
                  <span className={cn("block truncate text-[11px]", muted)}>{r.s}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

// ── 2 and 4. Job Tracker ───────────────────────────────────────────────────

function StatusPill({ status, cam, open }: { status: Status; cam?: string; open?: boolean }) {
  const c = STATUS_COLOR[status];
  return (
    <span data-cam={cam} className="relative inline-flex">
      <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-medium"
        style={{ color: c, background: `${c}1a`, borderColor: `${c}33` }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />{status}<ChevronDown size={11} />
      </span>
      <AnimatePresence>
        {open && (
          <motion.span className="absolute left-0 top-[calc(100%+4px)] z-10 w-[132px] rounded-lg border border-white/[0.1] bg-[#151618] p-1 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]"
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.18 }}>
            {(["Applied", "Phone Screen", "Technical", "Final Round"] as Status[]).map(s => (
              <span key={s} className={cn("flex items-center gap-2 rounded-md px-2 py-1 text-[11px]", s === "Technical" ? "bg-white/[0.06] text-[#f7f8f8]" : "text-[#8a8f98]")}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLOR[s] }} />{s}
              </span>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function Logo({ letter, tint }: { letter: string; tint: string }) {
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[14px] font-semibold" style={{ background: `${tint}1f`, color: tint }}>{letter}</span>;
}

function GoogleCard({ status, scheduled, open }: { status: Status; scheduled: boolean; open: boolean }) {
  return (
    <div data-cam="card" className="flex flex-col rounded-xl border border-white/[0.09] bg-[#0f1011] p-3.5">
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[15px] font-bold text-[#4285f4]">{JOB.letter}</span>
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-[13px] font-semibold", ink)}>{JOB.company}</span>
          <span className={cn("block truncate text-[11.5px]", body)}>{JOB.role}</span>
        </span>
      </div>
      <div className={cn("mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px]", muted)}>
        <span className="flex items-center gap-1"><MapPin size={10} />{JOB.location}</span>
        <span>{JOB.type}</span>
        <span className="flex items-center gap-1"><Clock size={10} />Just now</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-300"><ShieldCheck size={11} />{JOB.everify}</span>
        <span data-cam="h1b" className="inline-flex items-center gap-1 rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[10.5px] font-medium text-sky-300">
          <Landmark size={11} />H-1B · {JOB.h1b[0].approved.toLocaleString("en-US")} in {JOB.h1b[0].year}
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <StatusPill status={status} cam="status" open={open} />
        <span className={cn("text-[10.5px]", faint)}>LinkedIn</span>
      </div>
      <AnimatePresence initial={false}>
        {scheduled && (
          <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} transition={{ duration: 0.4, ease: EASE }}>
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
              <span className={cn("flex min-w-0 items-center gap-1.5 truncate text-[11px]", body)}><CalendarIcon size={11} className="text-[#818cf8]" />{JOB.interview}</span>
              <span data-cam="practise" className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-1 text-[10.5px] font-medium text-emerald-300">Practise this interview</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <span data-cam="apply" className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-[#f7f8f8] py-1.5 text-[11.5px] font-medium text-[#08090a]">
        {status === "Wishlist" ? <><Wand2 size={12} />Apply: tailor resume and letter</> : <>Prep pack and follow-up</>}
      </span>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <span className={cn("flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] py-1.5 text-[11px]", body)}><Users size={11} />Find Contacts</span>
        <span className={cn("flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] py-1.5 text-[11px]", body)}><CalendarIcon size={11} />Create Plan</span>
      </div>
    </div>
  );
}

function OtherCard({ j }: { j: (typeof OTHER_JOBS)[number] }) {
  return (
    <div className="flex flex-col rounded-xl border border-white/[0.06] bg-white/[0.015] p-3.5">
      <div className="flex items-start gap-2.5">
        <Logo letter={j.letter} tint={j.tint} />
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-[13px] font-semibold", ink)}>{j.company}</span>
          <span className={cn("block truncate text-[11.5px]", body)}>{j.role}</span>
        </span>
      </div>
      <p className={cn("mt-2 truncate text-[10.5px]", muted)}>{j.meta}</p>
      <div className="mt-2.5"><StatusPill status={j.status} /></div>
      <span className={cn("mt-auto flex items-center justify-center rounded-lg border border-white/[0.08] py-1.5 text-[11px]", body)}>
        {j.status === "Wishlist" ? "Apply: tailor resume and letter" : "Prep pack and follow-up"}
      </span>
    </div>
  );
}

function Tracker({ added, status, scheduled, open, live, interviewsAfter }: { added: boolean; status: Status; scheduled: boolean; open: boolean; live: boolean; interviewsAfter: boolean }) {
  return (
    <div className="grid gap-3.5">
      <Header title="Job Tracker" sub="Every application from wishlist to offer" right={
        <span data-cam="addbtn" className="flex items-center gap-1.5 rounded-lg bg-[#f7f8f8] px-3 py-1.5 text-[12px] font-medium text-[#08090a]"><Plus size={13} strokeWidth={2.5} />Add Application</span>
      } />
      <div className="grid grid-cols-4 gap-3">
        {TRACKER_KPIS.map(k => {
          const v = interviewsAfter && k.after ? k.after : k;
          return <Kpi key={k.label} label={k.label} value={v.value} sub={v.sub} />;
        })}
      </div>
      <div className="flex items-center gap-2">
        <span className={cn("flex h-8 flex-1 items-center rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 text-[11.5px]", faint)}>Search by company, role, or location…</span>
        {["All (6)", "All Types", "Recent First"].map(f => <span key={f} className={cn("flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] px-2.5 text-[11.5px]", body)}>{f}<ChevronDown size={11} /></span>)}
      </div>
      <div className="grid grid-cols-3 items-start gap-3">
        <AnimatePresence initial={false}>
          {added && (
            <motion.div key="google" layout initial={live ? { opacity: 0, scale: 0.96, y: -6 } : false} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
              <GoogleCard status={status} scheduled={scheduled} open={open} />
            </motion.div>
          )}
        </AnimatePresence>
        {OTHER_JOBS.map(j => (
          <motion.div key={j.company} layout transition={{ duration: 0.45, ease: EASE }}>
            <OtherCard j={j} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function TrackerScreen({ t, live }: ScreenProps) {
  return <Tracker added={!live || t >= CUE.tracker.added} status="Wishlist" scheduled={false} open={false} live={live} interviewsAfter={false} />;
}

export function ScheduledScreen({ t, live }: ScreenProps) {
  const picked = !live || t >= CUE.scheduled.pick + 150;
  const open = live && t >= CUE.scheduled.open + 80 && t < CUE.scheduled.pick + 150;
  return <Tracker added status={picked ? "Technical" : "Applied"} scheduled={picked} open={open} live={live} interviewsAfter={picked} />;
}

// ── 3. Resume writer: tailor to the job ────────────────────────────────────

export function ResumeScreen({ t, live }: ScreenProps) {
  const done = !live || t >= CUE.resume.results;
  const pressing = live && t >= CUE.resume.press - 40 && t < CUE.resume.press + 160;
  const tabs = [{ n: "Analysis", i: ScanSearch }, { n: "Benchmark", i: Users }, { n: "Recruiter", i: Eye }, { n: "Intel", i: Activity }, { n: "Writer", i: PenTool }];
  return (
    <div className="grid gap-3.5">
      <Header title="Aisha_Khan_Resume.pdf" sub="Resume writer · tailor to a job" right={
        <span className="flex items-center gap-1 rounded-lg border border-white/[0.08] p-1">
          {tabs.map(({ n, i: I }) => (
            <span key={n} className={cn("flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px]", n === "Writer" ? "bg-white/[0.07] font-medium text-[#f7f8f8]" : muted)}><I size={12} />{n}</span>
          ))}
        </span>
      } />
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-3">
        <Panel title="Tailor to a job" meta="Google">
          <div className="space-y-3 p-3.5">
            <div>
              <p className={cn("text-[11px]", muted)}>Job Title *</p>
              <p className={cn("mt-1 rounded-lg border border-white/[0.08] bg-[#08090a] px-3 py-2 text-[12px]", ink)}>{TAILOR.title}</p>
            </div>
            <div>
              <p className={cn("text-[11px]", muted)}>Job Description *</p>
              <p className={cn("mt-1 h-[150px] overflow-hidden rounded-lg border border-white/[0.08] bg-[#08090a] px-3 py-2 text-[11.5px] leading-relaxed", body)}>{TAILOR.jd}</p>
            </div>
            <motion.span data-cam="tailor" className="flex items-center justify-center gap-1.5 rounded-lg bg-[#f7f8f8] py-2 text-[12px] font-medium text-[#08090a]"
              animate={{ scale: pressing ? 0.96 : 1 }} transition={{ duration: 0.12 }}>
              {done ? <><Check size={13} strokeWidth={2.5} />Tailored</> : <><Sparkles size={13} />Tailor resume</>}
            </motion.span>
          </div>
        </Panel>

        <div data-cam="result" className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div data-cam="ats" className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
              <p className={cn("text-[11.5px]", muted)}>ATS score</p>
              <p className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className={cn("text-[18px] font-medium", faint)}>{TAILOR.ats.before}</span>
                <ArrowRight size={14} className={faint} />
                <span className="text-[30px] font-semibold tracking-[-0.03em] text-[#4cb782]">{done ? <Num value={TAILOR.ats.after} live={live} from={TAILOR.ats.before / TAILOR.ats.after} /> : "--"}</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
              <p className={cn("text-[11.5px]", muted)}>Job keyword match</p>
              <p className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className={cn("text-[18px] font-medium", faint)}>{TAILOR.match.before}%</span>
                <ArrowRight size={14} className={faint} />
                <span className={cn("text-[30px] font-semibold tracking-[-0.03em]", ink)}>{done ? <Num value={TAILOR.match.after} live={live} suffix="%" from={TAILOR.match.before / TAILOR.match.after} /> : "--"}</span>
              </p>
            </div>
          </div>
          <Panel title="Keyword Coverage" meta={done ? `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length} matched` : ""}>
            <div className="flex flex-wrap gap-1.5 p-3.5">
              {TAILOR.matched.map((k, i) => (
                <motion.span key={k} initial={live ? { opacity: 0, y: 4 } : false} animate={done ? { opacity: 1, y: 0 } : { opacity: 0.25, y: 0 }} transition={{ duration: 0.3, delay: live ? 0.3 + i * 0.06 : 0 }}>
                  <Tag tone="good"><Check size={10} strokeWidth={3} />{k}</Tag>
                </motion.span>
              ))}
              {TAILOR.missing.map(k => <Tag key={k} tone="bad">{k}</Tag>)}
            </div>
          </Panel>
          <Panel title="Suggested Changes" meta={done ? <span className="text-[#4cb782]">Applied</span> : ""}>
            <div className="grid gap-2 p-3.5">
              <p className={cn("rounded-lg bg-[#eb5757]/[0.06] px-3 py-2 text-[11.5px] line-through decoration-[#eb5757]/50", muted)}>{TAILOR.change.before}</p>
              <motion.p className={cn("rounded-lg bg-[#4cb782]/[0.08] px-3 py-2 text-[11.5px]", body)}
                initial={live ? { opacity: 0 } : false} animate={{ opacity: done ? 1 : 0.2 }} transition={{ duration: 0.4, delay: live ? 0.7 : 0 }}>{TAILOR.change.after}</motion.p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

// ── 5. Interview Conference ────────────────────────────────────────────────

export function InterviewScreen({ t, live }: ScreenProps) {
  const spoken = live ? CUE.interview.speak.filter(at => t >= at).length : TRANSCRIPT.length;
  const speaker = TRANSCRIPT[Math.max(0, spoken - 1)]?.who;
  const pressing = live && t >= CUE.interview.press - 40 && t < CUE.interview.press + 160;
  const tiles = [...PANEL.map(p => ({ ...p, you: false })), { name: "You", role: "Interviewee", tint: "#4cb782", lead: false, you: true }];
  return (
    <div className="grid gap-3.5">
      <Header title="Interview Conference" sub="Google · Software Engineer, New Grad · Technical" right={
        <span className="flex items-center gap-2 rounded-lg border border-white/[0.08] px-2.5 py-1 text-[11.5px] text-[#d0d3d8]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#eb5757]" />Recording<span className={cn("tabular-nums", muted)}>04:12</span>
        </span>
      } />
      <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-3">
        <div data-cam="panel" className="grid grid-cols-2 gap-3">
          {tiles.map(p => {
            const on = p.you ? speaker === "You" : speaker === p.name;
            return (
              <div key={p.name} className={cn("relative flex h-[188px] flex-col items-center justify-center rounded-xl border bg-[#0f1011] transition-[border-color,box-shadow] duration-300",
                on ? "border-[#6e79d6]/60 shadow-[0_0_0_3px_rgb(110_121_214/0.15)]" : "border-white/[0.07]")}>
                <span className="flex h-14 w-14 items-center justify-center rounded-full text-[17px] font-semibold" style={{ background: `${p.tint}22`, color: p.tint }}>
                  {p.name.split(" ").map(w => w[0]).join("")}
                </span>
                <p className={cn("mt-3 text-[12.5px] font-medium", ink)}>{p.name}</p>
                <p className={cn("text-[11px]", muted)}>{p.role}</p>
                {p.lead && <Tag tone="accent" className="absolute right-2.5 top-2.5">Lead</Tag>}
                {on && (
                  <span className="absolute bottom-2.5 left-2.5 flex h-3 items-end gap-0.5">
                    {[0, 1, 2].map(i => <span key={i} className="w-0.5 animate-pulse rounded-full bg-[#6e79d6]" style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 120}ms` }} />)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <Panel cam="transcript" title="Live Transcript" meta="Question 3 of 5" bodyClassName="flex flex-col">
          <ul className="flex-1 space-y-3 p-3.5">
            <AnimatePresence initial={false}>
              {TRANSCRIPT.slice(0, spoken).map(l => (
                <motion.li key={l.text} initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                  <p className={cn("text-[10.5px] font-medium", l.who === "You" ? "text-[#4cb782]" : "text-[#a3aaf0]")}>{l.who}</p>
                  <p className={cn("mt-0.5 text-[12px] leading-relaxed", body)}>{l.text}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="flex items-center justify-center gap-2 border-t border-white/[0.06] p-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-[#d0d3d8]"><Mic size={14} /></span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-[#d0d3d8]"><Video size={14} /></span>
            <motion.span data-cam="end" className="flex h-8 items-center gap-1.5 rounded-full bg-[#eb5757] px-3.5 text-[11.5px] font-medium text-white"
              animate={{ scale: pressing ? 0.94 : 1 }} transition={{ duration: 0.12 }}><PhoneOff size={13} />End interview</motion.span>
          </div>
        </Panel>
      </div>
    </div>
  );
}

// ── 6. Feedback ────────────────────────────────────────────────────────────

export function FeedbackScreen({ live }: ScreenProps) {
  const r = 52, len = 2 * Math.PI * r;
  const lowest = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <div className="grid gap-3.5">
      <Header title="Interview feedback" sub="Google · Software Engineer, New Grad" right={
        <span className="flex items-center gap-1.5 rounded-lg bg-[#f7f8f8] px-3 py-1.5 text-[12px] font-medium text-[#08090a]"><RotateCcw size={12} />Practise again</span>
      } />
      <div data-cam="areas" className="grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-3">
        <div data-cam="ring" className="flex flex-col items-center rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <span className="relative h-[128px] w-[128px]">
            <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
              <circle cx="64" cy="64" r={r} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth="9" />
              <motion.circle cx="64" cy="64" r={r} fill="none" stroke={C.good} strokeWidth="9" strokeLinecap="round" strokeDasharray={len}
                initial={live ? { strokeDashoffset: len } : false} animate={{ strokeDashoffset: len * (1 - FEEDBACK.score / 100) }}
                transition={{ duration: 1.2, delay: live ? APPEAR : 0, ease: EASE }} />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn("text-[32px] font-semibold leading-none tracking-[-0.03em]", ink)}><Num value={FEEDBACK.score} live={live} from={0.4} /></span>
              <span className={cn("mt-1 text-[10.5px]", muted)}>out of 100</span>
            </span>
          </span>
          <p className="mt-3 text-[13px] font-semibold text-[#4cb782]">{FEEDBACK.label}</p>
          <p className={cn("mt-0.5 text-[11px]", muted)}>{FEEDBACK.kind}</p>
          <div className="mt-3 grid w-full grid-cols-2 gap-2 text-center">
            <span className="rounded-lg bg-white/[0.03] py-1.5"><span className={cn("block text-[14px] font-semibold", ink)}>{FEEDBACK.strengths}</span><span className={cn("text-[10.5px]", muted)}>Strengths</span></span>
            <span className="rounded-lg bg-white/[0.03] py-1.5"><span className={cn("block text-[14px] font-semibold", ink)}>{FEEDBACK.toWork}</span><span className={cn("text-[10.5px]", muted)}>To work on</span></span>
          </div>
        </div>
        <Panel title="By area" meta={`Lowest: ${lowest.name}`}>
          <ul className="space-y-3.5 p-4">
            {FEEDBACK.areas.map((a, i) => (
              <li key={a.name}>
                <span className="flex justify-between text-[12px]"><span className={body}>{a.name}</span><span className={cn("tabular-nums font-medium", ink)}>{a.score}</span></span>
                <Bar pct={a.score} color={a.score >= 80 ? C.good : "#38bdf8"} live={live} delay={0.1 + i * 0.07} className="mt-1.5" />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Panel title="What went well">
          <ul className={cn("list-disc space-y-1.5 py-3 pl-8 pr-3.5 text-[11.5px]", body)}>
            <li>Clear structure: requirements first, then the write path.</li>
            <li>Named the trade-off between a cache and consistency.</li>
          </ul>
        </Panel>
        <Panel title="What to work on">
          <ul className={cn("list-disc space-y-1.5 py-3 pl-8 pr-3.5 text-[11.5px]", body)}>
            <li>State your answer before the detail; you paused often.</li>
            <li>Estimate scale with numbers before choosing storage.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export const SCREENS = [OverviewScreen, TrackerScreen, ResumeScreen, ScheduledScreen, InterviewScreen, FeedbackScreen];
