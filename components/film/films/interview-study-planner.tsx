"use client";
// The interview planner film. One fictional student (Aisha, a new grad on
// OPT) with a technical interview a week away and no idea what to study:
// she makes a prep plan from the application's card in the Job Tracker
// ("Create Plan", then "Generate Plan"), opens it in the Planner, follows it
// day by day, ticks tasks off and checks her readiness score. Screens copy the
// Dashboard (screens/tracker.tsx, screens/tracker-board.tsx,
// screens/planner.tsx). Google's E-Verify state and H-1B figure are real
// (USCIS, filer GOOGLE LLC, via /api/tools/everify on 2026-12-01); the plan,
// its tasks and everything about Aisha are example data.
import type { ReactNode } from "react";
import { CalendarClock, Hourglass, MessageSquareReply, Send, TrendingUp } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import type { Kpi } from "../app-ui";
import { AppCard, type Job } from "../screens/tracker";
import { CreatePlanModal, TrackerBoard, UpcomingInterviews } from "../screens/tracker-board";
import { DayView, PlanPage, PlannerList, type Day, type Readiness } from "../screens/planner";

// ── Data ───────────────────────────────────────────────────────────────────
const ROLE = "Software Engineer, New Grad";
const GOOGLE: Job = {
  company: "Google", role: ROLE, location: "Mountain View, CA", type: "Onsite", when: "6 days ago", everify: "verified", h1b: { count: 6163, year: "FY2026" },
  status: "Technical", source: "LinkedIn", notes: "Recruiter invited me to a technical round.", interview: "Tue, Dec 8, 10:00 AM",
};
const OTHERS: Job[] = [
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "2 days ago", everify: "verified", h1b: { count: null }, status: "Wishlist", source: "Referral" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "8 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "LinkedIn" },
  { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "9 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "LinkedIn" },
  { company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", everify: "ended", h1b: { count: null }, status: "Applied", source: "Indeed", notes: "No reply yet." },
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "15 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "Company site" },
];
const JOBS = [OTHERS[0], GOOGLE, ...OTHERS.slice(1)];

const KPIS: Kpi[] = [
  { icon: Send, label: "Applied this week", value: 6, trend: { text: "+2", up: true }, sub: "4 the week before" },
  { icon: MessageSquareReply, label: "Response rate", value: "11%", sub: "3 of 28 sent got a reply" },
  { icon: CalendarClock, label: "Interviews, next 7 days", value: 1, tone: "indigo", sub: "Next Tue, Dec 8" },
  { icon: Hourglass, label: "Waiting over a week", value: 9, tone: "amber", sub: "Click to see them and follow up" },
];
const COUNTS = { Wishlist: 3, Applied: 25, "Phone Screen": 1, Technical: 1 } as const;

const DAY1: Day = {
  day: 1, date: "Tuesday, Dec 1", focus: "Arrays, hashing and Big-O", hours: 3, topics: ["Arrays", "Hash maps", "Big-O", "Two pointers", "Sorting"],
  tasks: [
    { title: "Solve 3 array and hashing problems", description: "Time yourself to 20 minutes each and talk through your approach out loud.", priority: "high", minutes: 60 },
    { title: "Write the Big-O for each solution", description: "Note the time and space cost of every problem you solved today.", priority: "medium", minutes: 30 },
    { title: "Write a STAR answer for today's question", description: "Draft a 2-minute answer to the behavioral question below.", priority: "medium", minutes: 20 },
  ],
  resources: [
    { type: "leetcode", title: "Arrays and hashing practice set", duration: "3 problems" },
    { type: "youtube", title: "Big-O notation in 15 minutes", duration: "15 min" },
    { type: "article", title: "Hash map patterns for coding interviews", duration: "10 min read" },
  ],
  behavioral: {
    framework: "STAR", topic: "Teamwork", question: "Tell me about a time you disagreed with a teammate on a technical decision.",
    tips: ["Name the decision and both points of view", "Say what you did, not what the team did", "End with the result and what you learned"],
  },
  tip: "Say your approach before you write code, then narrate as you go.",
};
const FOCUS: [string, string, number, string[]][] = [
  ["Strings and sliding window", "Wednesday, Dec 2", 3, ["Strings", "Sliding window", "Hash sets"]],
  ["Linked lists, stacks and queues", "Thursday, Dec 3", 3, ["Linked lists", "Stacks", "Queues", "Recursion"]],
  ["Trees and graph traversal", "Friday, Dec 4", 3.5, ["Binary trees", "BFS", "DFS", "Graphs", "Heaps"]],
  ["Dynamic programming basics", "Saturday, Dec 5", 3, ["Memoization", "1D DP", "Recursion"]],
  ["System design fundamentals", "Sunday, Dec 6", 2.5, ["Caching", "Load balancing", "Databases"]],
  ["Mock interview and review", "Monday, Dec 7", 2, ["Mock interview", "Review"]],
];
const t3 = (n: number) => [0, 1, 2].map(i => ({ title: `Task ${i + 1}`, description: "", priority: "medium" as const, minutes: 30, done: i < n }));
const daysFor = (done: number[]): Day[] => [
  { ...DAY1, tasks: DAY1.tasks.map((t, i) => ({ ...t, done: i < done[0] })) },
  ...FOCUS.map(([focus, date, hours, topics], i) => ({ day: i + 2, date, focus, hours, topics, tasks: t3(done[i + 1] ?? 0) })),
];

const FRESH: Readiness = {
  score: 15, level: "Just Beginning", recommendation: "Start with the first day's tasks. Small consistent efforts add up quickly.",
  cats: { tasks: [0, "0/21 tasks (priority-weighted: 0%)"], quiz: [0, "No quiz attempted yet"], interviews: [74, "Avg 74/100 across 1 session(s)"], consistency: [0, "No active streak"] },
  strong: [], weak: ["technical", "behavioral", "mock"],
};
const LATER: Readiness = {
  score: 54, level: "Building Up", recommendation: "You're making progress. Focus on high-priority tasks and your weak areas.",
  cats: { tasks: [66, "13/21 tasks (priority-weighted: 66%)"], quiz: [0, "No quiz attempted yet"], interviews: [74, "Avg 74/100 across 1 session(s)"], consistency: [86, "6-day streak (86% of plan)"] },
  strong: ["technical"], weak: ["mock"],
};
const TITLE = `${ROLE} at Google`;

// ── Screens ────────────────────────────────────────────────────────────────
const board = (t: number, live: boolean, modal?: ReactNode) => (
  <TrackerBoard t={t} live={live} kpis={KPIS} counts={COUNTS} total={31} count="31 applications" scroll={320} modal={modal}
    panels={<UpcomingInterviews items={[{ day: "Tue, Dec 8", time: "10:00 AM", title: TITLE, stage: "Technical" }]} />}
    jobs={JOBS.map(j => <AppCard key={j.company} job={j} cam={j === GOOGLE ? "g" : undefined} highlight={j === GOOGLE} />)} />
);

function TrackerScreen({ t, live }: ScreenProps) {
  return board(t, live);
}

const GEN = { pick: 2000, press: 4300 };
function ModalScreen({ t, live }: ScreenProps) {
  const generating = live && t >= GEN.press + 120;
  return board(t, live, <CreatePlanModal role={ROLE} company="Google" hover={live && t >= GEN.pick - 300 && t < GEN.press - 600 ? "1 week" : undefined} phase={generating ? "generating" : "pick"} />);
}

function ListScreen() {
  return (
    <PlannerList
      plans={[{ company: "Google", role: ROLE, level: "intermediate", days: 7, done: 0, total: 21, when: "7 days left", date: "Dec 8" }]}
      kpis={{ next: <>7<span className="text-[14px] font-normal text-[#7a7f88]"> days</span></>, nextSub: TITLE, done: 0, doneTotal: 0, streak: 0, streakSub: "Finish a task today to start one", active: 1, completed: 0 }} />
  );
}

const PLAN0 = { title: TITLE, date: "Dec 8, 2026", left: "7 days left", total: 21 };
function DaysScreen({ t, live }: ScreenProps) {
  return (
    <PlanPage t={t} live={live} scroll={500} scrollAt={2000} plan={{ ...PLAN0, done: 0 }} readiness={FRESH}
      days={daysFor([0]).map(d => <DayView key={d.day} d={d} cam={d.day === 1 ? "d1" : d.day === 2 ? "d2" : undefined} />)} />
  );
}

const TICK = [2700, 4700];
function TasksScreen({ t, live }: ScreenProps) {
  const n = live ? TICK.filter(x => t >= x).length : 2;
  return (
    <PlanPage t={t} live={live} scroll={660} plan={{ ...PLAN0, done: n }} readiness={FRESH}
      days={daysFor([n]).map(d => <DayView key={d.day} d={d} open={d.day === 1} cam={d.day === 1 ? "d1" : undefined} />)} />
  );
}

function ReadyScreen({ t, live }: ScreenProps) {
  return (
    <PlanPage t={t} live={live} plan={{ ...PLAN0, left: "2 days left", done: 13 }} readiness={LATER}
      days={daysFor([3, 3, 3, 2, 2, 0, 0]).map(d => <DayView key={d.day} d={d} />)} />
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "tracker", chapter: "The interview is booked", ms: 7600,
    captions: [
      { from: 300, to: 3400, text: "A technical interview at Google in 7 days.", tone: "fix" },
      { from: 3500, to: 6800, text: "And no idea what to study first.", tone: "pain" },
    ],
    shots: [{ at: 700, dur: 1000, target: "upcoming", fill: 0.9, max: 1.7 }, { at: 3700, dur: 1000, target: "gcard", fill: 0.75, max: 1.9 }, { at: 6500, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 2000, target: "upcoming-row", move: 1000, ax: 0.15 }, { at: 7100, target: "gplan", move: 1100, click: 7200 }],
    navAt: 7200,
  },
  {
    id: "create", chapter: "Make a prep plan", ms: 8000,
    captions: [
      { from: 300, to: 3400, text: "Scattered practice lists, with no order to them.", tone: "pain" },
      { from: 3500, to: 7200, text: "Pick when the interview is. Get a day-by-day plan.", tone: "fix" },
    ],
    shots: [{ at: 300, dur: 900, target: "planmodal", fill: 0.7, max: 1.8 }, { at: 5200, dur: 900, target: null }],
    lifts: [],
    points: [{ at: GEN.pick, target: "preset-1week", move: 900, click: GEN.pick + 100 }, { at: GEN.press - 100, target: "generate", move: 900, ax: 0.4, click: GEN.press }, { at: 7500, target: "nav-planner", move: 1000, ax: 0.4, click: 7600 }],
    navAt: 7600,
  },
  {
    id: "list", chapter: "Sized to the days you have", ms: 6800,
    captions: [{ from: 400, to: 5600, text: "A 7-day plan, sized to the days left before the interview.", tone: "fix" }],
    shots: [{ at: 600, dur: 1000, target: "planrow", fill: 0.85, max: 1.7 }, { at: 5000, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2600, target: "planrow", move: 1000, ax: 0.62, ay: 0.4 }, { at: 6100, target: "planrow", move: 700, ax: 0.2, ay: 0.4, click: 6200 }],
    navAt: 6200,
  },
  {
    id: "days", chapter: "A plan for every day", ms: 9000,
    captions: [
      { from: 300, to: 3300, text: "Hours of studying, and no way to tell if it is the right thing.", tone: "pain" },
      { from: 3400, to: 7600, text: "Each day has a focus, topics and a time estimate.", tone: "fix" },
    ],
    shots: [{ at: 3200, dur: 1000, target: "d1day", fill: 0.85, max: 1.6 }, { at: 7000, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 4300, target: "d1topics", move: 1000, ax: 0.3 }, { at: 8300, target: "d1toggle", move: 900, click: 8400 }],
    navAt: 8400,
  },
  {
    id: "tasks", chapter: "Tick it off", ms: 9000,
    captions: [
      { from: 300, to: 3900, text: "Today's tasks, each with a priority and a time.", tone: "fix" },
      { from: 4000, to: 7700, text: "Tick them off and the plan keeps count.", tone: "fix" },
    ],
    shots: [{ at: 500, dur: 1000, target: "d1tasks", fill: 0.9, max: 1.6 }, { at: 7600, dur: 900, target: null }],
    lifts: [],
    points: [{ at: TICK[0] - 100, target: "d1check0", move: 1000, click: TICK[0] }, { at: TICK[1] - 100, target: "d1check1", move: 900, click: TICK[1] }],
  },
  {
    id: "ready", chapter: "Know when you're ready", ms: 8600,
    captions: [
      { from: 300, to: 3200, text: "Two days to go. Are you actually ready?", tone: "pain" },
      { from: 3300, to: 7300, text: "A readiness score from your tasks, quiz, mock interviews and streak.", tone: "fix" },
    ],
    shots: [{ at: 800, dur: 1000, target: "readiness", fill: 0.85, max: 1.7 }, { at: 5300, dur: 900, target: "readiness-cats", fill: 0.9, max: 1.5 }, { at: 7400, dur: 800, target: null }],
    lifts: [{ id: "ready", target: "readiness", at: 2200, hold: 1900 }],
    points: [{ at: 1900, target: "readiness", move: 1000, ax: 0.85, ay: 0.3 }, { at: 5800, target: "readiness-cats", move: 900, ax: 0.3 }],
    cursorOut: 7800,
  },
];

function Lift() {
  return (
    <>
      <Eyebrow icon={TrendingUp} tone="warn">Readiness Score · Building Up</Eyebrow>
      <Big className="mt-4">{LATER.score} <Unit>/ 100</Unit></Big>
      <Line>13 of 21 tasks done. Mock interview practice is the weak spot.</Line>
      <Facts items={[["Tasks", `${LATER.cats.tasks[0]}%`], ["Mock interviews", "74 avg"], ["Streak", "6 days"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "interview-study-planner",
  label: "A short film of the Preciprocal interview planner with example data: an F-1 student on OPT with a technical interview in 7 days creates a prep plan from the Job Tracker, opens a day-by-day plan of topics and tasks, ticks tasks off, and checks a readiness score two days before the interview.",
  scenes: SCENES,
  screens: [
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: ModalScreen, nav: "tracker" },
    { Screen: ListScreen, nav: "planner" },
    { Screen: DaysScreen, nav: "planner" },
    { Screen: TasksScreen, nav: "planner" },
    { Screen: ReadyScreen, nav: "planner" },
  ],
  still: 3,
  lift: Lift,
  end: {
    headline: <>Know what to study, <Accent>every day until the interview.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
