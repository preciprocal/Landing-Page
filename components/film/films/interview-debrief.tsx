"use client";
// The Interview Journal film. Aisha (a new grad on OPT, example data) has
// been turned down after two technical rounds with no reason given. She logs
// her latest round right after it ends (the questions they asked, what went
// poorly), the journal's AI analysis finds the pattern across her rounds, and
// when the same company moves her to the final round, the practice interview
// is built from the posting and the questions she logged with them
// (lib/interview/practice-context.ts). Screens copy the Dashboard (see
// screens/*). All companies are fictional.
import { MessageSquare, Brain } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { CreateInterview, type CreateForm } from "../screens/mock-create";
import { Scroll, typed, typing } from "../screens/mock-kit";
import {
  AILoading, AIResults, AIStart, AIStartGhost, EntryList, JournalForm, JournalHeader, JournalKpis, LogFilters, MAIN_TABS, TabBar,
  type Analysis, type Draft, type Entry,
} from "../screens/journal";

// ── Data ───────────────────────────────────────────────────────────────────
const PAST: Entry[] = [
  { company: "Northwind Health", title: "Data Engineer I", date: "Nov 20, 2026", stage: "technical", outcome: "rejected", minutes: 45, score: 50, before: "nervous", after: "exhausted", difficulty: 4, questions: 3 },
  { company: "Atlas Finance", title: "Junior Developer", date: "Nov 13, 2026", stage: "phone-screen", outcome: "moved-forward", minutes: 30, score: 75, before: "neutral", after: "confident", difficulty: 2, questions: 3 },
  { company: "Harbor Analytics", title: "Software Engineer I", date: "Nov 6, 2026", stage: "technical", outcome: "rejected", minutes: 60, score: 45, before: "anxious", after: "exhausted", difficulty: 5, questions: 2 },
];
const QUESTIONS = [
  "Write a SQL query for each team's three slowest builds.",
  "How would you roll back a bad deploy across 40 services?",
  "Tell me about a time a test you wrote caught a real bug.",
];
const LUMEN: Entry = { company: "Lumen Robotics", title: "Platform Engineer", date: "Dec 1, 2026", stage: "technical", outcome: "pending", minutes: 60, score: 55, before: "nervous", after: "anxious", difficulty: 4, questions: QUESTIONS.length };
const ALL = [LUMEN, ...PAST];

const REFLECT = {
  well: "Clear rollback plan. Good rapport with both interviewers.",
  poorly: "Froze on the SQL question. Could not remember window functions.",
  surprises: "A live SQL question for a platform role.",
  followUp: "Practise window functions. Send a thank-you note.",
};

const ANALYSIS: Analysis = {
  readiness: 48, label: "Developing", count: ALL.length,
  verdict: "You do well with people questions and lose technical rounds to live SQL. Fix that before your next round.",
  strengths: [{ area: "Phone screens", evidence: "Moved forward at Atlas Finance after a calm, structured call.", how: "Bring the same structure to technical answers." }],
  patterns: [
    { pattern: "Stalls on live SQL questions", impact: "negative", evidence: "Northwind Health, Harbor Analytics and Lumen Robotics technical rounds",
      explanation: "All three technical rounds had a live SQL question, and each time you wrote that you froze on it. Window functions and joins come up most." },
    { pattern: "Nerves before technical rounds", impact: "negative", evidence: "Nervous or anxious before all three",
      explanation: "Your self-score drops on every round you went into feeling anxious." },
  ],
};

const LUMEN_JOB: Job = {
  company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "18 days ago", status: "Final Round", source: "Referral",
  interview: "Thu, Dec 10, 2:00 PM", notes: "Moved forward after the technical round.",
};
const JOBS: Job[] = [
  LUMEN_JOB,
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "21 days ago", status: "Phone Screen", source: "LinkedIn", interview: "Mon, Dec 7, 11:00 AM" },
  { company: "Brightline Labs", role: "Backend Engineer", location: "New York, NY", type: "Remote", when: "9 days ago", status: "Applied", source: "LinkedIn", notes: "No reply yet." },
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "1 month ago", status: "Rejected", source: "Company site" },
  { company: "Harbor Analytics", role: "Software Engineer I", location: "Chicago, IL", type: "Onsite", when: "1 month ago", status: "Rejected", source: "Indeed" },
  { company: "Cobalt Systems", role: "Site Reliability Engineer I", location: "Denver, CO", type: "Hybrid", when: "3 days ago", status: "Applied", source: "LinkedIn" },
];
const JD = "Platform Engineer, Lumen Robotics (Pittsburgh)\nKeep our build and deploy pipeline fast and safe across 40 services. Python, SQL, Kubernetes and CI/CD. Early-career engineers welcome.";

// ── Screens ────────────────────────────────────────────────────────────────
const S1 = { log: 7600 };
function LogScreen({ t, live }: ScreenProps) {
  return (
    <div className="space-y-4 pt-4">
      <JournalHeader t={t} live={live} press={S1.log} />
      <JournalKpis entries={PAST} />
      <TabBar tabs={MAIN_TABS} active="log" />
      <LogFilters />
      <EntryList entries={PAST} live={live} cams={{ "Northwind Health": "rn", "Harbor Analytics": "rh" }} />
    </div>
  );
}

const EMPTY: Draft = {
  company: "", title: "", date: "Dec 1, 2026", stage: "phone-screen", outcome: "pending", minutes: 45, interviewers: 1, before: "neutral", after: "neutral", score: 70, difficulty: 3,
  questions: [""], well: "", poorly: "", surprises: "", followUp: "", notes: "",
};

// Scene 2: the round and how it went, then the page scrolls to the questions.
const R = { company: [600, 1500], title: [1600, 2400], stage: 2900, minutes: 3300, people: 3600, scroll: 3900, scrollBy: 170, before: 4900, after: 5600, score: 6400, stars: 7100 } as const;
function RoundScreen({ t, live }: ScreenProps) {
  const at = (ms: number) => !live || t >= ms;
  const d: Draft = {
    ...EMPTY,
    company: typed("Lumen Robotics", t, live, R.company[0], R.company[1]),
    title: typed("Platform Engineer", t, live, R.title[0], R.title[1]),
    stage: at(R.stage) ? "technical" : "phone-screen",
    minutes: at(R.minutes) ? 60 : 45, interviewers: at(R.people) ? 2 : 1,
    before: at(R.before) ? "nervous" : "neutral", after: at(R.after) ? "anxious" : "neutral",
    score: at(R.score) ? 55 : 70, difficulty: at(R.stars) ? 4 : 3,
    focus: typing(t, live, R.company[0], R.company[1]) ? "company" : typing(t, live, R.title[0], R.title[1]) ? "title" : live && t >= R.stage - 500 && t < R.stage + 200 ? "stage" : undefined,
  };
  return (
    <div className="pt-4">
      <Scroll t={t} live={live} to={R.scrollBy} at={R.scroll}>
        <div className="space-y-4">
          <JournalHeader form t={t} live={live} />
          <JournalKpis entries={PAST} />
          <JournalForm d={d} t={t} live={live} ghost={R.scrollBy} pre={["round", "stage"]} />
        </div>
      </Scroll>
    </div>
  );
}

// Scene 3: the questions they asked, then the reflection, then save.
const Q = { q: [[400, 1400], [1600, 2600], [2800, 3700]], scrollFrom: 700, scrollTo: 950, scroll: 3900, well: [4500, 5200], poorly: [5300, 6600], surprises: [6700, 7300], followUp: [7400, 8000], save: 8800 } as const;
function QuestionsScreen({ t, live }: ScreenProps) {
  const rows = !live ? 3 : t >= Q.q[2][0] - 150 ? 3 : t >= Q.q[1][0] - 150 ? 2 : 1;
  const focus = (["q0", "q1", "q2"] as const).find((_, i) => typing(t, live, Q.q[i][0], Q.q[i][1]))
    ?? (["well", "poorly", "surprises", "followUp"] as const).find(k => typing(t, live, Q[k][0], Q[k][1]));
  const d: Draft = {
    ...EMPTY, company: "Lumen Robotics", title: "Platform Engineer", stage: "technical", minutes: 60, interviewers: 2, before: "nervous", after: "anxious", score: 55, difficulty: 4,
    questions: QUESTIONS.slice(0, rows).map((q, i) => typed(q, t, live, Q.q[i][0], Q.q[i][1])),
    well: typed(REFLECT.well, t, live, Q.well[0], Q.well[1]), poorly: typed(REFLECT.poorly, t, live, Q.poorly[0], Q.poorly[1]),
    surprises: typed(REFLECT.surprises, t, live, Q.surprises[0], Q.surprises[1]), followUp: typed(REFLECT.followUp, t, live, Q.followUp[0], Q.followUp[1]),
    focus,
  };
  return (
    <div className="pt-4">
      <Scroll t={t} live={live} from={Q.scrollFrom} to={Q.scrollTo} at={Q.scroll}>
        <div className="space-y-4">
          <JournalHeader form t={t} live={live} />
          <JournalKpis entries={PAST} />
          <JournalForm d={d} t={t} live={live} ghost={Q.scrollTo - Q.scrollFrom} pre={["questions"]} press={{ save: Q.save }} />
        </div>
      </Scroll>
    </div>
  );
}

// Scene 4: the new entry in the log, then AI Analysis; the page scrolls to its patterns.
const A = { tab: 1100, analyse: 2700, results: 4300, scroll: 4600, scrollBy: 220, patterns: 6500 };
function AnalysisScreen({ t, live }: ScreenProps) {
  const at = (ms: number) => !live || t >= ms;
  const view = at(A.tab + 100) ? "ai" : "log";
  return (
    <div className="pt-4">
      <Scroll t={t} live={live} to={A.scrollBy} at={A.scroll}>
        <div className="space-y-4">
          <JournalHeader t={t} live={live} />
          <JournalKpis entries={ALL} />
          <TabBar tabs={MAIN_TABS} active={view} cam={id => (id === "ai" ? "tab-ai" : undefined)} ghost={A.scrollBy} />
          {view === "log" ? (
            <>
              <LogFilters />
              <EntryList entries={ALL} live={live} fresh="Lumen Robotics" />
            </>
          ) : at(A.results) ? (
            <AIResults a={ANALYSIS} section={at(A.patterns + 100) ? "patterns" : "overview"} live={live}>
              {!live && <AIStartGhost count={ALL.length} dy={A.scrollBy} />}
            </AIResults>
          ) : at(A.analyse + 100) ? <AILoading count={ALL.length} /> : <AIStart count={ALL.length} t={t} live={live} press={A.analyse} />}
        </div>
      </Scroll>
    </div>
  );
}

function TrackerScreen() {
  return (
    <TrackerPage left="11 jobs left" kpis={trackerKpis({ applied: 7, prev: 9, replied: 4, sent: 26, interviews: 2, next: "Mon, Dec 7", waiting: 5 })}
      jobs={JOBS.map(j => <AppCard key={j.company} job={j} cam={j === LUMEN_JOB ? "l" : undefined} highlight={j === LUMEN_JOB} />)}>
      <Pipeline counts={{ Wishlist: 2, Applied: 18, "Phone Screen": 1, "Final Round": 1 }} />
    </TrackerPage>
  );
}

function PractiseScreen({ t, live }: ScreenProps) {
  const f: CreateForm = {
    practice: { stage: "final round", company: "Lumen Robotics" },
    jd: JD, role: "Platform Engineer", level: "entry", type: "mixed", amount: 5, skills: "Python, SQL, Kubernetes, CI/CD", fill: "idle",
  };
  return <CreateInterview f={f} t={t} live={live} />;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "log", chapter: "No reason given", ms: 8200,
    captions: [
      { from: 300, to: 3900, text: "Two technical rounds, two rejections, no reason given.", tone: "pain" },
      { from: 4000, to: 7300, text: "Log every round in the Interview Journal.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "list", fill: 0.9, max: 1.6 }, { at: 6300, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2300, target: "rn-outcome", move: 1000 }, { at: S1.log - 100, target: "log", move: 1000, click: S1.log }],
    navAt: S1.log,
  },
  {
    id: "round", chapter: "Right after the round", ms: 9600,
    captions: [
      { from: 300, to: 3600, text: "A day later, you can't remember what they asked.", tone: "pain" },
      { from: 3700, to: 8800, text: "So write the round down while it's fresh.", tone: "fix" },
    ],
    shots: [{ at: 600, dur: 1000, target: "round", fill: 0.9, max: 1.6 }, { at: 4300, dur: 1000, target: "feel", fill: 0.9, max: 1.6 }, { at: 8300, dur: 900, target: null }],
    lifts: [],
    points: [
      { at: R.stage - 100, target: "stage", move: 900, click: R.stage },
      { at: R.before - 100, target: "feel-before", move: 900, click: R.before },
      { at: R.after - 100, target: "feel-after", move: 600, click: R.after },
      { at: R.score - 100, target: "score", move: 700, ax: 0.55, ay: 0.85, click: R.score },
    ],
  },
  {
    id: "questions", chapter: "What they asked", ms: 9400,
    captions: [
      { from: 300, to: 3300, text: "Next round, the same questions catch you out.", tone: "pain" },
      { from: 3400, to: 8600, text: "Save what they asked, and what went poorly.", tone: "fix" },
    ],
    shots: [{ at: 500, dur: 900, target: "questions", fill: 0.9, max: 1.6 }, { at: 3800, dur: 900, target: null }, { at: 5000, dur: 900, target: "reflection", fill: 0.9, max: 1.5 }, { at: 8000, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 5600, target: "r-poorly", move: 1000, ax: 0.8 }, { at: Q.save - 100, target: "save", move: 1000, click: Q.save }],
    navAt: Q.save,
  },
  {
    id: "patterns", chapter: "Find the pattern", ms: 11600,
    captions: [
      { from: 300, to: 4200, text: "Is it the same mistake every time?", tone: "pain" },
      { from: 4300, to: 10300, text: "AI reads every round you logged and finds the pattern.", tone: "fix" },
    ],
    shots: [{ at: 5300, dur: 900, target: "verdict", fill: 0.9, max: 1.6 }, { at: 6700, dur: 900, target: "pattern", fill: 0.85, max: 1.7 }, { at: 10200, dur: 800, target: null }],
    lifts: [{ id: "pattern", target: "pattern", at: 7500, hold: 1800 }],
    points: [
      { at: A.tab - 100, target: "tab-ai", move: 900, click: A.tab },
      { at: A.analyse - 100, target: "analyse", move: 900, click: A.analyse },
      { at: A.patterns - 100, target: "sec-patterns", move: 1000, click: A.patterns },
      { at: 11000, target: "nav-tracker", move: 900, ax: 0.4, click: 11100 },
    ],
    navAt: 11100,
  },
  {
    id: "final", chapter: "The next round", ms: 7000,
    captions: [
      { from: 300, to: 3400, text: "Lumen Robotics moved you to the final round.", tone: "fix" },
      { from: 3500, to: 6300, text: "Same company, and that SQL question could come back.", tone: "pain" },
    ],
    shots: [{ at: 600, dur: 1000, target: "lcard", fill: 0.8, max: 1.9 }, { at: 5800, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 2300, target: "lstatus", move: 1000, ax: 0.35 }, { at: 4300, target: "lpractise", move: 1000 }, { at: 6350, target: "lpractise", move: 250, click: 6400 }],
    navAt: 6400,
  },
  {
    id: "practise", chapter: "Practise what they asked", ms: 8200,
    captions: [{ from: 400, to: 7600, text: "Your practice is built from the posting and the questions you logged.", tone: "fix" }],
    shots: [{ at: 800, dur: 1000, target: "banner", fill: 0.9, max: 1.7 }, { at: 6500, dur: 900, target: null }],
    lifts: [{ id: "asked", target: "banner", at: 2500, hold: 2400 }],
    points: [{ at: 2200, target: "banner", move: 1000, ax: 0.3 }],
    cursorOut: 7200,
  },
];

function Lift(id: string) {
  if (id === "pattern") return (
    <>
      <Eyebrow icon={Brain} tone="bad">AI pattern · negative</Eyebrow>
      <Big className="mt-4 text-rose-300">3<Unit> of 3 technical rounds</Unit></Big>
      <Line>Stalled on a live SQL question each time.</Line>
      <Facts items={[["Rounds logged", String(ALL.length)], ["Readiness", `${ANALYSIS.readiness}, ${ANALYSIS.label}`], ["Questions saved", String(ALL.reduce((n, e) => n + e.questions, 0))]]} />
    </>
  );
  return (
    <>
      <Eyebrow icon={MessageSquare}>From your journal · Lumen Robotics, technical round</Eyebrow>
      <ul className="mt-4 space-y-2">
        {QUESTIONS.map(q => (
          <li key={q} className="flex gap-2.5 text-[14px] font-medium leading-snug tracking-[-0.01em] text-[#f7f8f8] sm:text-[17px]">
            <span className="mt-[0.05em] flex-shrink-0 text-[#a9b0f7]">›</span>{q}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12px] leading-snug text-[#8a8f98] sm:text-[13px]">The final-round practice is written from these and the saved job posting.</p>
    </>
  );
}

const FILM: FilmDef = {
  id: "interview-debrief",
  label: "A short film of the Preciprocal app with example data: an F-1 student on OPT, turned down after two technical rounds with no reason given, logs her latest interview in the Interview Journal with the questions they asked, lets AI find the pattern across her rounds, and starts a final-round practice interview built from the questions she logged.",
  scenes: SCENES,
  screens: [
    { Screen: LogScreen, nav: "journal" },
    { Screen: RoundScreen, nav: "journal" },
    { Screen: QuestionsScreen, nav: "journal" },
    { Screen: AnalysisScreen, nav: "journal" },
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: PractiseScreen, nav: "interviews" },
  ],
  still: 3,
  lift: Lift,
  end: {
    headline: <>Walk into the next round <Accent>knowing what to fix.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
