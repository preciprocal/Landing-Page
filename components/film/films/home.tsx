"use client";
// The homepage film. One fictional student (Aisha, a new grad on OPT) and the
// problems F-1 students actually run into, each followed by the part of the
// app that answers it: unemployment days running out with no interviews,
// applying to employers that cannot hire you on OPT, a resume that does not
// match the job, one interview and no one to practise with, and no feedback
// after interviews. Screens copy the Dashboard (see screens/*). Google's
// E-Verify state and H-1B figures are real (USCIS, filer GOOGLE LLC, via
// /api/tools/everify on 2026-12-01); everything about Aisha is example data.
import { motion } from "framer-motion";
import { Hourglass, Landmark, ShieldCheck, Target, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { Greeting, KpiStrip, PipelineAndUpNext, Stack, UP_NEXT_ICONS, WorkAuthorization, overviewKpis, type Visa } from "../screens/overview";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { ResumeWriter, type ResumeDoc, type TailorResult } from "../screens/resume";
import { InterviewConference, type Line as TLine, type Panelist } from "../screens/interview";
import { FeedbackPage, feedbackLabel, type Feedback } from "../screens/feedback";

// ── Data ───────────────────────────────────────────────────────────────────
const VISA: Visa = { months: 6, days: 13, daysLeft: 195, start: "Jun 15, 2026", ends: "Jun 14, 2027", todayPct: 46, unemploymentLeft: 29, unemploymentTotal: 90 };

export const GOOGLE_H1B = [
  { year: "FY2026", approved: 6163, newHires: 2201, denied: 85 },
  { year: "FY2025", approved: 5552, newHires: 1042, denied: 57 },
  { year: "FY2024", approved: 5364, newHires: 1051, denied: 65 },
];

const GOOGLE: Job = {
  company: "Google", role: "Software Engineer, New Grad", location: "Mountain View, CA", type: "Onsite", when: "Today",
  everify: "verified", h1b: { count: 6163, year: "FY2026" }, status: "Wishlist", source: "LinkedIn",
};
const OTHERS: Job[] = [
  { company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", everify: "ended", status: "Applied", source: "Indeed", notes: "No reply yet." },
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "9 days ago", status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "8 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "6 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "3 days ago", status: "Wishlist", source: "Referral" },
];

const DOC: ResumeDoc = {
  name: "Aisha Khan", contact: "aisha@example.edu · Boston, MA · linkedin.com/in/aisha-example",
  sections: [
    { title: "Education", lines: [{ head: "Riverside University", meta: "May 2026", text: "M.S. in Computer Science · GPA 3.8" }] },
    { title: "Experience", lines: [{ head: "Software Engineering Intern, Parcel & Co", meta: "Summer 2025", bullets: ["Helped the team with backend tickets.", "Wrote scripts to clean up data.", "Attended stand-ups and code reviews."] }] },
    { title: "Projects", lines: [{ head: "Inventory API", meta: "2025", bullets: ["Worked on the backend for a class project.", "Used a database to store items."] }, { head: "Campus Events App", meta: "2024", bullets: ["Built screens for an events app with a team of four."] }] },
    { title: "Skills", lines: [{ text: "Python, Java, JavaScript, SQL, Git, React" }] },
  ],
};
const TAILOR: TailorResult = {
  before: 41, after: 78,
  matched: ["Java", "REST APIs", "SQL", "Distributed systems", "Data structures", "Testing"], missing: ["Go", "CI/CD"],
  section: "Projects", keywords: 4,
  current: "Worked on the backend for a class project.",
  // The tailor route only rewords what the resume already shows (Java and
  // SQL are in Skills, the API is the project itself); it never adds numbers or tools.
  improved: "Built the Java backend and API for a class inventory project, storing items in a SQL database.",
  added: ["Java", "SQL"], pending: 3, applied: 0,
};

const PANEL: Panelist[] = [
  { name: "Priya Menon", role: "HR Manager", kind: "hr", years: "8+ years" },
  { name: "Rohan Sharma", role: "Software Engineer Lead", kind: "lead", years: "12+ years" },
  { name: "Aditya Nair", role: "Junior Software Engineer", kind: "junior", years: "2 years" },
  { name: "Aisha Khan", role: "Interviewee", kind: "you", years: "Applying for: Software Engineer, New Grad" },
];
const LINES: TLine[] = [
  { who: "Rohan Sharma", text: "Walk me through how you'd design a URL shortener that handles a spike in traffic.", at: 500 },
  { who: "You", text: "I'd start with the write path: a service that hands out short keys, then a cache in front of the database for reads…", at: 3300 },
  { who: "Rohan Sharma", text: "Good. How would you stop two requests getting the same short key?", at: 6000 },
];

const FEEDBACK: Feedback = {
  role: "Software Engineer, New Grad", company: "Google", date: "Dec 1, 2026", type: "Technical", questions: 5,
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

const ADD_AT = 3300;
function TrackerScreen({ t, live }: ScreenProps) {
  const added = !live || t >= ADD_AT;
  const jobs = added ? [GOOGLE, ...OTHERS] : OTHERS;
  return (
    <TrackerPage kpis={trackerKpis({ applied: 14, prev: 8, replied: 1, sent: 31, interviews: 0, waiting: 9 })}
      jobs={jobs.slice(0, 6).map(j => (
        <motion.div key={j.company} initial={j === GOOGLE && live ? { opacity: 0, scale: 0.96, y: -6 } : false} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}>
          <AppCard job={j} cam={j === GOOGLE ? "g" : j.company === "Parcel & Co" ? "p" : undefined} highlight={j === GOOGLE} />
        </motion.div>
      ))}>
      <Pipeline counts={{ Wishlist: added ? 4 : 3, Applied: 31 }} />
    </TrackerPage>
  );
}

const RES = { press: 2400, results: 3600, apply: 7300 };
function ResumeScreen({ t, live }: ScreenProps) {
  const phase = !live || t >= RES.results ? "results" : t >= RES.press ? "loading" : "form";
  return <ResumeWriter doc={DOC} file="Aisha_Khan_Resume.pdf" job="Software Engineer, New Grad" company="Google" score={58} phase={phase} result={TAILOR} applied={!live || t >= RES.apply + 150} live={live} />;
}

const SCH = { open: 1500, pick: 2300 };
function ScheduledScreen({ t, live }: ScreenProps) {
  const picked = !live || t >= SCH.pick + 120;
  const open = live && t >= SCH.open + 80 && !picked;
  const g: Job = { ...GOOGLE, when: "5 days ago", status: picked ? "Technical" : "Applied", interview: "Tue, Dec 8, 10:00 AM", notes: picked ? "Recruiter replied: technical round with the team." : undefined };
  return (
    <TrackerPage kpis={trackerKpis({ applied: 14, prev: 8, replied: picked ? 2 : 1, sent: 32, interviews: picked ? 1 : 0, next: "Tue, Dec 8", waiting: 8 })}
      jobs={[g, ...OTHERS].slice(0, 6).map(j => <AppCard key={j.company} job={j} cam={j === g ? "g" : undefined} menu={j === g && open} hoverStatus={j === g && t >= SCH.pick - 350 ? "Technical" : undefined} />)}>
      <Pipeline counts={{ Wishlist: 3, Applied: picked ? 31 : 32, Technical: picked ? 1 : 0 }} />
    </TrackerPage>
  );
}

function InterviewScreen({ t, live }: ScreenProps) {
  return <InterviewConference role="Software Engineer, New Grad" round="Technical (Technical Round)" panel={PANEL} lines={LINES} question="Q 3/5" t={t} live={live} pressEnd={8400} />;
}

function FeedbackScreen({ live }: ScreenProps) {
  return <FeedbackPage f={FEEDBACK} live={live} />;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "overview", chapter: "Your OPT clock", ms: 7600,
    captions: [
      { from: 300, to: 3600, text: "Day 61 of 90 unemployment days. No interviews yet.", tone: "pain" },
      { from: 3700, to: 6500, text: "Preciprocal counts every day you have left.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "visa", fill: 0.9, max: 1.8 }, { at: 6400, dur: 900, target: null }],
    lifts: [{ id: "unemp", target: "unemp", at: 2600, hold: 1700 }],
    points: [{ at: 2300, target: "unemp", move: 1000 }, { at: 7200, target: "nav-tracker", move: 900, ax: 0.4, click: 7300 }],
    navAt: 7300,
  },
  {
    id: "tracker", chapter: "Who can hire you", ms: 10200,
    captions: [
      { from: 300, to: 3700, text: "31 applications, 1 reply, and one employer left E-Verify.", tone: "pain" },
      { from: 3800, to: 8300, text: "See who can hire you on OPT before you apply.", tone: "fix" },
    ],
    shots: [
      { at: 500, dur: 900, target: "kpis", fill: 0.92, max: 1.5 },
      { at: 2000, dur: 900, target: "pcard", fill: 0.8, max: 1.9 },
      { at: 3600, dur: 1000, target: "gcard", fill: 0.8, max: 1.9 },
      { at: 8300, dur: 900, target: null },
    ],
    lifts: [{ id: "h1b", target: "gh1b", at: 5300, hold: 1900 }],
    points: [{ at: 2700, target: "peverify", move: 900 }, { at: 5000, target: "gh1b", move: 900, ax: 0.4 }, { at: 9600, target: "gapply", move: 900, click: 9700 }],
    navAt: 9700,
  },
  {
    id: "resume", chapter: "Tailor your resume", ms: 10400,
    captions: [
      { from: 300, to: 3300, text: "One resume for every job, missing half the keywords.", tone: "pain" },
      { from: 3400, to: 8800, text: "Tailor it to the job description in one click.", tone: "fix" },
    ],
    shots: [{ at: 3800, dur: 1000, target: "match", fill: 0.85, max: 1.8 }, { at: 6800, dur: 800, target: "change", fill: 0.85, max: 1.7 }, { at: 8800, dur: 900, target: null }],
    lifts: [{ id: "match", target: "match", at: 4700, hold: 1500 }],
    points: [{ at: 2200, target: "tailorhdr", move: 1100, ay: 5, click: RES.press }, { at: 7100, target: "applybtn", move: 800, click: RES.apply }, { at: 10000, target: "nav-tracker", move: 900, ax: 0.4, click: 10100 }],
    navAt: 10100,
  },
  {
    id: "scheduled", chapter: "The reply", ms: 7800,
    captions: [
      { from: 500, to: 3700, text: "A reply. Technical interview on Tuesday.", tone: "fix" },
      { from: 3800, to: 6300, text: "One shot at it, and no one to practise with.", tone: "pain" },
    ],
    shots: [{ at: 600, dur: 900, target: "gcard", fill: 0.8, max: 1.9 }, { at: 5800, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 1300, target: "gstatus", move: 800, ax: 0.35, click: SCH.open }, { at: 2150, target: "gstatus", move: 500, ax: 0.4, ay: 5.8, click: SCH.pick }, { at: 7200, target: "gpractise", move: 1000, click: 7300 }],
    navAt: 7300,
  },
  {
    id: "interview", chapter: "Practise the interview", ms: 9000,
    captions: [{ from: 700, to: 7300, text: "Rehearse it out loud with an AI interview panel.", tone: "fix" }],
    shots: [{ at: 900, dur: 1000, target: "panel", fill: 0.94, max: 1.3 }, { at: 4200, dur: 1000, target: "transcript", fill: 0.9, max: 1.9 }, { at: 7300, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 8300, target: "end", move: 900, click: 8400 }],
    navAt: 8400,
  },
  {
    id: "feedback", chapter: "Know what to fix", ms: 8600,
    captions: [
      { from: 300, to: 3200, text: "Real interviews rarely tell you what went wrong.", tone: "pain" },
      { from: 3300, to: 7000, text: "Here you see your weakest area, and how to fix it.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "areas", fill: 0.92, max: 1.6 }, { at: 4700, dur: 900, target: "lowest", fill: 0.8, max: 1.9 }, { at: 7000, dur: 900, target: null }],
    lifts: [{ id: "score", target: "ring", at: 2400, hold: 1500 }],
    points: [{ at: 2100, target: "ring", move: 1000 }, { at: 5300, target: "lowest", move: 900, ax: 0.3 }],
    cursorOut: 7800,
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
  if (id === "match") return (
    <>
      <Eyebrow icon={Target}>Job keyword match</Eyebrow>
      <Big className="mt-4"><span className="text-red-400">{TAILOR.before}</span> <span className="text-[#5c6068]">to</span> <span className="text-emerald-400">{TAILOR.after}</span></Big>
      <Line>Tailored to the Google job description.</Line>
      <Facts items={[["Keywords matched", `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length}`], ["Still missing", TAILOR.missing.join(", ")], ["Changes suggested", String(TAILOR.pending)]]} />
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
  label: "A short film of the Preciprocal app with example data: an F-1 student with 29 of 90 unemployment days left, checking an employer's E-Verify and H-1B record before applying, tailoring a resume to the job, getting an interview, practising it with an AI interview panel, and seeing the feedback.",
  scenes: SCENES,
  screens: [
    { Screen: OverviewScreen, nav: "overview" },
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: ResumeScreen, nav: "resume", frame: "flush" },
    { Screen: ScheduledScreen, nav: "tracker" },
    { Screen: InterviewScreen, nav: "interviews", frame: "bare" },
    { Screen: FeedbackScreen, nav: "interviews" },
  ],
  still: 1,
  lift: Lift,
  end: {
    headline: <>Land the job before your <Accent>OPT clock runs out.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default HOME_FILM;
