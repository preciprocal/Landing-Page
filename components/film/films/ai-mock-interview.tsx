"use client";
// The AI mock interview film. Aisha (a new grad on OPT, example data) has a
// technical round in five days and no one to practise with. From the tracked
// application she builds a practice interview out of the saved job posting,
// answers the panel out loud, writes code the tech lead reads and asks about,
// freezes on the follow-up, and the feedback shows the weakest area to retake.
// Screens copy the Dashboard (see screens/*). Google's E-Verify state and
// FY2026 H-1B approvals are real (USCIS, filer GOOGLE LLC); every other
// company is fictional.
import { motion } from "framer-motion";
import { Mic, Target } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { FeedbackPage, feedbackLabel, type Feedback } from "../screens/feedback";
import { CreateInterview, type CreateForm } from "../screens/mock-create";
import { CodeConference, type Said, type Seat } from "../screens/mock-code";
import { Scroll, typed } from "../screens/mock-kit";

// ── Data ───────────────────────────────────────────────────────────────────
const BRIGHTLINE: Job = {
  company: "Brightline Labs", role: "Backend Engineer", location: "New York, NY", type: "Remote", when: "9 days ago", status: "Technical", source: "LinkedIn",
  interview: "Tue, Dec 8, 10:00 AM", notes: "Recruiter: 60 minutes with the backend team, with live coding.",
};
const JOBS: Job[] = [
  BRIGHTLINE,
  { company: "Google", role: "Software Engineer, New Grad", location: "Mountain View, CA", type: "Onsite", when: "2 days ago", everify: "verified", h1b: { count: 6163, year: "FY2026" }, status: "Wishlist", source: "LinkedIn" },
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "12 days ago", status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "6 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "5 days ago", status: "Applied", source: "Referral" },
  { company: "Harbor Analytics", role: "Software Engineer I", location: "Chicago, IL", type: "Onsite", when: "4 days ago", status: "Applied", source: "Indeed" },
];

const JD = "Backend Engineer, Brightline Labs (Remote)\nBuild and run the Python services behind our public API. You will design REST endpoints, tune PostgreSQL queries and ship with Docker on AWS. New grads welcome.";
const SKILLS = "Python, REST APIs, PostgreSQL, Docker, AWS, System design";

const PANEL: Seat[] = [
  { name: "Ananya Iyer", role: "HR Manager", kind: "hr", years: "8+ years" },
  { name: "Vikram Desai", role: "Backend Engineer Lead", kind: "lead", years: "12+ years" },
  { name: "Meera Joshi", role: "Junior Backend Engineer", kind: "junior", years: "2 years" },
  { name: "Aisha Khan", role: "Interviewee", kind: "you", years: "Applying for: Backend Engineer" },
];
const ASK: Said[] = [
  { who: "Vikram Desai", text: "Our API logs every request. How would you find the ten endpoints that get hit the most?", at: 400 },
  { who: "You", text: "I'd count requests per path in a dictionary, then take the ten largest counts…", at: 3700 },
  { who: "Vikram Desai", text: "Good. Open the code editor and write that for me.", at: 6300 },
];
const FOLLOW: Said[] = [
  { who: "Vikram Desai", text: "Good. Open the code editor and write that for me.", at: 0 },
  { who: "Vikram Desai", text: "Nice and short. Now the logs are 2 TB and don't fit in memory. What changes?", at: 5900 },
  { who: "You", text: "Hmm. I'd… maybe read the file in parts? I'm not sure how I'd merge the counts…", at: 8300 },
];
const CODE = 'from collections import Counter\n\ndef top_endpoints(logs, k=10):\n    counts = Counter(log["path"] for log in logs)\n    return counts.most_common(k)';

const FEEDBACK: Feedback = {
  role: "Backend Engineer", company: "Brightline Labs", date: "Dec 3, 2026", type: "Technical", questions: 5,
  areas: [
    { name: "Communication Skills", score: 78, comment: "Talked through the approach before writing any code." },
    { name: "Technical Knowledge", score: 72, comment: "Right tools for the first answer; unsure how to count data that does not fit in memory." },
    { name: "Problem Solving", score: 58, comment: "Stalled on the 2 TB follow-up, with no plan to split the work into parts." },
    { name: "Cultural Fit", score: 80, comment: "Asked good questions about how the team reviews code." },
    { name: "Confidence and Clarity", score: 66, comment: "A long pause on the follow-up; say the first step you would try." },
  ],
  strengths: 2, toWork: 3,
  summary: "A clean first answer and readable code. The scale follow-up is where it slipped: break a big problem into parts out loud, even before you know the whole answer.",
  well: ["Explained the approach before coding.", "Short, correct code using the standard library."],
  work: ["Practise problems where the data does not fit in memory.", "When stuck, say the first step you would try.", "Estimate sizes with numbers before choosing a design."],
};

// ── Screens ────────────────────────────────────────────────────────────────
function TrackerScreen() {
  return (
    <TrackerPage left="11 jobs left" kpis={trackerKpis({ applied: 9, prev: 11, replied: 3, sent: 28, interviews: 1, next: "Tue, Dec 8", waiting: 6 })}
      jobs={JOBS.map(j => <AppCard key={j.company} job={j} cam={j === BRIGHTLINE ? "b" : undefined} highlight={j === BRIGHTLINE} />)}>
      <Pipeline counts={{ Wishlist: 4, Applied: 23, Technical: 1 }} />
    </TrackerPage>
  );
}

const CR = { fill: 2600, read: 3800, scroll: 4600, scrollBy: 610, generate: 9000 };
function CreateScreen({ t, live }: ScreenProps) {
  const done = !live || t >= CR.read;
  const f: CreateForm = {
    practice: { stage: "technical round", company: "Brightline Labs" },
    jd: JD, role: "Backend Engineer", level: done ? "entry" : "mid", type: "technical", amount: 5,
    skills: done ? SKILLS : "",
    fill: done ? "done" : live && t >= CR.fill ? "reading" : "idle",
    generating: live && t >= CR.generate + 80,
  };
  return (
    <Scroll t={t} live={live} to={CR.scrollBy} at={CR.scroll}>
      <CreateInterview f={f} t={t} live={live} ghost={CR.scrollBy} press={{ fill: CR.fill, generate: CR.generate }} />
    </Scroll>
  );
}

function AskScreen({ t, live }: ScreenProps) {
  return <CodeConference role="Backend Engineer" round="Technical (Technical Round)" panel={PANEL} lines={ASK} question="Q 2/5" t={t} live={live} press={{ code: 8500 }} />;
}

const CD = { from: 500, to: 4300, share: 5000, end: 10100 };
function CodeScreen({ t, live }: ScreenProps) {
  const code = typed(CODE, t, live, CD.from, CD.to);
  return (
    <CodeConference role="Backend Engineer" round="Technical (Technical Round)" panel={PANEL} lines={FOLLOW} question="Q 2/5" t={t} live={live}
      code={code} codeTyping={live && t < CD.to + 400} shared={!live || t >= CD.share + 120} press={{ share: CD.share, end: CD.end }} />
  );
}

const RETAKE = 8700;
function FeedbackScreen({ t, live }: ScreenProps) {
  const down = live && t >= RETAKE - 40 && t < RETAKE + 160;
  return (
    <div className="relative">
      <FeedbackPage f={FEEDBACK} live={live} />
      {/* The header's Retake button, for the pointer (the shared screen has no camera name on it). */}
      <motion.span data-cam="retake" aria-hidden="true" className="pointer-events-none absolute right-0 top-[66px] h-10 w-[84px] rounded-lg bg-black"
        initial={false} animate={{ opacity: down ? 0.18 : 0 }} transition={{ duration: 0.12 }} />
    </div>
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "tracker", chapter: "The interview is coming", ms: 7800,
    captions: [
      { from: 300, to: 3900, text: "A technical round on Tuesday, and no one to practise with.", tone: "pain" },
      { from: 4000, to: 7300, text: "Practise this exact interview first.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "bcard", fill: 0.8, max: 1.9 }, { at: 6500, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2500, target: "bstatus", move: 1000, ax: 0.35 }, { at: 5000, target: "bpractise", move: 900 }, { at: 7150, target: "bpractise", move: 300, click: 7200 }],
    navAt: 7200,
  },
  {
    id: "create", chapter: "Built from the job posting", ms: 10800,
    captions: [
      { from: 300, to: 3200, text: "Generic question lists don't match this job.", tone: "pain" },
      { from: 3300, to: 9800, text: "So the interview is written from the posting you saved.", tone: "fix" },
    ],
    shots: [
      { at: 800, dur: 1000, target: "posting", fill: 0.9, max: 1.6 },
      { at: 4300, dur: 900, target: null },
      { at: 5800, dur: 900, target: "role", fill: 0.86, max: 1.6 },
      { at: 8000, dur: 900, target: null },
    ],
    lifts: [],
    points: [{ at: 2300, target: "fill", move: 1000, click: CR.fill }, { at: 6200, target: "skills", move: 1000, ax: 0.7 }, { at: 8900, target: "generate", move: 1000, click: CR.generate }],
    navAt: 10200,
  },
  {
    id: "ask", chapter: "Answer out loud", ms: 9000,
    captions: [
      { from: 500, to: 5800, text: "The panel asks, and you answer out loud.", tone: "fix" },
      { from: 5900, to: 8400, text: "On a technical round, there's a code editor too.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "panel", fill: 0.94, max: 1.3 }, { at: 6600, dur: 900, target: null }],
    lifts: [{ id: "ask", target: "transcript", at: 1900, hold: 2300 }],
    points: [{ at: 8300, target: "codebtn", move: 1000, click: 8500 }],
    navAt: 8500,
  },
  {
    id: "code", chapter: "The code round", ms: 10700,
    captions: [
      { from: 300, to: 5600, text: "Write the code. The interviewer reads it and asks about it.", tone: "fix" },
      { from: 5700, to: 9600, text: "Then comes the follow-up you didn't prepare for.", tone: "pain" },
    ],
    shots: [{ at: 500, dur: 1000, target: "code", fill: 0.9, max: 1.6 }, { at: 5600, dur: 900, target: null }],
    lifts: [{ id: "follow", target: "transcript", at: 6200, hold: 2100 }],
    points: [{ at: CD.share - 100, target: "share", move: 900, click: CD.share }, { at: CD.end - 100, target: "end", move: 900, click: CD.end }],
    navAt: CD.end,
  },
  {
    id: "feedback", chapter: "Find the weak spot", ms: 9600,
    captions: [
      { from: 300, to: 3300, text: "Where exactly did it fall apart?", tone: "pain" },
      { from: 3400, to: 7600, text: "Feedback names the weakest area and what to work on.", tone: "fix" },
      { from: 7700, to: 9400, text: "Then retake it until that score moves.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "areas", fill: 0.92, max: 1.6 }, { at: 3700, dur: 900, target: "lowest", fill: 0.8, max: 1.9 }, { at: 7200, dur: 900, target: null }],
    lifts: [{ id: "low", target: "lowest", at: 4700, hold: 1500 }],
    points: [{ at: 4300, target: "lowest", move: 900, ax: 0.3 }, { at: RETAKE - 100, target: "retake", move: 1000, click: RETAKE }],
    cursorOut: 9200,
  },
];

function Lift(id: string) {
  if (id === "ask" || id === "follow") {
    const l = id === "ask" ? ASK[0] : FOLLOW[1];
    return (
      <>
        <Eyebrow icon={Mic} tone={id === "ask" ? "accent" : "bad"}>{id === "ask" ? "Question 2 of 5" : "The follow-up"} · {l.who}, {PANEL[1].role}</Eyebrow>
        <Line>&ldquo;{l.text}&rdquo;</Line>
        <p className="mt-3 text-[12px] text-[#8a8f98] sm:text-[13px]">{id === "ask" ? "Spoken by the AI interviewer. You answer out loud." : "Asked about the code you just shared."}</p>
      </>
    );
  }
  const score = Math.round(FEEDBACK.areas.reduce((n, a) => n + a.score, 0) / FEEDBACK.areas.length);
  const low = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <>
      <Eyebrow icon={Target} tone="warn">Weakest area · {low.name}</Eyebrow>
      <Big className="mt-4 text-amber-300">{low.score}<Unit> / 100</Unit></Big>
      <Line>Stalled when the logs no longer fit in memory.</Line>
      <Facts items={[["Overall", `${score}, ${feedbackLabel(score)}`], ["To work on", String(FEEDBACK.toWork)], ["Next step", "Retake"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "ai-mock-interview",
  label: "A short film of the Preciprocal app with example data: an F-1 student on OPT with a technical interview in five days builds a practice interview from the saved job posting, answers an AI interview panel out loud, writes code the technical lead asks about, and sees which area scored lowest before retaking it.",
  scenes: SCENES,
  screens: [
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: CreateScreen, nav: "interviews" },
    { Screen: AskScreen, nav: "interviews", frame: "bare" },
    { Screen: CodeScreen, nav: "interviews", frame: "bare" },
    { Screen: FeedbackScreen, nav: "interviews" },
  ],
  still: 3,
  lift: Lift,
  end: {
    headline: <>Practise the interview <Accent>before it counts.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
