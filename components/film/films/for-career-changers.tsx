"use client";
// The film for /for/career-changers. One fictional teacher (Marcus Bell, nine
// years teaching math, moving into data analytics) and the two places a
// career change fails: the screen, where job titles from another field hide
// skills that transfer, and the interview, where "why the switch?" has to
// land. The Recruiter tab simulates a first look, the Writer's Tailor tab
// rewrites his bullets in the new field's words using only what his resume
// already says (missing keywords are listed, never added), Career Tools
// rewrites his LinkedIn headline for the target role, and the interview panel
// and its feedback rehearse the switch story. Screens copy the Dashboard
// (screens/resume-tabs, screens/career-tools, screens/interview,
// screens/feedback; origin/main). Every person, school, company, address and
// score is example data.
import { Eye, Gauge, MessageSquareQuote, Target } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { RecruiterView, ResumeTabs, WriterTailor, type RecruiterSim, type ResumeMeta, type SaveState, type Tailored } from "../screens/resume-tabs";
import type { ResumeDoc } from "../screens/resume-paper";
import { CareerToolsPage, LinkedInFormView, LinkedInResultsView, STICK, scoreTone, type LinkedInResult, type LinkedInValues } from "../screens/career-tools";
import { InterviewConference, type Line as TLine, type Panelist } from "../screens/interview";
import { FeedbackPage, feedbackLabel, type Feedback } from "../screens/feedback";

// ── Data ───────────────────────────────────────────────────────────────────
// Marcus's resume: the work is analysis, but every line says teaching.
const SCORES = "Tracked test scores for every class in Excel and used them to plan review lessons.";
const RESUME: ResumeDoc = {
  name: "Marcus Bell",
  contact: [
    { t: "marcus.bell@example.com", link: true }, { t: "+1 (555) 017-3308" }, { t: "Columbus, OH" },
    { t: "LinkedIn", link: true }, { t: "Portfolio", link: true },
  ],
  sections: [
    { title: "Professional Experience", lines: [
      { head: "Westfield High School, Columbus, OH", meta: "Aug 2017 - Present", role: "Mathematics Teacher",
        bullets: [
          "Taught algebra and statistics to five classes, about 150 students a year.",
          SCORES,
          "Built a shared gradebook template in Google Sheets used by the math department.",
          "Presented results to parents and the school leadership team each term.",
          "Coached the math team to the regional finals twice.",
        ] },
      { head: "Summit Learning Center, Columbus, OH", meta: "Jun 2015 - Jul 2017", role: "Math Tutor",
        bullets: [
          "Tutored students one to one in algebra and SAT math.",
          "Kept progress notes for each student and shared them with parents.",
        ] },
    ] },
    { title: "Projects", lines: [
      { head: "School Attendance Analysis", meta: "2026", bullets: [
        "Cleaned two years of attendance records with SQL and Python (pandas).",
        "Charted attendance by grade and month in Excel for a class presentation.",
      ] },
    ] },
    { title: "Education", lines: [
      { head: "Lakeview Community College, Columbus, OH", meta: "Jan 2026 - Jun 2026", role: "Certificate in Data Analytics",
        label: "Courses:", text: "SQL for Analysis, Python for Data, Statistics, Data Visualization" },
      { head: "Riverbend University, Columbus, OH", meta: "Aug 2011 - May 2015", role: "Bachelor of Science in Mathematics" },
    ] },
    { title: "Skills", lines: [
      { label: "Data:", text: "SQL, Python (pandas), Excel (pivot tables, VLOOKUP), Google Sheets" },
      { label: "Statistics:", text: "Descriptive statistics, linear regression" },
      { label: "Communication:", text: "Presenting results to parents, staff and school leadership" },
    ] },
  ],
};

const ROLE = "Data Analyst";
const COMPANY = "Lakeshore Health";
const META: ResumeMeta = { doc: RESUME, file: "Marcus_Bell_Resume.pdf", job: ROLE, company: COMPANY, score: 52 };

const SIM: RecruiterSim = {
  score: 41, pass: false, review: 7, glance: 5,
  standout: ["B.S. in Mathematics and a 2026 certificate in data analytics."],
  concerns: [
    "Every job title is from teaching. None says analyst or data.",
    "SQL and Python appear only in a class project, not in any role.",
  ],
  heatmap: [
    { section: "Work Experience", attention: 48, time: 3, notes: "Mathematics Teacher, Westfield High School: the bullets read as teaching duties." },
    { section: "Skills", attention: 74, time: 2, notes: "SQL, Python and Excel stand out." },
  ],
};

const TAILOR: Tailored = {
  jd: "Turn clinic data into reports for operations leaders. Write SQL, clean data in Python or Excel, build dashboards in Tableau and present findings to non-technical teams. A/B testing is a plus.",
  before: 32, after: 67, matched: ["SQL", "Python", "Excel", "Data cleaning", "Reporting", "Presenting findings"], missing: ["Tableau", "A/B testing"],
  section: "Professional Experience", keywords: ["Data analysis", "Excel", "Reporting"],
  original: SCORES,
  rewrite: "Analyzed test score data in Excel for about 150 students a year and used it to plan review lessons.",
  others: [
    "Built a shared gradebook template in Google Sheets used by the math department. → Built a Google Sheets reporting template used across the math department.",
    "Presented results to parents and the school leadership team each term. → Presented results each term to school leadership and parents.",
  ],
};

const PROFILE: LinkedInValues = {
  headline: "Math Teacher at Westfield High School",
  about: "Passionate educator with nine years in the classroom. I love helping students grow and I am always learning.",
  experience: "",
  targetRole: ROLE,
  industry: "Healthcare",
};
const LINKEDIN: LinkedInResult = {
  overallScore: 34,
  overallVerdict: "The headline and About describe a teacher and name no data tools, so few Data Analyst searches find you.",
  seoScore: {
    current: 18, potential: 76,
    missingKeywords: ["Data Analyst", "SQL", "Python", "Excel", "Data cleaning", "Reporting", "Statistics"],
    explanation: "Your headline and About use none of the terms in Data Analyst job posts.",
  },
  headline: {
    currentScore: 20,
    problem: "It names the job you are leaving, not the one you want, and no skills a Data Analyst recruiter searches for.",
    rewritten: "Data Analyst | SQL, Python and Excel | 9 years teaching statistics and presenting results",
    alternatives: ["Data Analyst | SQL, Python, Excel | B.S. Mathematics, Data Analytics certificate", "Math teacher moving into data analysis | SQL and Python"],
    whyItWorks: "Leads with the role you want, then the skills you already use, then the experience that transfers.",
  },
  about: {
    currentScore: 26,
    problems: ["Says you are passionate, not what you can do.", "No tools, projects or data work."],
    rewritten: "I am moving into data analysis after nine years teaching math. I tracked test scores for 150 students a year in Excel, built the department's Google Sheets template and presented results to school leadership each term.",
    keywordsAdded: ["Data analysis", "Excel", "SQL", "Python", "Reporting"],
    whyItWorks: "",
  },
  quickWins: [
    { action: "Replace your headline with the rewrite", impact: "high", timeRequired: "2 min", reason: "It is the first line people see next to your name in search." },
    { action: "Add SQL, Python and Excel to Skills", impact: "high", timeRequired: "5 min", reason: "They are in the jobs you are aiming for and missing from your profile." },
  ],
  sectionRecommendations: { skills: ["SQL", "Python", "Excel", "Statistics", "Data cleaning"] },
};
const USAGE = { linkedin: "2 of 3 left this month", outreach: "10 of 10 left this month" };

// The behavioural round: the HR interviewer speaks (FullScreenInterviewpanel),
// with one of the app's panels (lib/config/interview-personas.ts).
const PANEL: Panelist[] = [
  { name: "Neha Kulkarni", role: "HR Manager", kind: "hr", years: "8+ years" },
  { name: "Sanjay Pillai", role: `${ROLE} Lead`, kind: "lead", years: "12+ years" },
  { name: "Divya Krishnan", role: `Junior ${ROLE}`, kind: "junior", years: "2 years" },
  { name: "Marcus Bell", role: "Interviewee", kind: "you", years: `Applying for: ${ROLE}` },
];
const ASK = "You've taught for nine years. Why the switch to data now?";
const FOLLOW = "Why hire you over someone who has been an analyst for years?";
const LINES: TLine[] = [
  { who: "Neha Kulkarni", text: ASK, at: 500 },
  { who: "You", text: "The part of teaching I liked most was the data: finding which topics a class missed. So I took a data analytics certificate…", at: 3200 },
  { who: "Neha Kulkarni", text: FOLLOW, at: 6100 },
];

const FEEDBACK: Feedback = {
  role: ROLE, company: COMPANY, date: "Dec 9, 2026", type: "Behavioral", questions: 5,
  areas: [
    { name: "Communication Skills", score: 81, comment: "The switch story was short and looked forward, not back." },
    { name: "Technical Knowledge", score: 63, comment: "Named SQL and Python, but gave no example of an analysis you ran." },
    { name: "Problem Solving", score: 72, comment: "Good example of using test scores to plan review lessons." },
    { name: "Cultural Fit", score: 78, comment: "Clear about why healthcare operations interests you." },
    { name: "Confidence and Clarity", score: 55, comment: "Hesitated on why you over a career analyst. Lead with the strength you bring from teaching." },
  ],
  strengths: 2, toWork: 3,
  summary: "A clear reason for the move. The follow-up is where it wobbled: answer it with one strength from teaching and one piece of data work you have already done.",
  well: ["A forward-looking reason for the switch.", "A concrete example from the classroom."],
  work: ["A ready answer to why you over a career analyst.", "One project example with the SQL you wrote.", "Say the result first, then the detail."],
};

// ── Screens ────────────────────────────────────────────────────────────────
const REC_SCROLL = 96;
function RecruiterScreen({ live }: ScreenProps) {
  return <ResumeTabs meta={META} tab="Recruiter"><RecruiterView sim={SIM} job={ROLE} scroll={REC_SCROLL} scrollFrom={REC_SCROLL} live={live} /></ResumeTabs>;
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

const COPY = 5900;
function LinkedInScreen({ t, live }: ScreenProps) {
  const copied = live && t >= COPY + 100 && t < COPY + 2100;
  return (
    <CareerToolsPage tool="linkedin" usage={USAGE} live={live} scroll={STICK}
      form={<LinkedInFormView v={PROFILE} />}
      results={<LinkedInResultsView data={LINKEDIN} live={live} copied={copied} />} />
  );
}

function InterviewScreen({ t, live }: ScreenProps) {
  return <InterviewConference role={ROLE} round="Behavioral (Behavioral Round)" panel={PANEL} lines={LINES} question="Q 2/5" t={t} live={live} pressEnd={8300} />;
}

function FeedbackScreen({ live }: ScreenProps) {
  return <FeedbackPage f={FEEDBACK} live={live} />;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "recruiter", chapter: "Titles that don't translate", ms: 9000,
    captions: [
      { from: 300, to: 4200, text: "Nine years of teaching. No job title says data.", tone: "pain" },
      { from: 4300, to: 8300, text: "A simulated recruiter look shows what stands out, and what doesn't.", tone: "fix" },
    ],
    shots: [{ at: 800, dur: 1000, target: "first", fill: 0.85, max: 1.8 }, { at: 4900, dur: 1000, target: "concerns", fill: 0.85, max: 1.8 }, { at: 7900, dur: 800, target: null }],
    lifts: [{ id: "first", target: "first", at: 1900, hold: 1600 }],
    points: [{ at: 1600, target: "first", move: 900, ax: 0.85, ay: 0.25 }, { at: 5600, target: "concerns", move: 900, ax: 0.3 }, { at: 8700, target: "tab-writer", move: 900, click: 8800 }],
    navAt: 8800,
  },
  {
    id: "tailor", chapter: "The new field's keywords", ms: 10200,
    captions: [
      { from: 300, to: 2700, text: "The ATS screens on the new field's keywords.", tone: "pain" },
      { from: 2800, to: 6900, text: "Tailor it to a Data Analyst posting: match from 32 to 67.", tone: "fix" },
      { from: 7000, to: 9800, text: "Skills you don't have yet are listed, never added.", tone: "fix" },
    ],
    shots: [
      { at: 600, dur: 900, target: "panel", fill: 0.95, max: 1.35 },
      { at: 3800, dur: 1000, target: "match", fill: 0.85, max: 1.8 },
      { at: 7100, dur: 900, target: "coverage", fill: 0.85, max: 1.8 },
      { at: 9300, dur: 800, target: null },
    ],
    lifts: [{ id: "match", target: "match", at: 4500, hold: 1400 }],
    points: [{ at: 2100, target: "tailorhead", move: 1000, ay: 7.3, click: TL.press }, { at: 7700, target: "missing", move: 900, ax: 0.2, ay: 0.75 }],
  },
  {
    id: "apply", chapter: "Translate, don't invent", ms: 9000,
    captions: [
      { from: 300, to: 3200, text: "\"Tracked test scores\" reads like a teacher's job.", tone: "pain" },
      { from: 3300, to: 8200, text: "The same work in the new field's words, from what your resume already says.", tone: "fix" },
    ],
    shots: [
      { at: 2000, dur: 900, target: "line", fill: 0.8, max: 1.9 },
      { at: 3900, dur: 800, target: null },
      { at: 5400, dur: 900, target: "line", fill: 0.8, max: 1.9 },
      { at: 7700, dur: 800, target: null },
    ],
    lifts: [],
    points: [{ at: 1300, target: "card1", move: 1000, ax: 0.6, ay: 2.76, click: AP.open }, { at: 4900, target: "applybtn", move: 900, ax: 0.4, click: AP.apply }, { at: 8700, target: "nav-career-tools", move: 900, ax: 0.4, click: 8800 }],
    navAt: 8800,
  },
  {
    id: "linkedin", chapter: "A headline for the new role", ms: 8600,
    captions: [
      { from: 300, to: 3700, text: "The LinkedIn headline still says teacher.", tone: "pain" },
      { from: 3800, to: 8000, text: "Scored for Data Analyst, with a headline to paste in.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "strength", fill: 0.85, max: 1.7 }, { at: 4800, dur: 1000, target: "hl-card", fill: 0.85, max: 1.8 }, { at: 7700, dur: 800, target: null }],
    lifts: [{ id: "strength", target: "ring", at: 1900, hold: 1500 }],
    points: [{ at: 1600, target: "ring", move: 900 }, { at: COPY - 100, target: "hl-rewritten-copy", move: 1000, click: COPY }],
  },
  {
    id: "interview", chapter: "Why the switch?", ms: 8700,
    captions: [
      { from: 300, to: 3100, text: "Every interview asks: why the switch?", tone: "pain" },
      { from: 3200, to: 8300, text: "Rehearse the story out loud, with follow-ups that push on it.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "panel", fill: 0.94, max: 1.3 }, { at: 7700, dur: 800, target: null }],
    lifts: [{ id: "ask", target: "transcript", at: 1500, hold: 1300 }, { id: "follow", target: "transcript", at: 6200, hold: 1000 }],
    points: [{ at: 8200, target: "end", move: 900, click: 8300 }],
    navAt: 8300,
  },
  {
    id: "feedback", chapter: "Make it your best answer", ms: 9000,
    captions: [
      { from: 300, to: 3200, text: "The follow-up is where the story wobbled.", tone: "pain" },
      { from: 3300, to: 7200, text: "Feedback names the weakest area and what to say instead.", tone: "fix" },
      { from: 7300, to: 8800, text: "Retake it until the story holds up.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "areas", fill: 0.92, max: 1.6 }, { at: 3600, dur: 900, target: "lowest", fill: 0.8, max: 1.9 }, { at: 6900, dur: 900, target: null }],
    lifts: [{ id: "low", target: "lowest", at: 4500, hold: 1500 }],
    points: [{ at: 4100, target: "lowest", move: 900, ax: 0.3 }, { at: 8100, target: "retake", move: 1000, click: 8200 }],
    cursorOut: 8600,
  },
];

function Lift(id: string) {
  if (id === "first") return (
    <>
      <Eyebrow icon={Eye} tone="bad">Simulated recruiter view · {ROLE}</Eyebrow>
      <Big className="mt-4 text-red-400">{SIM.score}<Unit> / 100</Unit></Big>
      <Line>May not pass initial screening.</Line>
      <Facts items={[["First glance", `${SIM.glance}s`], ["Total review", `${SIM.review}s`], ["Concerns", String(SIM.concerns.length)]]} />
    </>
  );
  if (id === "match") return (
    <>
      <Eyebrow icon={Target}>Job keyword match</Eyebrow>
      <Big className="mt-4"><span className="text-red-400">{TAILOR.before}</span> <span className="text-[#5c6068]">to</span> <span className="text-emerald-400">{TAILOR.after}</span></Big>
      <Line>Tailored to the {COMPANY} {ROLE} posting.</Line>
      <Facts items={[["Keywords matched", `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length}`], ["Listed, not added", TAILOR.missing.join(", ")], ["Changes to review", String(1 + TAILOR.others.length)]]} />
    </>
  );
  if (id === "strength") return (
    <>
      <Eyebrow icon={Gauge} tone="bad">Profile strength · {ROLE}</Eyebrow>
      <Big className="mt-4 text-rose-300">{LINKEDIN.overallScore}<Unit> / 100</Unit></Big>
      <Line>{scoreTone(LINKEDIN.overallScore).t}. The headline says teacher, not analyst.</Line>
      <Facts items={[["Headline", `${LINKEDIN.headline.currentScore}/100`], ["About", `${LINKEDIN.about.currentScore}/100`], ["Search visibility", `${LINKEDIN.seoScore.current} to ${LINKEDIN.seoScore.potential}`]]} />
    </>
  );
  if (id === "ask" || id === "follow") return (
    <>
      <Eyebrow icon={MessageSquareQuote} tone={id === "ask" ? "accent" : "warn"}>{id === "ask" ? "Question 2 of 5" : "The follow-up"} · {PANEL[0].name}, {PANEL[0].role}</Eyebrow>
      <Line>&ldquo;{id === "ask" ? ASK : FOLLOW}&rdquo;</Line>
      <p className="mt-3 text-[12px] text-[#8a8f98] sm:text-[13px]">{id === "ask" ? "Spoken by the AI interviewer. You answer out loud." : "Asked about the answer you just gave."}</p>
    </>
  );
  const score = Math.round(FEEDBACK.areas.reduce((n, a) => n + a.score, 0) / FEEDBACK.areas.length);
  const low = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <>
      <Eyebrow icon={Target} tone="warn">Weakest area · {low.name}</Eyebrow>
      <Big className="mt-4 text-amber-300">{low.score}<Unit> / 100</Unit></Big>
      <Line>Hesitated on why you over a career analyst.</Line>
      <Facts items={[["Overall", `${score}, ${feedbackLabel(score)}`], ["To work on", String(FEEDBACK.toWork)], ["Next step", "Retake"]]} />
    </>
  );
}

const FILM: FilmDef = {
  user: { name: "Marcus Bell", initials: "MB", email: "marcus.bell@example.com" },
  id: "for-career-changers",
  label: "A short film of the Preciprocal app with example data: a math teacher moving into data analytics sees a simulated recruiter view say his resume may not pass the screen, tailors it to a Data Analyst posting so the keyword match rises from 32 to 67 with missing skills listed rather than added, rewrites a teaching bullet in the new field's words, gets a LinkedIn headline written for the new role, and rehearses \"why the switch?\" with an AI interview panel and its feedback.",
  scenes: SCENES,
  screens: [
    { Screen: RecruiterScreen, nav: "resume", frame: "flush" },
    { Screen: TailorScreen, nav: "resume", frame: "flush" },
    { Screen: ApplyScreen, nav: "resume", frame: "flush" },
    { Screen: LinkedInScreen, nav: "career-tools" },
    { Screen: InterviewScreen, nav: "interviews", frame: "bare" },
    { Screen: FeedbackScreen, nav: "interviews" },
  ],
  still: 2,
  lift: Lift,
  end: {
    headline: <>Your experience counts. <Accent>Make it read that way.</Accent></>,
    note: "Built for the move into a new field.",
  },
};
export default FILM;
