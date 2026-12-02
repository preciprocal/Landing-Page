"use client";
// The resume tailoring film. Aisha (a new grad on OPT, example data) has sent
// the same resume to every job. The Analysis tab scores it and lists what to
// fix first, the Recruiter tab simulates a first look, and the Writer's
// Tailor tab rewrites it for one job description using only what the resume
// already says (app/api/resume/tailor: no new numbers, tools or skills;
// missing job keywords are listed, not added). Screens copy the Dashboard
// (screens/resume-tabs.tsx). The company and the job are fictional.
import { Eye, ScanSearch, Target } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import type { ResumeDoc } from "../screens/resume";
import { AnalysisView, RecruiterView, ResumeTabs, WriterTailor, scoreWord, type Area, type RecruiterSim, type ResumeMeta, type SaveState, type Tailored } from "../screens/resume-tabs";

// ── Data ───────────────────────────────────────────────────────────────────
const DOC: ResumeDoc = {
  name: "Aisha Khan", contact: "aisha@example.edu · Boston, MA · linkedin.com/in/aisha-example",
  sections: [
    { title: "Education", lines: [{ head: "Riverside University", meta: "May 2026", text: "M.S. in Computer Science · GPA 3.8" }] },
    { title: "Experience", lines: [{ head: "Software Engineering Intern, Parcel & Co", meta: "Summer 2025", bullets: ["Helped the team with backend tickets.", "Wrote scripts to clean up data.", "Attended stand-ups and code reviews."] }] },
    { title: "Projects", lines: [{ head: "Inventory API", meta: "2025", bullets: ["Worked on the backend for a class project.", "Used a database to store items."] }, { head: "Campus Events App", meta: "2024", bullets: ["Built screens for an events app with a team of four."] }] },
    { title: "Skills", lines: [{ text: "Python, Java, JavaScript, SQL, Git, React, REST APIs, JUnit" }] },
  ],
};
const META: ResumeMeta = { doc: DOC, file: "Aisha_Khan_Resume.pdf", job: "Backend Engineer, New Grad", company: "Brightline Labs", score: 58 };

const AREAS: Area[] = [
  { key: "ATS", score: 66, tips: [
    { tip: "Dates use seasons, such as Summer 2025. Some systems read a month and year more reliably.", solution: "Write Jun 2025 to Aug 2025." },
    { tip: "Standard section headings a system can find.", good: true },
  ] },
  { key: "content", score: 48, tips: [
    { tip: "Bullets say what you were part of, not what you built.", solution: "Start each bullet with what you made: built, wrote, shipped." },
    { tip: "No bullet says what changed because of your work.", solution: "Add the result, in words if you have no number." },
  ] },
  { key: "structure", score: 72, tips: [
    { tip: "Each project has only one or two short lines." },
    { tip: "One page, with Education first for a new grad.", good: true },
    { tip: "Dates and spacing are consistent.", good: true },
  ] },
  { key: "skills", score: 44, tips: [
    { tip: "Skills are listed, but no bullet shows where you used them.", solution: "Name the tool in the bullet where you used it, such as Java in your Inventory API project." },
    { tip: "Testing appears only as JUnit in the Skills line." },
    { tip: "Java, SQL and REST APIs are listed.", good: true },
  ] },
  { key: "toneAndStyle", score: 61, tips: [
    { tip: "\"Helped\" and \"Worked on\" make your own work sound small.", solution: "Say what you did yourself, in plain words." },
    { tip: "Short, plain sentences.", good: true },
  ] },
];

const SIM: RecruiterSim = {
  score: 52, pass: false, review: 8, glance: 6,
  standout: ["M.S. in Computer Science, Riverside University, GPA 3.8."],
  concerns: [
    "\"Helped the team with backend tickets\" does not say what was built.",
    "No bullet in Experience or Projects shows a result.",
  ],
  heatmap: [
    { section: "Work Experience", attention: 55, time: 4, notes: "Software Engineering Intern, Parcel & Co: the bullets describe tasks, not results." },
    { section: "Skills", attention: 78, time: 2, notes: "Java, SQL and REST APIs stand out." },
  ],
};

const TAILOR: Tailored = {
  jd: "Build and maintain backend services for our logistics platform. You will write Java or Go, design REST APIs, work with SQL databases and write unit tests with JUnit. Experience with CI/CD is a plus.",
  before: 41, after: 74, matched: ["Java", "REST APIs", "SQL", "JUnit"], missing: ["Go", "CI/CD"],
  section: "Projects", keywords: ["Java", "REST APIs", "SQL", "React"],
  original: "Worked on the backend for a class project.",
  rewrite: "Built the backend of a class inventory project as a REST API in Java.",
  others: [
    "Used a database to store items. → Stored the project's inventory data in a SQL database.",
    "Built screens for an events app with a team of four. → Built React screens for a campus events app with a team of four.",
  ],
};

// ── Screens ────────────────────────────────────────────────────────────────
function ScoreScreen({ live }: ScreenProps) {
  return <ResumeTabs meta={META} tab="Analysis"><AnalysisView overall={META.score} areas={AREAS} live={live} /></ResumeTabs>;
}

function FixScreen({ live }: ScreenProps) {
  return <ResumeTabs meta={META} tab="Analysis"><AnalysisView overall={META.score} areas={AREAS} scroll={262} scrollDelay={0.35} live={live} /></ResumeTabs>;
}

const REC_SCROLL = 96;
function RecruiterScreen({ live }: ScreenProps) {
  return <ResumeTabs meta={META} tab="Recruiter"><RecruiterView sim={SIM} job={META.job} scroll={REC_SCROLL} scrollFrom={REC_SCROLL} live={live} /></ResumeTabs>;
}

const TL = { press: 2400, results: 3500, scroll: 60 };
function TailorScreen({ t, live }: ScreenProps) {
  const phase = !live || t >= TL.results ? "results" : t >= TL.press ? "loading" : "form";
  return <WriterTailor meta={META} r={TAILOR} phase={phase} card="closed" save="idle" scroll={phase === "results" ? TL.scroll : 0} scrollDelay={0.15} live={live} />;
}

const AP = { open: 1500, apply: 5000, saving: 6500, saved: 6900, scroll: 330, scrollOpen: 470 };
function ApplyScreen({ t, live }: ScreenProps) {
  // The camera measures the finished copy (live false): the card open, before Apply.
  const card = !live ? "open" : t >= AP.apply ? "applied" : t >= AP.open ? "open" : "closed";
  const save: SaveState = !live || t < AP.apply ? "idle" : t < AP.saving ? "changed" : t < AP.saved ? "saving" : "saved";
  return (
    <WriterTailor meta={META} r={TAILOR} phase="results" card={card} save={save} mark={card === "open" ? TAILOR.original : undefined}
      scroll={card === "closed" ? AP.scroll : AP.scrollOpen} scrollDelay={0.2} live={live} />
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "score", chapter: "The score", ms: 8200,
    captions: [
      { from: 300, to: 3800, text: "One resume sent to every job. It scores 58 of 100.", tone: "pain" },
      { from: 3900, to: 7500, text: "The analysis shows where it falls short, area by area.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "summary", fill: 0.92, max: 1.7 }, { at: 7300, dur: 800, target: null }],
    lifts: [{ id: "score", target: "ring", at: 2300, hold: 1600 }],
    points: [{ at: 2000, target: "ring", move: 1000 }, { at: 5900, target: "bar-skills", move: 900, ax: 0.3 }],
  },
  {
    id: "fix", chapter: "Fix these first", ms: 8000,
    captions: [
      { from: 300, to: 3500, text: "Vague bullets, and skills no bullet backs up.", tone: "pain" },
      { from: 3600, to: 7000, text: "Start with the three fixes that matter most.", tone: "fix" },
    ],
    shots: [{ at: 1500, dur: 1000, target: "fixfirst", fill: 0.9, max: 1.6 }, { at: 6800, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 2700, target: "fix1", move: 900, ax: 0.3 }, { at: 4500, target: "fix2", move: 700, ax: 0.3 }, { at: 7500, target: "tab-recruiter", move: 900, click: 7700 }],
    navAt: 7700,
  },
  {
    id: "recruiter", chapter: "A recruiter's first look", ms: 9400,
    captions: [
      { from: 300, to: 4300, text: "A simulated first look: it may not pass the screen.", tone: "pain" },
      { from: 4400, to: 8200, text: "See what stands out, and what raises concerns.", tone: "fix" },
    ],
    shots: [{ at: 800, dur: 1000, target: "first", fill: 0.85, max: 1.8 }, { at: 5000, dur: 1000, target: "concerns", fill: 0.85, max: 1.8 }, { at: 8100, dur: 800, target: null }],
    lifts: [{ id: "first", target: "first", at: 1900, hold: 1700 }],
    points: [{ at: 1600, target: "first", move: 900, ax: 0.85, ay: 0.25 }, { at: 5700, target: "concerns", move: 900, ax: 0.3 }, { at: 9000, target: "tab-writer", move: 900, click: 9200 }],
    navAt: 9200,
  },
  {
    id: "tailor", chapter: "Tailor it to the job", ms: 10400,
    captions: [
      { from: 300, to: 2700, text: "The job asks for REST APIs in Java. No bullet says so.", tone: "pain" },
      { from: 2800, to: 7000, text: "Tailor it to the job: keyword match from 41 to 74.", tone: "fix" },
      { from: 7100, to: 10000, text: "Skills you don't have are flagged, never added.", tone: "fix" },
    ],
    shots: [
      { at: 600, dur: 900, target: "panel", fill: 0.95, max: 1.35 },
      { at: 3800, dur: 1000, target: "match", fill: 0.85, max: 1.8 },
      { at: 7300, dur: 900, target: "coverage", fill: 0.85, max: 1.8 },
      { at: 9600, dur: 800, target: null },
    ],
    lifts: [{ id: "match", target: "match", at: 4500, hold: 1400 }],
    points: [{ at: 2100, target: "tailorhead", move: 1000, ay: 7.3, click: TL.press }, { at: 7900, target: "missing", move: 900, ax: 0.2, ay: 0.75 }],
  },
  {
    id: "apply", chapter: "Only what is true", ms: 9000,
    captions: [
      { from: 300, to: 3200, text: "\"Worked on the backend\" doesn't say what you built.", tone: "pain" },
      { from: 3300, to: 8200, text: "Apply the rewrite. It only uses what your resume already shows.", tone: "fix" },
    ],
    shots: [
      { at: 2000, dur: 900, target: "line", fill: 0.8, max: 1.9 },
      { at: 3900, dur: 800, target: null },
      { at: 5400, dur: 900, target: "line", fill: 0.8, max: 1.9 },
      { at: 7900, dur: 800, target: null },
    ],
    lifts: [],
    points: [{ at: 1300, target: "card1", move: 1000, ax: 0.6, ay: 2.76, click: AP.open }, { at: 4900, target: "applybtn", move: 900, ax: 0.4, click: AP.apply }],
    cursorOut: 8300,
  },
];

function Lift(id: string) {
  if (id === "score") {
    const low = [...AREAS].sort((a, b) => a.score - b.score)[0];
    return (
      <>
        <Eyebrow icon={ScanSearch} tone="bad">Resume analysis</Eyebrow>
        <Big className="mt-4 text-rose-300">{META.score}<Unit> / 100</Unit></Big>
        <Line>{scoreWord(META.score)}. Lowest: skills and keywords at {low.score}.</Line>
        <Facts items={[["To improve", "7"], ["Already working", "5"], ["Fix first", "3"]]} />
      </>
    );
  }
  if (id === "first") return (
    <>
      <Eyebrow icon={Eye} tone="bad">Simulated recruiter view</Eyebrow>
      <Big className="mt-4 text-red-400">{SIM.score}<Unit> / 100</Unit></Big>
      <Line>May not pass initial screening.</Line>
      <Facts items={[["First glance", `${SIM.glance}s`], ["Total review", `${SIM.review}s`], ["Concerns", String(SIM.concerns.length)]]} />
    </>
  );
  return (
    <>
      <Eyebrow icon={Target}>Job keyword match</Eyebrow>
      <Big className="mt-4"><span className="text-red-400">{TAILOR.before}</span> <span className="text-[#5c6068]">to</span> <span className="text-emerald-400">{TAILOR.after}</span></Big>
      <Line>Tailored to the {META.company} job description.</Line>
      <Facts items={[["Keywords matched", `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length}`], ["Flagged, not added", TAILOR.missing.join(", ")], ["Changes to review", String(1 + TAILOR.others.length)]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "resume-tailoring",
  label: "A short film of the Preciprocal resume tools with example data: a new grad's resume scores 58 of 100, the analysis lists what to fix first, a simulated recruiter view says it may not pass the screen, and tailoring it to one job description raises the job keyword match from 41 to 74 while skills the resume does not show stay flagged.",
  scenes: SCENES,
  screens: [
    { Screen: ScoreScreen, nav: "resume", frame: "flush" },
    { Screen: FixScreen, nav: "resume", frame: "flush" },
    { Screen: RecruiterScreen, nav: "resume", frame: "flush" },
    { Screen: TailorScreen, nav: "resume", frame: "flush" },
    { Screen: ApplyScreen, nav: "resume", frame: "flush" },
  ],
  still: 3,
  lift: Lift,
  end: {
    headline: <>One resume, <Accent>tailored to every job.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
