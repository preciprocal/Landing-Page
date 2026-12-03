"use client";
// The film for /for/new-grads. Jordan Reyes (fictional: a business analytics
// graduate with a campus job, a cafe job and class projects, no full-time
// experience) and the first job search, problem first, then what the app does:
//   1 a thin resume: the Analysis tab scores it and lists what to fix first
//   2 an "entry level" posting that asks for experience: the Writer's Tailor
//     tab matches the resume to it, listing the keywords it does not show
//     instead of adding them (app/api/resume/tailor)
//   3 no network: Career Tools rewrites a LinkedIn headline that names no skills
//   4 the tracker: every application, then a reply and a technical round
//   5 a first real interview: practise it out loud with the AI panel
//   6 the feedback: the weakest area, and a retake
// Screens copy the Dashboard (see screens/*). The app window is
// screens/grad-shell.tsx, the same sidebar and top bar signed in as Jordan.
// Every person, school, employer, posting and score is example data.
import type { ReactNode } from "react";
import { Mic, ScanSearch, Target } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import type { NavKey } from "../app-ui";
import { UserShell, type ShellUser } from "../screens/grad-shell";
import { AnalysisView, ResumeTabs, WriterTailor, scoreWord, type Area, type ResumeMeta, type Tailored } from "../screens/resume-tabs";
import type { ResumeDoc } from "../screens/resume-paper";
import { CareerToolsPage, LinkedInFormView, LinkedInResultsView, STICK, type LinkedInResult, type LinkedInValues } from "../screens/career-tools";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { InterviewConference, type Line as TLine, type Panelist } from "../screens/interview";
import { FeedbackPage, feedbackLabel, type Feedback } from "../screens/feedback";
import { Scroll } from "../screens/mock-kit";

// ── Data ───────────────────────────────────────────────────────────────────
const USER: ShellUser = { name: "Jordan Reyes", initials: "JR", email: "jordan@example.edu" };

// A full one-page resume, laid out like films/aisha-resume.ts. Its bullets
// describe duties, not results, and its projects are a line or two each: the
// gaps the Analysis and Tailor scenes point at.
const RESUME: ResumeDoc = {
  name: "Jordan Reyes",
  contact: [{ t: "jordan@example.edu", link: true }, { t: "+1 (555) 017-4831" }, { t: "Chicago, IL" }, { t: "GitHub", link: true }],
  sections: [
    { title: "Education", lines: [
      { head: "Lakeshore State University, Chicago, IL", meta: "Aug 2022 - May 2026", role: "Bachelor of Science in Business Analytics",
        label: "Relevant Courses:", text: "Statistics, Database Systems, Data Visualization, Python for Data Analysis, Regression Analysis, Business Intelligence" },
      { label: "Honors:", text: "Dean's List, four semesters" },
    ] },
    { title: "Experience", lines: [
      { head: "Lakeshore State University Library, Chicago, IL", meta: "Sept 2023 - May 2026", role: "Student Assistant (part-time)",
        bullets: ["Helped students find books and use the printers.", "Kept a spreadsheet of study room bookings for the front desk.", "Answered questions at the service desk."] },
      { head: "Harbor Street Cafe, Chicago, IL", meta: "Jun 2022 - Aug 2023", role: "Barista",
        bullets: ["Served customers and handled the register.", "Trained two new staff members."] },
    ] },
    { title: "Projects", lines: [
      { head: "Course Enrollment Dashboard", meta: "2025", bullets: ["Made a dashboard for a class project.", "Used SQL to get data."] },
      { head: "Bike Share Analysis", meta: "2025", bullets: ["Looked at bike share trip data in Python with a team of three.", "Presented the findings to the class."] },
      { head: "Campus Food Survey", meta: "2024", bullets: ["Made charts in Excel from a class survey of students."] },
    ] },
    { title: "Leadership & Activities", lines: [
      { head: "Data Analytics Club, Lakeshore State University", meta: "2024 - 2026", role: "Treasurer", bullets: ["Managed the club budget.", "Helped plan two workshops for new members."] },
      { head: "Northside Community Center, Chicago, IL", meta: "2023 - 2024", role: "Volunteer Tutor", bullets: ["Tutored high school students in math once a week."] },
    ] },
    { title: "Technical Skills", lines: [
      { label: "Languages:", text: "SQL, Python (pandas), R" },
      { label: "Tools:", text: "Excel (pivot tables, VLOOKUP), Power BI, Google Sheets, Git" },
      { label: "Methods:", text: "Regression, hypothesis testing, data cleaning" },
    ] },
  ],
};

const ROLE = "Junior Data Analyst";
const COMPANY = "Fernway Retail";
const META: ResumeMeta = { doc: RESUME, file: "Jordan_Reyes_Resume.pdf", job: ROLE, company: COMPANY, score: 52 };

const AREAS: Area[] = [
  { key: "ATS", score: 70, tips: [
    { tip: "The contact line has no LinkedIn address.", solution: "Add your LinkedIn address, written out, to the contact line." },
    { tip: "Standard section headings a system can find.", good: true },
  ] },
  { key: "content", score: 41, tips: [
    { tip: "Most bullets describe duties at part-time jobs, not work with data.", solution: "Lead with your projects: what you analysed, with which tool, and what you found." },
    { tip: "No bullet says what changed because of your work.", solution: "Add the result, in words if you have no number." },
  ] },
  { key: "structure", score: 63, tips: [
    { tip: "Projects sit below two jobs unrelated to the role." },
    { tip: "One page, with Education first for a new grad.", good: true },
  ] },
  { key: "skills", score: 46, tips: [
    { tip: "SQL, Python and Power BI are listed, but almost no bullet shows you using them.", solution: "Name the tool in the bullet where you used it, such as SQL in your dashboard project." },
    { tip: "SQL, Python and Excel are listed.", good: true },
  ] },
  { key: "toneAndStyle", score: 58, tips: [
    { tip: "\"Helped\", \"Made\" and \"Looked at\" make your own work sound small.", solution: "Start with what you did: built, analysed, wrote." },
    { tip: "Short, plain sentences.", good: true },
  ] },
];

// Tailoring to the posting: rewrites use only what the resume already says;
// the job's keywords it does not show are listed, not added.
const TAILOR: Tailored = {
  jd: "Junior Data Analyst (entry level). 1 to 2 years of experience with SQL and Tableau. You will clean data in Python, build dashboards and present findings to the merchandising team. A/B testing experience is a plus.",
  before: 38, after: 69, matched: ["SQL", "Python", "Dashboards", "Data cleaning"], missing: ["Tableau", "A/B testing"],
  section: "Projects", keywords: ["SQL", "Dashboards"],
  original: "Used SQL to get data.",
  rewrite: "Wrote SQL queries to pull the course enrollment data for the dashboard.",
  others: [
    "Made a dashboard for a class project. → Built a course enrollment dashboard for a class project.",
    "Looked at bike share trip data in Python with a team of three. → Analysed bike share trip data in Python with a team of three.",
  ],
};

const PROFILE: LinkedInValues = {
  headline: "Business Analytics Student | Open to work",
  about: "Recent business analytics graduate who loves working with data and is always eager to learn. Looking for my first full-time role.",
  experience: "",
  targetRole: "Data Analyst",
  industry: "Retail",
};
const LINKEDIN: LinkedInResult = {
  overallScore: 34,
  overallVerdict: "The headline says you are a student looking for work, not what you can do, and the About section names no tools.",
  seoScore: {
    current: 19, potential: 78,
    missingKeywords: ["SQL", "Python", "Power BI", "Data analysis", "Dashboards", "Excel", "Reporting"],
    explanation: "Your headline and About use none of the terms in Data Analyst job posts, so they match few searches.",
  },
  headline: {
    currentScore: 22,
    problem: "\"Student\" and \"Open to work\" say where you are, not what you can do. It names no role keywords or skills.",
    rewritten: "Data Analyst | SQL, Python, Power BI | B.S. Business Analytics",
    alternatives: ["Junior Data Analyst | SQL and Python | Dashboards and reporting", "Entry Level Data Analyst | SQL, Excel and Power BI | Retail"],
    whyItWorks: "Leads with the role you want, then the skills in the jobs you are aiming for.",
  },
  about: {
    currentScore: 28,
    problems: ["A generic opening that could belong to anyone.", "No projects, tools or results."],
    rewritten: "I am a business analytics graduate who works in SQL, Python and Power BI. In class projects I built a course enrollment dashboard and analysed bike share trip data with a team of three.\n\nI am looking for a Data Analyst role on a retail team.",
    keywordsAdded: ["Data Analyst", "SQL", "Python", "Power BI", "Dashboards"],
    whyItWorks: "",
  },
  quickWins: [
    { action: "Replace your headline with the rewrite", impact: "high", timeRequired: "2 min", reason: "It is the first line people see next to your name in search." },
    { action: "Add SQL, Python and Power BI to Skills", impact: "high", timeRequired: "5 min", reason: "They are in the jobs you are aiming for and missing from your profile." },
    { action: "Add your dashboard project to Featured", impact: "medium", timeRequired: "10 min", reason: "It shows the work your About section describes." },
  ],
  sectionRecommendations: { skills: ["SQL", "Python", "Power BI", "Excel", "Data analysis"] },
};
/** How far the Career Tools page scrolls to bring the Headline card up. Checked against the rendered page. */
const AT_HEADLINE = 552;
const USAGE = { linkedin: "2 of 3 left this month", outreach: "10 of 10 left this month" };

const FERNWAY: Job = {
  company: COMPANY, role: ROLE, location: "Chicago, IL", type: "Hybrid", when: "6 days ago", status: "Applied", source: "Company site",
  interview: "Thu, Dec 10, 2:00 PM",
};
const OTHERS: Job[] = [
  { company: "Lakeview Health", role: "Data Analyst I", location: "Chicago, IL", type: "Onsite", when: "9 days ago", status: "Applied", source: "Handshake", notes: "No reply yet." },
  { company: "Brightline Labs", role: "Business Analyst", location: "Remote", type: "Remote", when: "8 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Cobalt Systems", role: "Reporting Analyst", location: "Chicago, IL", type: "Hybrid", when: "5 days ago", status: "Applied", source: "Company site" },
  { company: "Harbor Analytics", role: ROLE, location: "Remote", type: "Remote", when: "3 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Atlas Finance", role: "Operations Analyst", location: "New York, NY", type: "Hybrid", when: "2 days ago", status: "Wishlist", source: "Referral" },
];

const PANEL: Panelist[] = [
  { name: "Neha Kapoor", role: "HR Manager", kind: "hr", years: "8+ years" },
  { name: "Daniel Ortiz", role: "Data Analyst Lead", kind: "lead", years: "10+ years" },
  { name: "Sam Whitfield", role: "Junior Data Analyst", kind: "junior", years: "2 years" },
  { name: USER.name, role: "Interviewee", kind: "you", years: "Applying for: Data Analyst" },
];
const LINES: TLine[] = [
  { who: "Daniel Ortiz", text: "Sales fell last month. How would you find out which products caused it?", at: 400 },
  { who: "You", text: "I'd write a SQL query that groups sales by product and week, then compare last month with the month before…", at: 2300 },
  { who: "Daniel Ortiz", text: "Good. Before you trust those numbers, what would you check in the data?", at: 4400 },
];

const FEEDBACK: Feedback = {
  role: "Data Analyst", company: COMPANY, date: "Dec 4, 2026", type: "Technical", questions: 5,
  areas: [
    { name: "Communication Skills", score: 76, comment: "Explained the query step by step." },
    { name: "Technical Knowledge", score: 70, comment: "Right grouping and joins; unsure when to use a window function." },
    { name: "Problem Solving", score: 72, comment: "Broke the drop in sales down by product and week." },
    { name: "Cultural Fit", score: 79, comment: "Good examples from group projects." },
    { name: "Confidence and Clarity", score: 54, comment: "Long pauses before each answer; give the answer first, then explain it." },
  ],
  strengths: 2, toWork: 3,
  summary: "A sound approach to the sales question, explained clearly. Answers started slowly and hedged; say what you would do first, then walk through it.",
  well: ["Grouped the data before comparing months.", "Asked what the team meant by a drop."],
  work: ["Lead with the answer, then the detail.", "Practise checking data quality out loud.", "Review when to use window functions."],
};

// ── Screens ────────────────────────────────────────────────────────────────
// The first screen fades in with its window; the rest are marked `continues`,
// so only the page under the top bar changes (screens/grad-shell.tsx).
const shell = (nav: NavKey, o: { next?: NavKey; navAt?: number; flush?: boolean } = {}) =>
  function Shelled({ t, live, children }: ScreenProps & { children: ReactNode }) {
    return <UserShell user={USER} nav={nav} next={o.next} navAt={o.navAt} flush={o.flush} t={t} live={live}>{children}</UserShell>;
  };

const AN = { scroll: 262, scrollAt: 3.6 };
const ResumeShell = shell("resume", { flush: true });
function AnalysisScreen({ t, live }: ScreenProps) {
  return (
    <ResumeShell t={t} live={live}>
      <ResumeTabs meta={META} tab="Analysis"><AnalysisView overall={META.score} areas={AREAS} scroll={AN.scroll} scrollDelay={AN.scrollAt} live={live} /></ResumeTabs>
    </ResumeShell>
  );
}

const TL = { press: 2200, results: 3300, scroll: 60, nav: 9300 };
const TailorShell = shell("resume", { flush: true, next: "career-tools", navAt: TL.nav });
function TailorScreen({ t, live }: ScreenProps) {
  const phase = !live || t >= TL.results ? "results" : t >= TL.press ? "loading" : "form";
  return (
    <TailorShell t={t} live={live}>
      <WriterTailor meta={META} r={TAILOR} phase={phase} card="closed" save="idle" scroll={phase === "results" ? TL.scroll : 0} scrollDelay={0.15} live={live} />
    </TailorShell>
  );
}

const LI = { scroll: 2600, copy: 5500, nav: 7700 };
const CareerShell = shell("career-tools", { next: "tracker", navAt: LI.nav });
function LinkedInScreen({ t, live }: ScreenProps) {
  const copied = live && t >= LI.copy + 100 && t < LI.copy + 2100;
  return (
    <CareerShell t={t} live={live}>
      <CareerToolsPage tool="linkedin" usage={USAGE} live={live} scroll={!live || t >= LI.scroll ? AT_HEADLINE : STICK}
        form={<LinkedInFormView v={PROFILE} />} results={<LinkedInResultsView data={LINKEDIN} live={live} copied={copied} />} />
    </CareerShell>
  );
}

// The page scrolls down once to bring the cards up (the finished copy sits there).
const TRK = { scroll: 1500, by: 230, open: 3400, pick: 4200, practise: 8000 };
const TrackerShell = shell("tracker", { next: "interviews", navAt: TRK.practise });
function TrackerScreen({ t, live }: ScreenProps) {
  const picked = !live || t >= TRK.pick + 120;
  const open = live && t >= TRK.open + 80 && !picked;
  const f: Job = { ...FERNWAY, status: picked ? "Technical" : "Applied", notes: picked ? "Recruiter replied: a technical round with the analytics team." : undefined };
  return (
    <TrackerShell t={t} live={live}>
      <Scroll t={t} live={live} to={TRK.by} at={TRK.scroll}><TrackerPage kpis={trackerKpis({ applied: 7, prev: 5, replied: picked ? 2 : 1, sent: 18, interviews: picked ? 1 : 0, next: "Thu, Dec 10", waiting: 6 })}
        jobs={[f, ...OTHERS].map(j => (
          <AppCard key={j.company} job={j} cam={j === f ? "f" : undefined} highlight={j === f} menu={j === f && open} hoverStatus={j === f && t >= TRK.pick - 350 ? "Technical" : undefined} />
        ))}>
        <Pipeline counts={{ Wishlist: 3, Applied: picked ? 17 : 18, Technical: picked ? 1 : 0 }} />
      </TrackerPage></Scroll>
    </TrackerShell>
  );
}

const IV = { end: 6800 };
function InterviewScreen({ t, live }: ScreenProps) {
  return <InterviewConference role="Data Analyst" round="Technical (Technical Round)" panel={PANEL} lines={LINES} question="Q 2/5" t={t} live={live} pressEnd={IV.end} />;
}

const FeedbackShell = shell("interviews");
function FeedbackScreen({ t, live }: ScreenProps) {
  return <FeedbackShell t={t} live={live}><FeedbackPage f={FEEDBACK} live={live} /></FeedbackShell>;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "resume", chapter: "A thin resume", ms: 8400,
    captions: [
      { from: 300, to: 3700, text: "No full-time experience yet, and the resume reads thin.", tone: "pain" },
      { from: 3800, to: 8100, text: "The analysis says what to fix first, and how.", tone: "fix" },
    ],
    shots: [{ at: 4500, dur: 1000, target: "fixfirst", fill: 0.9, max: 1.6 }, { at: 7300, dur: 800, target: null }],
    lifts: [{ id: "score", target: "scorechip", at: 1500, hold: 1700 }],
    points: [
      { at: 1200, target: "scorechip", move: 900 },
      { at: 5600, target: "fix1", move: 900, ax: 0.3 },
      { at: 6600, target: "fix2", move: 700, ax: 0.3 },
      { at: 8200, target: "tab-writer", move: 900, click: 8300 },
    ],
  },
  {
    id: "tailor", chapter: "Entry level?", ms: 9400,
    captions: [
      { from: 300, to: 2600, text: "\"Entry level\", and it still asks for 1 to 2 years.", tone: "pain" },
      { from: 2700, to: 6200, text: "Tailor your resume to the posting: keyword match 38 to 69.", tone: "fix" },
      { from: 6300, to: 9200, text: "Keywords you can't show are listed, never added.", tone: "fix" },
    ],
    shots: [
      { at: 500, dur: 900, target: "panel", fill: 0.95, max: 1.35 },
      { at: 3700, dur: 1000, target: "match", fill: 0.85, max: 1.8 },
      { at: 6700, dur: 900, target: "coverage", fill: 0.85, max: 1.8 },
      { at: 8300, dur: 800, target: null },
    ],
    lifts: [{ id: "match", target: "match", at: 4300, hold: 1300 }],
    points: [
      { at: 1900, target: "tailorhead", move: 1000, ay: 7.3, click: TL.press },
      { at: 7400, target: "missing", move: 900, ax: 0.2, ay: 0.75 },
      { at: 9200, target: "nav-career-tools", move: 900, ax: 0.4, click: TL.nav },
    ],
  },
  {
    id: "linkedin", chapter: "No network yet", ms: 7800,
    captions: [
      { from: 300, to: 3200, text: "No network yet, and a headline that names no skills.", tone: "pain" },
      { from: 3300, to: 7500, text: "A rewritten headline that leads with the role and your skills.", tone: "fix" },
    ],
    shots: [{ at: 3000, dur: 900, target: "hl-problem", fill: 0.85, max: 1.9 }, { at: 4600, dur: 900, target: "hl-rewritten", fill: 0.85, max: 1.9 }, { at: 6800, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 3600, target: "hl-problem", move: 900, ax: 0.3 }, { at: 5200, target: "hl-rewritten-copy", move: 900, click: LI.copy }, { at: 7600, target: "nav-tracker", move: 900, ax: 0.4, click: LI.nav }],
  },
  {
    id: "tracker", chapter: "Every application", ms: 8400,
    captions: [
      { from: 300, to: 3100, text: "Every application in one place, and where each one stands.", tone: "fix" },
      { from: 3200, to: 5600, text: "A reply: a technical round at Fernway on Thursday.", tone: "fix" },
      { from: 5700, to: 8100, text: "Your first real interview, and no practice yet.", tone: "pain" },
    ],
    shots: [{ at: 2500, dur: 900, target: "fcard", fill: 0.8, max: 1.9 }],
    lifts: [],
    points: [
      { at: 3200, target: "fstatus", move: 900, ax: 0.35, click: TRK.open },
      { at: 4050, target: "fstatus", move: 500, ax: 0.4, ay: 5.8, click: TRK.pick },
      { at: 7900, target: "fpractise", move: 900, click: TRK.practise },
    ],
  },
  {
    id: "interview", chapter: "Practise it", ms: 7000,
    captions: [
      { from: 500, to: 3600, text: "Practise it out loud with an AI interview panel.", tone: "fix" },
      { from: 3700, to: 6700, text: "It follows up on your answers, like a real panel.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "panel", fill: 0.94, max: 1.3 }, { at: 4000, dur: 900, target: null }],
    lifts: [{ id: "follow", target: "transcript", at: 4600, hold: 1050 }],
    points: [{ at: 6600, target: "end", move: 700, click: IV.end }],
  },
  {
    id: "feedback", chapter: "What to work on", ms: 7600,
    captions: [
      { from: 300, to: 2700, text: "Which answer let you down? A real interview won't say.", tone: "pain" },
      { from: 2800, to: 5600, text: "Feedback names your weakest area and what to work on.", tone: "fix" },
      { from: 5700, to: 7400, text: "Retake it until you're ready for the real one.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "areas", fill: 0.92, max: 1.6 }, { at: 3000, dur: 900, target: "lowest", fill: 0.8, max: 1.9 }, { at: 5600, dur: 800, target: null }],
    lifts: [{ id: "low", target: "lowest", at: 3500, hold: 1300 }],
    points: [{ at: 3200, target: "lowest", move: 900, ax: 0.3 }, { at: 6800, target: "retake", move: 1000, click: 6900 }],
    cursorOut: 7300,
  },
];

function Lift(id: string) {
  if (id === "score") {
    const low = [...AREAS].sort((a, b) => a.score - b.score)[0];
    const bad = AREAS.reduce((n, a) => n + a.tips.filter(x => !x.good).length, 0);
    const good = AREAS.reduce((n, a) => n + a.tips.filter(x => x.good).length, 0);
    return (
      <>
        <Eyebrow icon={ScanSearch} tone="bad">Resume analysis · {META.job}</Eyebrow>
        <Big className="mt-4 text-rose-300">{META.score}<Unit> / 100</Unit></Big>
        <Line>{scoreWord(META.score)}. Lowest: content at {low.score}.</Line>
        <Facts items={[["To improve", String(bad)], ["Already working", String(good)], ["Fix first", "3"]]} />
      </>
    );
  }
  if (id === "follow") return (
    <>
      <Eyebrow icon={Mic} tone="warn">The follow-up · {PANEL[1].name}, {PANEL[1].role}</Eyebrow>
      <Line>&ldquo;{LINES[2].text}&rdquo;</Line>
      <p className="mt-3 text-[12px] text-[#8a8f98] sm:text-[13px]">Asked about the answer you just gave, out loud.</p>
    </>
  );
  if (id === "match") return (
    <>
      <Eyebrow icon={Target}>Job keyword match</Eyebrow>
      <Big className="mt-4"><span className="text-red-400">{TAILOR.before}</span> <span className="text-[#5c6068]">to</span> <span className="text-emerald-400">{TAILOR.after}</span></Big>
      <Line>Tailored to the {COMPANY} posting, from what your resume already says.</Line>
      <Facts items={[["Keywords matched", `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length}`], ["Listed, not added", TAILOR.missing.join(", ")], ["Changes to review", String(1 + TAILOR.others.length)]]} />
    </>
  );
  const score = Math.round(FEEDBACK.areas.reduce((n, a) => n + a.score, 0) / FEEDBACK.areas.length);
  const low = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <>
      <Eyebrow icon={Target} tone="warn">Weakest area · {low.name}</Eyebrow>
      <Big className="mt-4 text-amber-300">{low.score}<Unit> / 100</Unit></Big>
      <Line>Long pauses before each answer. Give the answer first.</Line>
      <Facts items={[["Overall", `${score}, ${feedbackLabel(score)}`], ["To work on", String(FEEDBACK.toWork)], ["Next step", "Retake"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "for-new-grads",
  label: "A short film of the Preciprocal app with example data: a new grad's resume scores 52 of 100 and the analysis lists what to fix first, tailoring it to an entry-level posting raises the keyword match from 38 to 69 while the skills it does not show stay listed, not added, the LinkedIn tool rewrites a headline that names no skills, the job tracker shows a reply with a technical round, and the student practises it with an AI interview panel and reads which area to work on.",
  scenes: SCENES,
  screens: [
    { Screen: AnalysisScreen, nav: "resume", frame: "bare" },
    { Screen: TailorScreen, nav: "resume", frame: "bare", continues: true },
    { Screen: LinkedInScreen, nav: "career-tools", frame: "bare", continues: true },
    { Screen: TrackerScreen, nav: "tracker", frame: "bare", continues: true },
    { Screen: InterviewScreen, nav: "interviews", frame: "bare" },
    { Screen: FeedbackScreen, nav: "interviews", frame: "bare" },
  ],
  still: 1,
  lift: Lift,
  end: {
    headline: <>Walk into your first interview <Accent>ready.</Accent></>,
    note: "Built for students and new grads.",
  },
};
export default FILM;
