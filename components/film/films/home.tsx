"use client";
// The homepage film. One fictional student (Aisha, a new grad on OPT) and the
// path the app takes her down: unemployment days running out, the job feed
// with each employer's E-Verify and H-1B record, Auto-apply on one job (it
// tailors her resume, keeps only fact-checked changes, writes the letter,
// hands both to the Chrome extension and opens the employer's form, which the
// extension fills and she submits herself), the job landing in her tracker as
// Applied, the reply, practising the interview, and the feedback. Screens copy
// the Dashboard (see screens/*). Google's E-Verify state and H-1B figures are
// real (USCIS, filer GOOGLE LLC, via /api/tools/everify on 2026-12-01);
// everything about Aisha and the other employers is example data.
import { motion } from "framer-motion";
import { Hourglass, Landmark, ShieldCheck, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { Greeting, KpiStrip, PipelineAndUpNext, Stack, UP_NEXT_ICONS, WorkAuthorization, overviewKpis, type Visa } from "../screens/overview";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { JobsFeed, NOTICE_SHIFT, type FeedCard } from "../screens/jobs-feed";
import { ApplyRun, autoRunRows, type Change, type Pages, type Row, type StepId } from "../screens/autoapply-run";
import type { ResumeDoc } from "../screens/resume-paper";
import { AISHA_RESUME } from "./aisha-resume";
import { EmployerForm, type PortalState } from "../screens/autoapply-portal";
import { Scroll } from "../screens/mock-kit";
import { InterviewConference, type Line as TLine, type Panelist } from "../screens/interview";
import { FeedbackPage, feedbackLabel, type Feedback } from "../screens/feedback";

// ── Data ───────────────────────────────────────────────────────────────────
const VISA: Visa = { months: 6, days: 13, daysLeft: 195, start: "Jun 15, 2026", ends: "Jun 14, 2027", todayPct: 46, unemploymentLeft: 29, unemploymentTotal: 90 };

export const GOOGLE_H1B = [
  { year: "FY2026", approved: 6163, newHires: 2201, denied: 85 },
  { year: "FY2025", approved: 5552, newHires: 1042, denied: 57 },
  { year: "FY2024", approved: 5364, newHires: 1051, denied: 65 },
];

const ROLE = "Software Engineer, New Grad";
const FEED: FeedCard[] = [
  { id: "g", title: ROLE, company: "Google", family: "Software", posted: "today", fresh: true, line: ["Mountain View, CA", "On-site", "Full-time", "Entry level"],
    skills: { matched: 6, total: 9 }, score: 67, everify: "enrolled", h1b: 6163, flag: null },
  { id: "n", title: "Data Engineer I", company: "Northwind Health", family: "Data and AI", posted: "3 days ago", line: ["Boston, MA", "Hybrid", "Full-time", "Entry level"],
    skills: { matched: 4, total: 8 }, score: 50, everify: "enrolled", h1b: 0, flag: null },
  { id: "p", title: "Backend Engineer", company: "Parcel & Co", family: "Software", posted: "5 days ago", line: ["Austin, TX", "On-site", "Full-time", "Entry level"],
    skills: { matched: 5, total: 7 }, score: 71, everify: "ended", h1b: 0, flag: "No sponsorship" },
];

// Rewordings of lines already on Aisha's resume (films/aisha-resume.ts), using
// only words it already has: what lib/applications/truthful-tailor.ts allows.
const FILE = "Aisha_Khan_Resume.pdf";
const CHANGES: Change[] = [
  { id: "c1", section: "Projects", original: "Worked on the backend for a class project.", rewrite: "Built the Java backend and REST APIs for a class inventory project." },
  { id: "c2", section: "Projects", original: "Used a database to store items.", rewrite: "Used a SQL database to store and query items." },
  { id: "c3", section: "Professional Experience", original: "Worked on services for an order management platform.", rewrite: "Worked on backend services for an order management platform." },
];
const KEYWORDS = { before: 5, after: 8, of: 11 };
const TAILORED: ResumeDoc = {
  ...AISHA_RESUME,
  sections: AISHA_RESUME.sections.map(sec => ({ ...sec, lines: sec.lines.map(l => ({ ...l, bullets: l.bullets?.map(b => CHANGES.find(c => c.original === b)?.rewrite ?? b) })) })),
};
const PAGES: Pages = { before: AISHA_RESUME, after: TAILORED, mark: CHANGES[0].original, highlight: CHANGES[0].rewrite };

const GOOGLE: Job = {
  company: "Google", role: ROLE, location: "Mountain View, CA", type: "Onsite", when: "Today",
  everify: "verified", h1b: { count: 6163, year: "FY2026" }, status: "Applied", source: "Preciprocal jobs",
};
const OTHERS: Job[] = [
  { company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", everify: "ended", status: "Applied", source: "Indeed", notes: "No reply yet." },
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "9 days ago", status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "8 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "6 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "3 days ago", status: "Wishlist", source: "Referral" },
];

const PANEL: Panelist[] = [
  { name: "Priya Menon", role: "HR Manager", kind: "hr", years: "8+ years" },
  { name: "Rohan Sharma", role: "Software Engineer Lead", kind: "lead", years: "12+ years" },
  { name: "Aditya Nair", role: "Junior Software Engineer", kind: "junior", years: "2 years" },
  { name: "Aisha Khan", role: "Interviewee", kind: "you", years: `Applying for: ${ROLE}` },
];
const LINES: TLine[] = [
  { who: "Rohan Sharma", text: "Walk me through how you'd design a URL shortener that handles a spike in traffic.", at: 500 },
  { who: "You", text: "I'd start with the write path: a service that hands out short keys, then a cache in front of the database for reads…", at: 3100 },
  { who: "Rohan Sharma", text: "Good. How would you stop two requests getting the same short key?", at: 5600 },
];

const FEEDBACK: Feedback = {
  role: ROLE, company: "Google", date: "Dec 8, 2026", type: "Technical", questions: 5,
  areas: [
    { name: "Communication Skills", score: 81, comment: "Clear structure: requirements first, then the design." },
    { name: "Technical Knowledge", score: 74, comment: "Solid on caching; vague on how keys are generated." },
    { name: "Problem Solving", score: 77, comment: "Broke the problem down well before choosing storage." },
    { name: "Cultural Fit", score: 80, comment: "Good examples of working with a team." },
    { name: "Confidence and Clarity", score: 58, comment: "Long pauses and hedged answers; state the answer first." },
  ],
  strengths: 2, toWork: 3,
  summary: "A good first pass. The design was sound, but answers wandered before reaching the point, and key generation needed a firmer plan.",
  well: ["Asked about scale before designing.", "Named the trade-off between a cache and consistency."],
  work: ["Lead with the answer, then the detail.", "Practise estimating traffic with numbers.", "Have a ready plan for unique key generation."],
};

// ── Screens ────────────────────────────────────────────────────────────────
function OverviewScreen({ live }: ScreenProps) {
  return (
    <Stack>
      <Greeting date="Tuesday, December 1" name="Aisha" summary="14 applications this week" />
      <KpiStrip items={overviewKpis({ applied: 14, prev: 8, inProgress: 31, interviewing: 0, interviews: 0, followUps: 0 })} />
      <WorkAuthorization v={VISA} live={live} />
      <PipelineAndUpNext
        stages={[{ label: "Saved", n: 3, cls: "bg-slate-500/70" }, { label: "Applied", n: 31, cls: "bg-blue-500/80" }, { label: "Interviewing", n: 0, cls: "bg-indigo-500/90" }, { label: "Offers", n: 0, cls: "bg-emerald-500/90" }]}
        rates={{ response: "3%", interview: "0%" }} weeks={[3, 5, 4, 6, 7, 9, 8, 14]}
        rows={[
          { icon: UP_NEXT_ICONS.MailQuestion, tone: "slate", title: "Follow up on 9 applications", sub: "Sent over a week ago with no reply, oldest Northwind Health" },
          { icon: UP_NEXT_ICONS.Bookmark, tone: "slate", title: "3 saved jobs to apply to", sub: "Tailor your resume and apply in a few minutes" },
        ]} />
    </Stack>
  );
}

// The Jobs page. The Apply mode switch is flipped mid-scene; the notice it
// brings in pushes the cards down, so the targets visited before it are ghosts.
const JOB = { mode: 6000, apply: 8900 };
function JobsScreen({ t, live }: ScreenProps) {
  const auto = !live || t >= JOB.mode + 80;
  return (
    <JobsFeed jobs={FEED} total={214} year="2026" auto={auto} live={live} ghost={-NOTICE_SHIFT}
      pressMode={live && t >= JOB.mode - 40 && t < JOB.mode + 160} pressApply={live && t >= JOB.apply - 40 && t < JOB.apply + 160}
      role="Software engineer" roles={["Backend engineer", "Full stack engineer", "Frontend engineer", "Platform engineer"]} updated="Dec 1, 9:00 AM" />
  );
}

// /apply/[id]?auto=1: AutoRun working through its steps (AutoRun.tsx), then
// the hand-off countdown (10 s when the resume file was edited), cut short
// with Open now. The page scrolls once to the changes in her file.
const RUN = { r1: 1300, r2: 2200, r3: 3500, r4: 4500, scroll: 5000, press: 10100 };
const SCROLL = 520;
const COUNTDOWN = 10;
function AutoApplyScreen({ t, live }: ScreenProps) {
  const at = live ? t : RUN.press;
  const labels = autoRunRows("Google");
  const ends = [RUN.r1, RUN.r2, RUN.r3, RUN.r4];
  const running = ["Tailoring your resume to the job description", "", "Writing it from your tailored resume", "Sending your tailored resume and letter", ""];
  const done = [`${CHANGES.length} changes passed the fact checks and fit in ${FILE}`, `${KEYWORDS.before} to ${KEYWORDS.after} of ${KEYWORDS.of} job keywords`, "296 words", "Ready to fill the form"];
  const rows: Row[] = labels.map((label, i) => {
    const start = i === 0 ? 0 : ends[i - 1];
    if (i < 4 && at >= ends[i]) return { label, status: "done", detail: done[i] };
    if (at >= start) return { label, status: "running", detail: running[i] || undefined };
    return { label, status: "pending" };
  });
  const step: StepId = at < RUN.r2 ? "resume" : at < RUN.r3 ? "letter" : "save";
  const since = (at - RUN.r4) / 1000;
  const launch = at >= RUN.r4 ? { left: Math.max(1, Math.ceil(COUNTDOWN - since)), share: Math.max(0, 1 - since / COUNTDOWN), press: live && t >= RUN.press - 40 && t < RUN.press + 160 } : null;
  return (
    <Scroll t={t} live={live} to={SCROLL} at={RUN.scroll}>
      <ApplyRun role={ROLE} company="Google" step={step} done={{ resume: at >= RUN.r2, letter: at >= RUN.r3 }} rows={rows} launch={launch}
        fileName={FILE} changes={at >= RUN.r2 ? CHANGES : null} pages={PAGES} live={live} ghost={SCROLL} />
    </Scroll>
  );
}

// The employer's form in the same tab. The extension fills it on arrival
// (startHandoffFill): text fields, the two questions from her saved answers,
// then the files. She submits; the extension marks it applied.
const FORM = { start: 900, step: 300, uploaded: 4200, submit: 7400, toast: 7900 };
const FIELDS = [
  { label: "First name", value: "Aisha" }, { label: "Last name", value: "Khan" },
  { label: "Email", value: "aisha@example.edu" }, { label: "Phone", value: "+1 (555) 014-2290" },
  { label: "Location", value: "Boston, MA", wide: true },
];
const FILES = [{ label: "Resume", value: FILE }, { label: "Cover letter", value: "cover-letter.pdf", optional: true }];
const QUESTIONS = [
  { q: "Are you legally authorized to work in the United States?", answer: "Yes" },
  { q: "Will you now or in the future require visa sponsorship?", answer: "Yes" },
];
function PortalScreen({ t, live }: ScreenProps) {
  const n = FIELDS.length + QUESTIONS.length;
  const filled = live ? Math.max(0, Math.min(n, Math.floor((t - FORM.start) / FORM.step) + 1)) : n;
  const typedAll = FORM.start + (n - 1) * FORM.step + FORM.step;
  const s: PortalState = {
    filled,
    phase: !live || t >= FORM.uploaded ? "done" : t >= typedAll ? "uploading" : "filling",
    submitted: live && t >= FORM.submit + 200,
    pressSubmit: live && t >= FORM.submit - 40 && t < FORM.submit + 160,
    toast: live && t >= FORM.toast,
  };
  return <EmployerForm company="Google" role={ROLE} location="Mountain View, CA" fields={FIELDS} files={FILES} questions={QUESTIONS} s={s} live={live} />;
}

// Back in the app: the extension marked it Applied. Then the reply.
const TRK = { add: 400, open: 4300, pick: 5100 };
function TrackerScreen({ t, live }: ScreenProps) {
  const picked = !live || t >= TRK.pick + 120;
  const open = live && t >= TRK.open + 80 && !picked;
  const g: Job = { ...GOOGLE, when: picked ? "5 days ago" : "Today", status: picked ? "Technical" : "Applied", interview: "Tue, Dec 8, 10:00 AM", notes: picked ? "Recruiter replied: technical round with the team." : undefined };
  return (
    <TrackerPage kpis={trackerKpis({ applied: 15, prev: 8, replied: picked ? 2 : 1, sent: 32, interviews: picked ? 1 : 0, next: "Tue, Dec 8", waiting: 9 })}
      jobs={[g, ...OTHERS].slice(0, 6).map(j => (
        <motion.div key={j.company} initial={j === g && live ? { opacity: 0, scale: 0.96, y: -6 } : false} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, delay: j === g ? TRK.add / 1000 : 0, ease: [0.21, 0.47, 0.32, 0.98] }}>
          <AppCard job={j} cam={j === g ? "g" : undefined} highlight={j === g} menu={j === g && open} hoverStatus={j === g && t >= TRK.pick - 350 ? "Technical" : undefined} />
        </motion.div>
      ))}>
      <Pipeline counts={{ Wishlist: 3, Applied: picked ? 31 : 32, Technical: picked ? 1 : 0 }} />
    </TrackerPage>
  );
}

function InterviewScreen({ t, live }: ScreenProps) {
  return <InterviewConference role={ROLE} round="Technical (Technical Round)" panel={PANEL} lines={LINES} question="Q 3/5" t={t} live={live} pressEnd={7900} />;
}

function FeedbackScreen({ live }: ScreenProps) {
  return <FeedbackPage f={FEEDBACK} live={live} />;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "overview", chapter: "Your OPT clock", ms: 7400,
    captions: [
      { from: 300, to: 3600, text: "Day 61 of 90 unemployment days. No interviews yet.", tone: "pain" },
      { from: 3700, to: 6400, text: "Preciprocal counts every day you have left.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "visa", fill: 0.9, max: 1.8 }, { at: 6200, dur: 900, target: null }],
    lifts: [{ id: "unemp", target: "unemp", at: 2600, hold: 1700 }],
    points: [{ at: 2300, target: "unemp", move: 1000 }, { at: 7000, target: "nav-jobs", move: 900, ax: 0.4, click: 7100 }],
    navAt: 7100,
  },
  {
    id: "jobs", chapter: "Find jobs", ms: 9800,
    captions: [
      { from: 300, to: 3300, text: "Every posting looks the same. Which ones can hire you on OPT?", tone: "pain" },
      { from: 3400, to: 5700, text: "Each job shows E-Verify, H-1B history and sponsorship limits.", tone: "fix" },
      { from: 5800, to: 9600, text: "Turn on Auto-apply and pick a job.", tone: "fix" },
    ],
    shots: [
      { at: 800, dur: 1000, target: "gcard0", fill: 0.92, max: 1.4 },
      { at: 4700, dur: 900, target: null },
      { at: 6300, dur: 900, target: "modezone", fill: 0.95, max: 1.4 },
      { at: 7900, dur: 800, target: null },
    ],
    lifts: [{ id: "h1b", target: "gh1b0", at: 2500, hold: 1800 }],
    points: [{ at: 2200, target: "gh1b0", move: 900, ax: 0.4 }, { at: 5900, target: "modeauto", move: 900, click: JOB.mode }, { at: 8800, target: "gapply", move: 1000, click: JOB.apply }],
    navAt: JOB.apply,
  },
  {
    id: "autoapply", chapter: "Auto-apply", ms: 10700,
    captions: [
      { from: 300, to: 2300, text: "Every job wants its own resume and cover letter.", tone: "pain" },
      { from: 2400, to: 5000, text: "Auto-apply tailors your resume and writes the letter.", tone: "fix" },
      { from: 5100, to: 10500, text: "Only changes that pass the fact checks go in.", tone: "fix" },
    ],
    shots: [
      { at: 500, dur: 900, target: "rows0", fill: 0.9, max: 1.5 },
      { at: 4700, dur: 900, target: null },
      { at: 5900, dur: 900, target: "diff", fill: 0.92, max: 1.5 },
      { at: 9100, dur: 800, target: null },
    ],
    lifts: [{ id: "checks", target: "diff", at: 6700, hold: 1600 }],
    points: [{ at: 9900, target: "opennow", move: 900, click: RUN.press }],
    navAt: RUN.press,
  },
  {
    id: "portal", chapter: "The application", ms: 10400,
    captions: [
      { from: 300, to: 2500, text: "Every application form asks the same questions.", tone: "pain" },
      { from: 2600, to: 5200, text: "Filled from your saved details. Sponsorship is never guessed.", tone: "fix" },
      { from: 5300, to: 7700, text: "You check every answer, then submit it yourself.", tone: "fix" },
    ],
    shots: [
      { at: 500, dur: 900, target: "form", fill: 0.9, max: 1.5 },
      { at: 2700, dur: 800, target: "questions", fill: 0.85, max: 1.8 },
      { at: 4400, dur: 900, target: "sidebody", fill: 0.92, max: 1.4 },
      { at: 6300, dur: 800, target: null },
    ],
    lifts: [],
    points: [{ at: 7300, target: "submit", move: 900, click: FORM.submit }, { at: 9700, target: "trackertab", move: 1000, ax: 0.4, click: 9800 }],
    navAt: 9800,
  },
  {
    id: "tracker", chapter: "Your tracker", ms: 9800,
    captions: [
      { from: 300, to: 3300, text: "Submitted. It lands in your tracker as Applied.", tone: "fix" },
      { from: 3400, to: 5900, text: "A reply. Technical interview on Tuesday.", tone: "fix" },
      { from: 6000, to: 8400, text: "One shot at it, and no one to practise with.", tone: "pain" },
    ],
    shots: [{ at: 700, dur: 900, target: "gcard", fill: 0.8, max: 1.9 }],
    lifts: [],
    points: [
      { at: 1700, target: "gh1b", move: 900, ax: 0.4 },
      { at: 4100, target: "gstatus", move: 800, ax: 0.35, click: TRK.open },
      { at: 4950, target: "gstatus", move: 500, ax: 0.4, ay: 5.8, click: TRK.pick },
      { at: 9100, target: "gpractise", move: 900, click: 9200 },
    ],
    navAt: 9200,
  },
  {
    id: "interview", chapter: "Practise the interview", ms: 8400,
    captions: [{ from: 600, to: 6800, text: "Rehearse it out loud with an AI interview panel.", tone: "fix" }],
    shots: [{ at: 900, dur: 1000, target: "panel", fill: 0.94, max: 1.3 }, { at: 3900, dur: 1000, target: "transcript", fill: 0.9, max: 1.9 }, { at: 6800, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 7800, target: "end", move: 900, click: 7900 }],
    navAt: 7900,
  },
  {
    id: "feedback", chapter: "Know what to fix", ms: 8000,
    captions: [
      { from: 300, to: 3000, text: "Real interviews rarely tell you what went wrong.", tone: "pain" },
      { from: 3100, to: 6600, text: "Here you see your weakest area, and how to fix it.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "areas", fill: 0.92, max: 1.6 }, { at: 4300, dur: 900, target: "lowest", fill: 0.8, max: 1.9 }, { at: 6600, dur: 900, target: null }],
    lifts: [{ id: "score", target: "ring", at: 2300, hold: 1400 }],
    points: [{ at: 2000, target: "ring", move: 1000 }, { at: 4900, target: "lowest", move: 900, ax: 0.3 }],
    cursorOut: 7300,
  },
];

function Lift(id: string) {
  if (id === "unemp") return (
    <>
      <Eyebrow icon={Hourglass} tone="warn">Unemployment days</Eyebrow>
      <Big className="mt-4 text-amber-300">{VISA.unemploymentLeft} <Unit>of {VISA.unemploymentTotal} left</Unit></Big>
      <Line>61 days used. Preciprocal keeps the count for you.</Line>
      <Facts items={[["Used", "61"], ["Days left on OPT", String(VISA.daysLeft)], ["OPT ends", VISA.ends]]} />
    </>
  );
  if (id === "h1b") return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Eyebrow icon={Landmark}>Google · H-1B record</Eyebrow>
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300"><ShieldCheck size={12} />E-Verified</span>
      </div>
      <table className="mt-4 w-full text-left tabular-nums">
        <thead><tr className="text-[11px] text-[#8a8f98] sm:text-[12px]"><th className="pb-2 font-medium">Year</th><th className="pb-2 text-right font-medium">Approved</th><th className="pb-2 text-right font-medium">New hires</th><th className="pb-2 text-right font-medium">Denied</th></tr></thead>
        <tbody>
          {GOOGLE_H1B.map((y, i) => (
            <tr key={y.year} className={cn("border-t border-white/[0.07] text-[13px] text-[#d0d3d8] sm:text-[15px]", i > 0 && "hidden sm:table-row")}>
              <td className="py-2 font-medium text-[#f7f8f8]">{y.year}</td>
              <td className={cn("py-2 text-right", i === 0 && "font-semibold text-sky-300")}>{y.approved.toLocaleString("en-US")}</td>
              <td className="py-2 text-right">{y.newHires.toLocaleString("en-US")}</td>
              <td className="py-2 text-right">{y.denied}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[11px] leading-snug text-[#8a8f98] sm:text-[12.5px]">Past sponsorship, not a promise for this role. Source: USCIS and E-Verify records.</p>
    </>
  );
  if (id === "checks") return (
    <>
      <Eyebrow icon={ShieldCheck} tone="good">Fact-checked changes</Eyebrow>
      <Big className="mt-4">{CHANGES.length} <Unit>changes kept</Unit></Big>
      <Line>Reworded from what your resume already says.</Line>
      <Facts items={[["Numbers added", "None"], ["Skills not on resume", "None"], ["Job keywords", `${KEYWORDS.before} to ${KEYWORDS.after} of ${KEYWORDS.of}`]]} />
    </>
  );
  const score = Math.round(FEEDBACK.areas.reduce((n, a) => n + a.score, 0) / FEEDBACK.areas.length);
  const low = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <>
      <Eyebrow icon={Video}>Technical interview · {FEEDBACK.questions} questions</Eyebrow>
      <Big className="mt-4 text-sky-300">{score}<Unit> / 100</Unit></Big>
      <Line>{feedbackLabel(score)}. Lowest: {low.name.toLowerCase()} at {low.score}.</Line>
      <Facts items={[["Strengths", String(FEEDBACK.strengths)], ["To work on", String(FEEDBACK.toWork)], ["Next step", "Retake"]]} />
    </>
  );
}

export const HOME_FILM: FilmDef = {
  id: "home",
  label: "A short film of the Preciprocal app with example data: an F-1 student with 29 of 90 unemployment days left finds a job in the job feed with the employer's E-Verify and H-1B record, turns on Auto-apply, which tailors her resume with fact-checked changes, writes a cover letter and opens the employer's form for the Chrome extension to fill, submits it herself, sees it in her job tracker as Applied, gets an interview, practises it with an AI interview panel, and reads the feedback.",
  scenes: SCENES,
  screens: [
    { Screen: OverviewScreen, nav: "overview" },
    { Screen: JobsScreen, nav: "jobs" },
    { Screen: AutoApplyScreen, nav: "jobs" },
    { Screen: PortalScreen, nav: "jobs", frame: "bare" },
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: InterviewScreen, nav: "interviews", frame: "bare" },
    { Screen: FeedbackScreen, nav: "interviews" },
  ],
  still: 1,
  lift: Lift,
  end: {
    headline: <>Land the job before your <Accent>OPT clock runs out.</Accent></>,
    note: "Built for F-1 students on OPT and STEM OPT.",
  },
};
export default HOME_FILM;
