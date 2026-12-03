"use client";
// The film for /for/international-students. Aisha (the films' F-1 student on
// OPT, example data) a day after the homepage film: 62 of her 90 unemployment
// days are gone. Each beat is a problem students on OPT hit, then what the
// app does about it:
//   1 the clock: the Work authorization card, from the dates she entered
//   2 the fine print: a post that says "no visa sponsorship" in its last line,
//     flagged at the top by the Chrome extension
//   3 who can hire you: the Jobs page, where every job shows E-Verify, past
//     H-1B approvals and what the posting says about sponsorship
//   4 Auto-apply on one job: her resume tailored, the letter written
//   5 the employer's form: the extension fills it, answers the sponsorship
//     question only from what she saved, and she submits it herself
//   6 the tracker: the job as Applied, and an employer that left E-Verify
// Screens copy the Dashboard (see screens/*). Google's E-Verify state and H-1B
// figures are real (USCIS, filer GOOGLE LLC, the same records home.tsx uses);
// every other employer and everything about Aisha is example data.
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { FileCheck2, Hourglass, Landmark, ShieldCheck } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { Greeting, KpiStrip, PipelineAndUpNext, Stack, UP_NEXT_ICONS, WorkAuthorization, overviewKpis, type Visa } from "../screens/overview";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { JobCard, JobsFeed, type FeedCard } from "../screens/jobs-feed";
import { ApplyRun, autoRunRows, type Change, type Pages, type Row, type StepId } from "../screens/autoapply-run";
import { EmployerForm, type PortalState } from "../screens/autoapply-portal";
import { Banner, ChromeWindow, JobBoard, PinnedHeader, PostTop, type Fact, type Fit, type Posting, type Signals } from "../screens/extension-browser";
import type { ResumeDoc } from "../screens/resume-paper";
import { AISHA_RESUME } from "./aisha-resume";

// ── Data ───────────────────────────────────────────────────────────────────
// Dec 2, 2026, on OPT from Jun 15, 2026 to Jun 14, 2027: 194 days left.
const VISA: Visa = { months: 6, days: 12, daysLeft: 194, start: "Jun 15, 2026", ends: "Jun 14, 2027", todayPct: 47, unemploymentLeft: 28, unemploymentTotal: 90 };
const USED = VISA.unemploymentTotal - VISA.unemploymentLeft;

// Google's H-1B petitions by fiscal year (USCIS, filer GOOGLE LLC, the figures home.tsx uses).
const GOOGLE_H1B = [
  { year: "FY2026", approved: 6163, newHires: 2201, denied: 85 },
  { year: "FY2025", approved: 5552, newHires: 1042, denied: 57 },
  { year: "FY2024", approved: 5364, newHires: 1051, denied: 65 },
];

const ROLE = "Software Engineer, New Grad";

// The job board post (extension scene). Corvane Systems is fictional.
const CORVANE: Posting = {
  id: "corvane", company: "Corvane Systems", role: "Software Engineer I", location: "Austin, TX", workplace: "Hybrid",
  posted: "Reposted 3 months ago", applicants: "Over 100 applicants",
  facts: [{ tone: "muted", text: "No E-Verify" }, { tone: "muted", text: "No H-1B record" }],
};
const LIST: Posting[] = [
  CORVANE,
  { id: "google", company: "Google", role: ROLE, location: "Mountain View, CA", workplace: "On-site", posted: "2 days ago", facts: [{ tone: "good", text: "E-Verified" }, { tone: "good", text: "H-1B 6163" }] },
  { id: "northwind", company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", workplace: "Hybrid", posted: "1 week ago", facts: [{ tone: "good", text: "E-Verified" }, { tone: "good", text: "H-1B 41" }] },
  { id: "parcel", company: "Parcel & Co", role: "Backend Engineer", location: "United States", workplace: "Remote", posted: "3 weeks ago", facts: [{ tone: "bad", text: "E-Verify ended" }, { tone: "muted", text: "No H-1B record" }] },
  { id: "lumen", company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", workplace: "On-site", posted: "5 days ago", facts: [{ tone: "good", text: "E-Verified" }, { tone: "good", text: "H-1B 17" }] },
];
const NO_SPONSOR = "Corvane does not offer visa sponsorship for this role, now or in the future.";
const CORVANE_FIT: Fit = { score: 40, matched: ["Java", "SQL"], missing: ["Spring Boot", "AWS", "Kubernetes"] };
const CORVANE_FACTS: Fact[] = [
  { tone: "muted", text: "Not found in E-Verify", cam: "noev" },
  { tone: "muted", text: "No H-1B record found" },
  { tone: "bad", text: "Says no visa sponsorship", cam: "nospons", tip: `The posting says: ${NO_SPONSOR}` },
  { tone: "muted", text: "3+ years asked" },
];
const CORVANE_SIGNALS: Signals = {
  risk: "high", odds: "Reply rate: not enough data yet",
  list: [
    { sev: "warn", text: "Reposted. The role was listed before and is back, so it may be hard to fill or not actively hiring." },
    { sev: "warn", text: "Posted 3 months ago. Most roles that are really hiring fill or close within a month." },
  ],
};

// The Jobs page. Parcel & Co's posting says it does not sponsor, and its
// E-Verify enrollment has ended (both example data).
const GOOGLE_CARD: FeedCard = {
  id: "g", title: ROLE, company: "Google", family: "Software", posted: "today", fresh: true, line: ["Mountain View, CA", "On-site", "Full-time", "Entry level"],
  skills: { matched: 6, total: 9 }, score: 67, everify: "enrolled", h1b: GOOGLE_H1B[0].approved, flag: null,
};
const PARCEL_CARD: FeedCard = {
  id: "p", title: "Backend Engineer", company: "Parcel & Co", family: "Software", posted: "5 days ago", line: ["Austin, TX", "On-site", "Full-time", "Entry level"],
  skills: { matched: 5, total: 7 }, score: 71, everify: "ended", h1b: 0, flag: "No sponsorship",
};
const NORTHWIND_CARD: FeedCard = {
  id: "n", title: "Data Engineer I", company: "Northwind Health", family: "Data and AI", posted: "3 days ago", line: ["Boston, MA", "Hybrid", "Full-time", "Entry level"],
  skills: { matched: 4, total: 8 }, score: 50, everify: "enrolled", h1b: 41, flag: null,
};

// Auto-apply: rewordings of lines already on her resume (films/aisha-resume.ts),
// with only words it already has, as lib/applications/truthful-tailor.ts allows.
const FILE = "Aisha_Khan_Resume.pdf";
const CHANGES: Change[] = [
  { id: "c1", section: "Projects", original: "Worked on the backend for a class project.", rewrite: "Built the Java backend and REST APIs for a class inventory project." },
  { id: "c2", section: "Professional Experience", original: "Assisted with a pipeline that loads sensor readings into PostgreSQL.", rewrite: "Worked on a Python pipeline that loads sensor readings into PostgreSQL." },
];
const TAILORED: ResumeDoc = {
  ...AISHA_RESUME,
  sections: AISHA_RESUME.sections.map(sec => ({ ...sec, lines: sec.lines.map(l => ({ ...l, bullets: l.bullets?.map(b => CHANGES.find(c => c.original === b)?.rewrite ?? b) })) })),
};
const PAGES: Pages = { before: AISHA_RESUME, after: TAILORED, mark: CHANGES[0].original, highlight: CHANGES[0].rewrite };

// The employer's form: her saved details, and her saved answers to the two
// work questions (extension/sensitive-answers.js answers these only from
// what she saved, and leaves them blank otherwise).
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

const GOOGLE: Job = {
  company: "Google", role: ROLE, location: "Mountain View, CA", type: "Onsite", when: "Today",
  everify: "verified", h1b: { count: GOOGLE_H1B[0].approved, year: "FY2026" }, status: "Applied", source: "Preciprocal jobs",
};
const PARCEL: Job = {
  company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "13 days ago",
  everify: "ended", h1b: { count: null }, status: "Applied", source: "Indeed", notes: "No reply yet.",
};
const OTHERS: Job[] = [
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "10 days ago", everify: "verified", h1b: { count: 41, year: "FY2026" }, status: "Applied", source: "Company site" },
  { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "9 days ago", everify: "verified", status: "Applied", source: "LinkedIn" },
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "4 days ago", everify: "verified", h1b: { count: 17, year: "FY2026" }, status: "Wishlist", source: "Referral" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "7 days ago", status: "Applied", source: "LinkedIn" },
];

// ── Screens ────────────────────────────────────────────────────────────────
function OverviewScreen({ live }: ScreenProps) {
  return (
    <Stack>
      <Greeting date="Wednesday, December 2" name="Aisha" summary="11 applications this week" />
      <KpiStrip items={overviewKpis({ applied: 11, prev: 14, inProgress: 33, interviewing: 0, interviews: 0, followUps: 0 })} />
      <WorkAuthorization v={VISA} live={live} />
      <PipelineAndUpNext
        stages={[{ label: "Saved", n: 4, cls: "bg-slate-500/70" }, { label: "Applied", n: 33, cls: "bg-blue-500/80" }, { label: "Interviewing", n: 0, cls: "bg-indigo-500/90" }, { label: "Offers", n: 0, cls: "bg-emerald-500/90" }]}
        rates={{ response: "3%", interview: "0%" }} weeks={[4, 5, 6, 6, 8, 9, 14, 11]}
        rows={[
          { icon: UP_NEXT_ICONS.MailQuestion, tone: "slate", title: "Follow up on 8 applications", sub: "Sent over a week ago with no reply, oldest Parcel & Co" },
          { icon: UP_NEXT_ICONS.Bookmark, tone: "slate", title: "4 saved jobs to apply to", sub: "Tailor your resume and apply in a few minutes" },
        ]} />
    </Stack>
  );
}

const P = ({ children }: { children: ReactNode }) => <p className="mt-3 text-[14px] leading-[1.6] text-[#c4c7c5]">{children}</p>;

// The post scrolled just past its top card, so the extension's banner sits
// under the board's pinned header (as in chrome-extension.tsx).
const FL = { load: 500, signals: 900, tip: [2800, 5600] as const };
function FinePrintScreen({ t, live }: ScreenProps) {
  const pane = (
    <div className="flex h-full flex-col">
      <PinnedHeader p={CORVANE} />
      <div className="min-h-0 flex-1 overflow-hidden px-6">
        <div className="-mt-[150px]"><PostTop p={CORVANE} cam="ctop" /></div>
        <Banner live={live} loaded={!live || t >= FL.load} fit={CORVANE_FIT} facts={CORVANE_FACTS} signals={!live || t >= FL.signals ? CORVANE_SIGNALS : null}
          tipOn={live && t >= FL.tip[0] && t < FL.tip[1] ? "nospons" : undefined} />
        <p className="text-[18px] font-semibold text-[#f1f3f4]">About the job</p>
        <P>Corvane Systems builds routing and dispatch software for freight carriers across North America.</P>
      </div>
    </div>
  );
  return (
    <ChromeWindow tab="Software Engineer I | Corvane Systems | jobboard" url={{ host: "jobboard.example", path: "/jobs/view/4102887" }}>
      <JobBoard list={LIST} open="corvane" pane={pane} live={live} />
    </ChromeWindow>
  );
}

// The Jobs page with Auto-apply already chosen as the apply mode, scrolled
// down to the results. The cards are drawn here rather than by JobsFeed, so
// the second one can have camera names too; JobsFeed's own (empty) list
// leaves the same gap above them.
const JOB = { apply: 9000, scroll: 340 };
function JobsScreen({ t, live }: ScreenProps) {
  const press = live && t >= JOB.apply - 40 && t < JOB.apply + 160;
  return (
    <div style={{ marginTop: -JOB.scroll }}>
      <JobsFeed jobs={[]} total={187} year="2026" auto live={false}
        role="Software engineer" roles={["Backend engineer", "Full stack engineer", "Data engineer", "Platform engineer"]} updated="Dec 2, 9:00 AM" />
      <div className="space-y-3">
        <JobCard job={GOOGLE_CARD} year="2026" auto cam="g" press={press} />
        <JobCard job={PARCEL_CARD} year="2026" auto cam="p" />
        <JobCard job={NORTHWIND_CARD} year="2026" auto />
      </div>
    </div>
  );
}

// /apply/[id]?auto=1 (AutoRun.tsx), then the hand-off countdown, cut short with Open now.
const RUN = { r1: 1000, r2: 1800, r3: 2800, r4: 3600, press: 7000 };
const COUNTDOWN = 10;
function AutoApplyScreen({ t, live }: ScreenProps) {
  const at = live ? t : RUN.press;
  const labels = autoRunRows("Google");
  const ends = [RUN.r1, RUN.r2, RUN.r3, RUN.r4];
  const running = ["Tailoring your resume to the job description", "", "Writing it from your tailored resume", "Sending your tailored resume and letter", ""];
  const done = [`${CHANGES.length} changes passed the fact checks and fit in ${FILE}`, "5 to 7 of 11 job keywords", "288 words", "Ready to fill the form"];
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
    <ApplyRun role={ROLE} company="Google" step={step} done={{ resume: at >= RUN.r2, letter: at >= RUN.r3 }} rows={rows} launch={launch}
      fileName={FILE} changes={at >= RUN.r2 ? CHANGES : null} pages={PAGES} live={live} />
  );
}

// The employer's form in the same tab, filled by the extension on arrival
// (startHandoffFill): text fields, then the two questions, then the files.
const FORM = { start: 700, step: 350, uploaded: 4300, submit: 7200, toast: 7700, next: 8900 };
function PortalScreen({ t, live }: ScreenProps) {
  const n = FIELDS.length + QUESTIONS.length;
  const filled = live ? Math.max(0, Math.min(n, Math.floor((t - FORM.start) / FORM.step) + 1)) : n;
  const typedAll = FORM.start + n * FORM.step;
  const s: PortalState = {
    filled,
    phase: !live || t >= FORM.uploaded ? "done" : t >= typedAll ? "uploading" : "filling",
    submitted: live && t >= FORM.submit + 200,
    pressSubmit: live && t >= FORM.submit - 40 && t < FORM.submit + 160,
    toast: live && t >= FORM.toast,
  };
  return <EmployerForm company="Google" role={ROLE} location="Mountain View, CA" fields={FIELDS} files={FILES} questions={QUESTIONS} s={s} live={live} />;
}

function TrackerScreen({ live }: ScreenProps) {
  const jobs = [GOOGLE, PARCEL, ...OTHERS];
  return (
    <TrackerPage kpis={trackerKpis({ applied: 12, prev: 14, replied: 1, sent: 34, interviews: 0, waiting: 8 })}
      jobs={jobs.map(j => (
        <motion.div key={j.company} initial={j === GOOGLE && live ? { opacity: 0, scale: 0.96, y: -6 } : false} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, delay: j === GOOGLE ? 0.4 : 0, ease: [0.21, 0.47, 0.32, 0.98] }}>
          <AppCard job={j} cam={j === GOOGLE ? "g" : j === PARCEL ? "p" : undefined} highlight={j === GOOGLE} />
        </motion.div>
      ))}>
      <Pipeline counts={{ Wishlist: 4, Applied: 34 }} />
    </TrackerPage>
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "clock", chapter: "The OPT clock", ms: 7200,
    captions: [
      { from: 300, to: 3600, text: `${USED} of ${VISA.unemploymentTotal} unemployment days gone, and no offer yet.`, tone: "pain" },
      { from: 3700, to: 7000, text: "Your days left on OPT and your unemployment days, on one card.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "visa", fill: 0.9, max: 1.8 }, { at: 6200, dur: 900, target: null }],
    lifts: [{ id: "unemp", target: "unemp", at: 2500, hold: 1900 }],
    points: [{ at: 2200, target: "unemp", move: 1000 }],
  },
  {
    id: "fine-print", chapter: "The fine print", ms: 7600,
    captions: [
      { from: 300, to: 3500, text: "\"No visa sponsorship\", in the last line of a long post.", tone: "pain" },
      { from: 3600, to: 7400, text: "The extension reads the whole post and flags it at the top.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "facts", fill: 0.9, max: 1.9 }, { at: 6800, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 2700, target: "nospons", move: 1000, ax: 0.5 }, { at: 6000, target: "noev", move: 700, ax: 0.5 }],
  },
  {
    id: "jobs", chapter: "Who can hire you", ms: 9800,
    captions: [
      { from: 300, to: 3300, text: "STEM OPT needs an E-Verify employer. This one left E-Verify.", tone: "pain" },
      { from: 3400, to: 7000, text: "Every job shows E-Verify, past H-1B approvals and sponsorship limits.", tone: "fix" },
      { from: 7100, to: 9700, text: "Pick a job and press Auto-apply.", tone: "fix" },
    ],
    shots: [
      { at: 600, dur: 1000, target: "pcard", fill: 0.92, max: 1.4 },
      { at: 3500, dur: 1000, target: "gcard", fill: 0.92, max: 1.4 },
      { at: 7600, dur: 900, target: null },
    ],
    lifts: [{ id: "h1b", target: "gh1b", at: 4700, hold: 1900 }],
    points: [{ at: 1700, target: "psignals", move: 900, ax: 0.3 }, { at: 4400, target: "gh1b", move: 900, ax: 0.4 }, { at: 8900, target: "gapply", move: 1100, click: JOB.apply }],
    navAt: JOB.apply,
  },
  {
    id: "autoapply", chapter: "Auto-apply", ms: 7600,
    captions: [
      { from: 300, to: 3500, text: "Your resume tailored to this job, and the cover letter written.", tone: "fix" },
      { from: 3600, to: 7300, text: "Each change rewords what your resume already says.", tone: "fix" },
    ],
    shots: [{ at: 500, dur: 900, target: "rows", fill: 0.9, max: 1.5 }, { at: 5400, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 6800, target: "opennow", move: 1000, click: RUN.press }],
    navAt: RUN.press,
  },
  {
    id: "portal", chapter: "The sponsorship question", ms: 9200,
    captions: [
      { from: 300, to: 2900, text: "Then the form asks: will you need visa sponsorship?", tone: "pain" },
      { from: 3000, to: 5900, text: "Answered only from what you saved. Never guessed.", tone: "fix" },
      { from: 6000, to: 8900, text: "You check every answer and submit it yourself.", tone: "fix" },
    ],
    shots: [
      { at: 400, dur: 900, target: "questions", fill: 0.85, max: 1.8 },
      { at: 4600, dur: 900, target: "sidebody", fill: 0.92, max: 1.4 },
      { at: 6300, dur: 800, target: null },
    ],
    lifts: [{ id: "sponsor", target: "q1", at: 3100, hold: 1300 }],
    points: [{ at: 7100, target: "submit", move: 900, click: FORM.submit }, { at: 8800, target: "trackertab", move: 1000, ax: 0.4, click: FORM.next }],
    navAt: FORM.next,
  },
  {
    id: "tracker", chapter: "Your tracker", ms: 7400,
    captions: [
      { from: 300, to: 3300, text: "Submitted, and in your tracker as Applied.", tone: "fix" },
      { from: 3400, to: 5400, text: "One employer you applied to has left E-Verify.", tone: "pain" },
      { from: 5500, to: 7300, text: "Every card shows it, next to the H-1B record.", tone: "fix" },
    ],
    shots: [{ at: 600, dur: 900, target: "gcard", fill: 0.8, max: 1.9 }, { at: 3500, dur: 1000, target: "pcard", fill: 0.8, max: 1.9 }, { at: 6500, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 1800, target: "geverify", move: 900, ax: 0.4 }, { at: 4300, target: "peverify", move: 900, ax: 0.4 }],
    cursorOut: 6700,
  },
];

function Lift(id: string) {
  if (id === "unemp") return (
    <>
      <Eyebrow icon={Hourglass} tone="warn">Unemployment days · post-completion OPT</Eyebrow>
      <Big className="mt-4 text-amber-300">{VISA.unemploymentLeft} <Unit>of {VISA.unemploymentTotal} left</Unit></Big>
      <Line>From the dates and days you entered. Confirm your count with your DSO.</Line>
      <Facts items={[["Used", String(USED)], ["With STEM OPT", "150 in total"], ["Days left on OPT", String(VISA.daysLeft)]]} />
    </>
  );
  if (id === "h1b") {
    const [now, prev] = GOOGLE_H1B;
    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <Eyebrow icon={Landmark}>Google · {now.year} H-1B petitions</Eyebrow>
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300"><ShieldCheck size={12} />E-Verified</span>
        </div>
        <Big className="mt-4 text-sky-300">{now.approved.toLocaleString("en-US")} <Unit>approved</Unit></Big>
        <Line>And the posting puts no limits on sponsorship.</Line>
        <Facts items={[["New hires", now.newHires.toLocaleString("en-US")], ["Denied", String(now.denied)], [`${prev.year} approved`, prev.approved.toLocaleString("en-US")]]} />
        <p className="mt-3 text-[11px] leading-snug text-[#8a8f98] sm:text-[12.5px]">Past petitions, not a promise to sponsor you. Source: USCIS and E-Verify records.</p>
      </>
    );
  }
  return (
    <>
      <Eyebrow icon={FileCheck2} tone="good">Visa sponsorship · your saved answer</Eyebrow>
      <Big className="mt-4">Yes</Big>
      <Line>From your Auto-apply details. With no saved answer, it is left blank for you.</Line>
      <Facts items={[["Work authorization", "Yes, saved"], ["Sponsorship", "Yes, saved"], ["Who submits", "You"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "for-international-students",
  label: "A short film of the Preciprocal app with example data: an F-1 student on OPT with 28 of 90 unemployment days left sees a job post's buried \"no visa sponsorship\" line flagged by the Chrome extension, finds jobs on the Jobs page with each employer's E-Verify status, past H-1B approvals and sponsorship limits, uses Auto-apply to tailor her resume and open the employer's form, where her saved answer to the sponsorship question is filled in and she submits it herself, and sees the job in her tracker as Applied next to an employer that has left E-Verify.",
  scenes: SCENES,
  screens: [
    { Screen: OverviewScreen, nav: "overview" },
    { Screen: FinePrintScreen, nav: "extension", frame: "bare" },
    { Screen: JobsScreen, nav: "jobs" },
    { Screen: AutoApplyScreen, nav: "jobs" },
    { Screen: PortalScreen, nav: "jobs", frame: "bare" },
    { Screen: TrackerScreen, nav: "tracker" },
  ],
  still: 2,
  lift: Lift,
  end: {
    headline: <>Spend your OPT days on employers <Accent>who can hire you.</Accent></>,
    note: "Built for F-1 students on OPT and STEM OPT.",
  },
};
export default FILM;
