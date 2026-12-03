"use client";
// The film for /for/laid-off. One fictional engineer (Daniel Reyes, cut from
// a platform team in a restructuring) and the search that starts again
// overnight: a resume written for the old team, applications going out with
// nothing to keep them straight, a portal that will not say who reads it, and
// the "why did you leave?" question in every interview. Each is followed by
// the part of the app that handles it: resume analysis and tailoring
// (screens/resume-tabs), the Job Tracker (screens/tracker), Find Contacts
// (screens/contacts), the interview panel (screens/interview) and its
// feedback (screens/feedback). Screens copy the Dashboard (origin/main).
// Every person, company, address and score is example data. No visa,
// severance or benefits claims: the page leaves those to the reader's own
// paperwork and advisers.
import { MessageSquareQuote, ScanSearch, Target } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { AnalysisView, ResumeTabs, WriterTailor, scoreWord, type Area, type ResumeMeta, type Tailored } from "../screens/resume-tabs";
import type { ResumeDoc } from "../screens/resume-paper";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { FindContactsSheet, Shell, type FoundContact } from "../screens/contacts";
import { InterviewConference, type Line as TLine, type Panelist } from "../screens/interview";
import { FeedbackPage, feedbackLabel, type Feedback } from "../screens/feedback";
import { Scroll } from "../screens/mock-kit";

// ── Data ───────────────────────────────────────────────────────────────────
// Daniel's resume. Its bullets are written for the team he just left: they
// name internal systems (Relay, Atlas) and say what he owned, not what changed.
const RELAY = "Owned Relay, the order events pipeline, and its Atlas dashboards for the platform team.";
const RESUME: ResumeDoc = {
  name: "Daniel Reyes",
  contact: [
    { t: "daniel.reyes@example.com", link: true }, { t: "+1 (555) 013-4471" }, { t: "Denver, CO" },
    { t: "LinkedIn", link: true }, { t: "GitHub", link: true },
  ],
  sections: [
    { title: "Professional Experience", lines: [
      { head: "Corvane Logistics, Denver, CO", meta: "Mar 2021 - Nov 2026", role: "Senior Software Engineer, Platform Team",
        bullets: [
          RELAY,
          "Led the move of the order events service from cron jobs to Kafka consumers in Java.",
          "Worked with the SRE team on on-call and incident reviews.",
          "Mentored two junior engineers on the platform team.",
          "Helped plan the Kubernetes rollout for the team's services.",
        ] },
      { head: "Brightwater Payments, Austin, TX", meta: "Jun 2017 - Feb 2021", role: "Software Engineer",
        bullets: [
          "Built REST APIs in Java and Spring Boot for the merchant onboarding flow.",
          "Wrote integration tests and helped move the build to GitHub Actions.",
          "Handled support tickets for the billing service.",
        ] },
      { head: "Tidewell Media, Austin, TX", meta: "Jul 2015 - May 2017", role: "Junior Developer",
        bullets: [
          "Maintained PHP and MySQL code for the publishing CMS.",
          "Fixed bugs reported by the editorial team.",
        ] },
    ] },
    { title: "Projects", lines: [
      { head: "Open-source Kafka client", meta: "2024", bullets: ["Contributed retry and backoff options to an open-source Kafka client library."] },
    ] },
    { title: "Technical Skills", lines: [
      { label: "Languages:", text: "Java, Kotlin, Python, SQL" },
      { label: "Frameworks & APIs:", text: "Spring Boot, Kafka, gRPC, REST APIs, JUnit" },
      { label: "Data & Cloud:", text: "PostgreSQL, Redis, AWS (EC2, S3, SQS), Docker, Kubernetes" },
      { label: "Tools:", text: "Git, GitHub Actions, Terraform, Datadog, Jira" },
    ] },
    { title: "Education", lines: [
      { head: "Front Range State University, Boulder, CO", meta: "Aug 2011 - May 2015", role: "Bachelor of Science in Computer Science" },
    ] },
  ],
};

const ROLE = "Senior Backend Engineer";
const COMPANY = "Fernway";
const META: ResumeMeta = { doc: RESUME, file: "Daniel_Reyes_Resume.pdf", job: ROLE, company: COMPANY, score: 57 };

const AREAS: Area[] = [
  { key: "ATS", score: 64, tips: [
    { tip: "The header links show only words, such as LinkedIn. Some systems drop the address behind them.", solution: "Write the address out: linkedin.com/in/your-name." },
    { tip: "Standard section headings in a single column.", good: true },
  ] },
  { key: "content", score: 41, tips: [
    { tip: "Bullets name internal systems, such as Relay and Atlas, that a new team won't know.", solution: "Say what each system does: an order events pipeline, its dashboards." },
    { tip: "The latest role lists what you owned, not what changed because of it.", solution: "Add the result, in words if you have no number." },
  ] },
  { key: "structure", score: 72, tips: [
    { tip: "No summary line saying the role you want next." },
    { tip: "Most recent role first, on one page.", good: true },
    { tip: "Dates and spacing are consistent.", good: true },
  ] },
  { key: "skills", score: 50, tips: [
    { tip: "Kubernetes, Terraform and Datadog are listed, but no bullet shows where you used them.", solution: "Name the tool in the bullet where you used it." },
    { tip: "Java, Kafka and Spring Boot are backed by bullets.", good: true },
  ] },
  { key: "toneAndStyle", score: 58, tips: [
    { tip: "\"Worked with\" and \"Helped\" make five years of your own work sound small.", solution: "Say what you did yourself, in plain words." },
    { tip: "Short, plain sentences.", good: true },
  ] },
];

const TAILOR: Tailored = {
  jd: "Design and run event-driven services in Java or Kotlin on Kafka. Own APIs end to end, from design to on-call. Experience with Kubernetes, Terraform and Datadog. Go and event sourcing are a plus. Mentoring is part of the role.",
  before: 46, after: 79, matched: ["Java", "Kotlin", "Kafka", "Kubernetes", "Terraform", "Datadog", "On-call", "Mentoring"], missing: ["Go", "Event sourcing"],
  section: "Professional Experience", keywords: ["Kafka", "Java", "Event-driven"],
  original: RELAY,
  rewrite: "Owned the platform team's order events pipeline, built on Kafka consumers in Java, and its dashboards.",
  others: [
    "Worked with the SRE team on on-call and incident reviews. → Took part in on-call and incident reviews with the SRE team.",
    "Helped plan the Kubernetes rollout for the team's services. → Planned the Kubernetes rollout for the platform team's services.",
  ],
};

const FERNWAY: Job = { company: COMPANY, role: ROLE, location: "Denver, CO", type: "Hybrid", when: "Today", status: "Applied", source: "Company site" };
const NORTHBEAM: Job = {
  company: "Northbeam Analytics", role: "Backend Engineer", location: "Remote", type: "Remote", when: "4 days ago", status: "Phone Screen", source: "Referral",
  interview: "Thu, Dec 10, 2:00 PM", notes: "Recruiter call, 30 minutes. They will ask why I left Corvane.",
};
const JOBS: Job[] = [
  FERNWAY,
  NORTHBEAM,
  { company: "Quarry Systems", role: "Senior Software Engineer", location: "Boulder, CO", type: "Onsite", when: "2 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Halden Freight", role: "Platform Engineer", location: "Remote", type: "Remote", when: "3 days ago", status: "Applied", source: "LinkedIn" },
  { company: "Mesa Cloudworks", role: "Senior Backend Engineer", location: "Denver, CO", type: "Hybrid", when: "5 days ago", status: "Applied", source: "Company site" },
  { company: "Lattice Pay", role: "Staff Engineer, Payments", location: "Remote", type: "Remote", when: "1 day ago", status: "Wishlist", source: "Former colleague" },
];

const DOMAIN = "fernway.example";
const NOTE = "Hi Lena,\n\nI applied for the Senior Backend Engineer role today. For the last five years I was on Corvane's platform team, where I owned the order events pipeline and led its move to Kafka consumers in Java.\n\nWould you be open to a short call about the team?\n\nThanks,\nDaniel";
const PEOPLE: FoundContact[] = [
  { email: `lena.park@${DOMAIN}`, firstName: "Lena", lastName: "Park", fullName: "Lena Park", position: "Technical Recruiter", department: "", confidence: 93, linkedin: true, note: NOTE },
  { email: `tom.alvarez@${DOMAIN}`, firstName: "Tom", lastName: "Alvarez", fullName: "Tom Alvarez", position: "Engineering Manager, Platform", department: "", confidence: 87, linkedin: true, note: NOTE },
];

// The behavioural round: the HR interviewer speaks (FullScreenInterviewpanel),
// with one of the app's panels (lib/config/interview-personas.ts).
const IV_ROLE = "Backend Engineer";
const PANEL: Panelist[] = [
  { name: "Kavya Reddy", role: "HR Manager", kind: "hr", years: "8+ years" },
  { name: "Arjun Malhotra", role: `${IV_ROLE} Lead`, kind: "lead", years: "12+ years" },
  { name: "Rahul Bose", role: `Junior ${IV_ROLE}`, kind: "junior", years: "2 years" },
  { name: "Daniel Reyes", role: "Interviewee", kind: "you", years: `Applying for: ${IV_ROLE}` },
];
const ASK = "Before we get into your work, tell me why you left Corvane.";
const RAMBLE = "So, it's a long story. The platform team had been under pressure for a while, and honestly, the way they handled the cuts…";
const LINES: TLine[] = [
  { who: "Kavya Reddy", text: ASK, at: 500 },
  { who: "You", text: RAMBLE, at: 3300 },
  { who: "Kavya Reddy", text: "I see. And what are you looking for in your next role?", at: 6600 },
];

const FEEDBACK: Feedback = {
  role: IV_ROLE, company: "Northbeam Analytics", date: "Dec 7, 2026", type: "Behavioral", questions: 5,
  areas: [
    { name: "Communication Skills", score: 74, comment: "Clear examples once you reached your work on the platform team." },
    { name: "Technical Knowledge", score: 82, comment: "Explained the move to Kafka consumers well, with the trade-offs." },
    { name: "Problem Solving", score: 76, comment: "Good structure on the incident review question." },
    { name: "Cultural Fit", score: 71, comment: "Spoke well about mentoring two junior engineers." },
    { name: "Confidence and Clarity", score: 52, comment: "The answer on leaving Corvane ran long and turned to the cuts. Keep it to two calm sentences, then move on." },
  ],
  strengths: 2, toWork: 3,
  summary: "Strong on the work itself. The first answer set the wrong tone: say what happened in two sentences, then talk about what you want next.",
  well: ["Specific examples from the platform team.", "Calm, clear answers on technical decisions."],
  work: ["A two-sentence answer for why you left.", "Move to what you want next, not the cuts.", "Lead with the result in each example."],
};

// ── Screens ────────────────────────────────────────────────────────────────
// The tab scrolls once, to Fix these first. The camera measures the scrolled
// copy, so the summary and ring get ghosts where they sit before the scroll
// (measured on the rendered page: the summary card is 246 px tall, its ring
// 112 px, 24 px in from the card's edge). flow-root keeps the scroll's negative
// margin from collapsing through the wrapper and moving the ghosts with it.
const AN = { scroll: 5000, by: 270 };
function AnalysisScreen({ t, live }: ScreenProps) {
  return (
    <ResumeTabs meta={META} tab="Analysis">
      <div className="relative flow-root h-full">
        <span aria-hidden="true" data-cam="summary0" className="pointer-events-none invisible absolute left-6 right-6 top-6 h-[246px]" />
        <span aria-hidden="true" data-cam="ring0" className="pointer-events-none invisible absolute left-12 top-[91px] h-[112px] w-[112px]" />
        <Scroll t={t} live={live} to={AN.by} at={AN.scroll}><AnalysisView overall={META.score} areas={AREAS} live={live} /></Scroll>
      </div>
    </ResumeTabs>
  );
}

const TL = { press: 2400, results: 3500, scroll: 60 };
function TailorScreen({ t, live }: ScreenProps) {
  const phase = !live || t >= TL.results ? "results" : t >= TL.press ? "loading" : "form";
  return <WriterTailor meta={META} r={TAILOR} phase={phase} card="closed" save="idle" scroll={phase === "results" ? TL.scroll : 0} scrollDelay={0.15} live={live} />;
}

function TrackerScreen() {
  return (
    <TrackerPage kpis={trackerKpis({ applied: 12, prev: 0, replied: 1, sent: 12, interviews: 1, next: "Thu, Dec 10", waiting: 0 })}
      jobs={JOBS.map(j => <AppCard key={j.company} job={j} cam={j === FERNWAY ? "f" : j === NORTHBEAM ? "n" : undefined} highlight={j === FERNWAY} />)}>
      <Pipeline counts={{ Wishlist: 4, Applied: 11, "Phone Screen": 1 }} />
    </TrackerPage>
  );
}

const SEARCH = { click: 2600, done: 4200 };
function ContactsScreen({ t, live }: ScreenProps) {
  const state = !live || t >= SEARCH.done ? "done" : t >= SEARCH.click + 100 ? "loading" : "intro";
  return (
    <Shell nav="tracker" overlay={<FindContactsSheet company={COMPANY} jobTitle={ROLE} domain={DOMAIN} state={state} people={PEOPLE} searchesLeft={9} live={live} />}>
      <TrackerScreen />
    </Shell>
  );
}

const END = 8300;
function InterviewScreen({ t, live }: ScreenProps) {
  return <InterviewConference role={IV_ROLE} round="Behavioral (Behavioral Round)" panel={PANEL} lines={LINES} question="Q 1/5" t={t} live={live} pressEnd={END} />;
}

function FeedbackScreen({ live }: ScreenProps) {
  return <FeedbackPage f={FEEDBACK} live={live} />;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "analysis", chapter: "A resume for the old team", ms: 8800,
    captions: [
      { from: 300, to: 3800, text: "Laid off, and the resume is written for the team you just left.", tone: "pain" },
      { from: 3900, to: 8000, text: "The analysis scores it and lists what to fix first.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "summary0", fill: 0.92, max: 1.7 }, { at: AN.scroll, dur: 1000, target: "fixfirst", fill: 0.9, max: 1.6 }, { at: 7700, dur: 800, target: null }],
    lifts: [{ id: "score", target: "ring0", at: 2300, hold: 1500 }],
    points: [{ at: 2000, target: "ring0", move: 1000 }, { at: 6400, target: "fix1", move: 900, ax: 0.3 }, { at: 8500, target: "tab-writer", move: 900, click: 8600 }],
    navAt: 8600,
  },
  {
    id: "tailor", chapter: "Tailor it to each job", ms: 10200,
    captions: [
      { from: 300, to: 2700, text: "Every posting asks for its own keywords.", tone: "pain" },
      { from: 2800, to: 6900, text: "Tailor it to the job: keyword match from 46 to 79.", tone: "fix" },
      { from: 7000, to: 9800, text: "Skills you don't show are flagged, never added.", tone: "fix" },
    ],
    shots: [
      { at: 600, dur: 900, target: "panel", fill: 0.95, max: 1.35 },
      { at: 3800, dur: 1000, target: "match", fill: 0.85, max: 1.8 },
      { at: 7100, dur: 900, target: "coverage", fill: 0.85, max: 1.8 },
      { at: 9100, dur: 800, target: null },
    ],
    lifts: [{ id: "match", target: "match", at: 4500, hold: 1400 }],
    points: [{ at: 2100, target: "tailorhead", move: 1000, ay: 7.3, click: TL.press }, { at: 7700, target: "missing", move: 900, ax: 0.2, ay: 0.75 }, { at: 9900, target: "nav-tracker", move: 900, ax: 0.4, click: 10000 }],
    navAt: 10000,
  },
  {
    id: "tracker", chapter: "One pipeline", ms: 8600,
    captions: [
      { from: 300, to: 3700, text: "12 applications in a week, and nothing keeping them straight.", tone: "pain" },
      { from: 3800, to: 7600, text: "One tracker shows where every application stands.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "kpis", fill: 0.92, max: 1.5 }, { at: 4300, dur: 1000, target: "fcard", fill: 0.8, max: 1.9 }, { at: 7300, dur: 800, target: null }],
    lifts: [],
    points: [{ at: 2200, target: "kpis", move: 1000, ax: 0.12, ay: 0.4 }, { at: 5400, target: "fcontacts", move: 1000, ax: 0.4 }, { at: 8300, target: "fcontacts", move: 400, ax: 0.45, click: 8400 }],
    navAt: 8400,
  },
  {
    id: "contacts", chapter: "Reach a person", ms: 9200,
    captions: [
      { from: 300, to: 2600, text: "A portal won't tell you who reads your application.", tone: "pain" },
      { from: 2700, to: 5600, text: "Find Contacts looks up recruiters and hiring managers there.", tone: "fix" },
      { from: 5700, to: 8800, text: "Each with a work email and a drafted note you edit and send.", tone: "fix" },
    ],
    shots: [
      { at: 600, dur: 900, target: "intro-list", fill: 0.8, max: 1.6 },
      { at: 2000, dur: 800, target: null },
      { at: 4400, dur: 900, target: "contact-box", fill: 0.82, max: 1.9 },
      { at: 6300, dur: 900, target: "note", fill: 0.88, max: 1.5 },
      { at: 8400, dur: 800, target: null },
    ],
    lifts: [],
    points: [{ at: 2500, target: "find", move: 1100, click: SEARCH.click }, { at: 5100, target: "sure", move: 900 }, { at: 7200, target: "message", move: 900, ax: 0.4, ay: 0.35 }],
  },
  {
    id: "interview", chapter: "Why did you leave?", ms: 8700,
    captions: [
      { from: 300, to: 3200, text: "Every interview asks: why did you leave?", tone: "pain" },
      { from: 3300, to: 6200, text: "Without practice, the answer runs long.", tone: "pain" },
      { from: 6300, to: 8300, text: "Rehearse it out loud with an AI panel first.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "panel", fill: 0.94, max: 1.3 }, { at: 6900, dur: 900, target: null }],
    lifts: [{ id: "ask", target: "transcript", at: 1700, hold: 1300 }, { id: "answer", target: "transcript", at: 4400, hold: 1500 }],
    points: [{ at: END - 100, target: "end", move: 900, click: END }],
    navAt: END,
  },
  {
    id: "feedback", chapter: "Two calm sentences", ms: 9000,
    captions: [
      { from: 300, to: 3200, text: "Where did that answer go wrong?", tone: "pain" },
      { from: 3300, to: 7200, text: "Feedback names the weakest area and what to change.", tone: "fix" },
      { from: 7300, to: 8800, text: "Retake it until the answer is short and calm.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "areas", fill: 0.92, max: 1.6 }, { at: 3600, dur: 900, target: "lowest", fill: 0.8, max: 1.9 }, { at: 6900, dur: 900, target: null }],
    lifts: [{ id: "low", target: "lowest", at: 4500, hold: 1500 }],
    points: [{ at: 4100, target: "lowest", move: 900, ax: 0.3 }, { at: 8100, target: "retake", move: 1000, click: 8200 }],
    cursorOut: 8600,
  },
];

function Lift(id: string) {
  if (id === "score") {
    const low = [...AREAS].sort((a, b) => a.score - b.score)[0];
    return (
      <>
        <Eyebrow icon={ScanSearch} tone="bad">Resume analysis</Eyebrow>
        <Big className="mt-4 text-rose-300">{META.score}<Unit> / 100</Unit></Big>
        <Line>{scoreWord(META.score)}. Lowest: content at {low.score}.</Line>
        <Facts items={[["To improve", String(AREAS.reduce((n, a) => n + a.tips.filter(x => !x.good).length, 0))], ["Already working", String(AREAS.reduce((n, a) => n + a.tips.filter(x => x.good).length, 0))], ["Fix first", "3"]]} />
      </>
    );
  }
  if (id === "match") return (
    <>
      <Eyebrow icon={Target}>Job keyword match</Eyebrow>
      <Big className="mt-4"><span className="text-red-400">{TAILOR.before}</span> <span className="text-[#5c6068]">to</span> <span className="text-emerald-400">{TAILOR.after}</span></Big>
      <Line>Tailored to the {COMPANY} job description.</Line>
      <Facts items={[["Keywords matched", `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length}`], ["Flagged, not added", TAILOR.missing.join(", ")], ["Changes to review", String(1 + TAILOR.others.length)]]} />
    </>
  );
  if (id === "ask") return (
    <>
      <Eyebrow icon={MessageSquareQuote} tone="warn">Question 1 of 5 · {PANEL[0].name}, {PANEL[0].role}</Eyebrow>
      <Line>&ldquo;{ASK}&rdquo;</Line>
      <p className="mt-3 text-[12px] text-[#8a8f98] sm:text-[13px]">Spoken by the AI interviewer. You answer out loud.</p>
    </>
  );
  if (id === "answer") return (
    <>
      <Eyebrow icon={MessageSquareQuote} tone="bad">Your answer · live transcript</Eyebrow>
      <Line>&ldquo;{RAMBLE}&rdquo;</Line>
      <p className="mt-3 text-[12px] text-[#8a8f98] sm:text-[13px]">Still going, and it has turned to the cuts.</p>
    </>
  );
  const score = Math.round(FEEDBACK.areas.reduce((n, a) => n + a.score, 0) / FEEDBACK.areas.length);
  const low = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <>
      <Eyebrow icon={Target} tone="warn">Weakest area · {low.name}</Eyebrow>
      <Big className="mt-4 text-amber-300">{low.score}<Unit> / 100</Unit></Big>
      <Line>The answer on leaving ran long. Two calm sentences, then move on.</Line>
      <Facts items={[["Overall", `${score}, ${feedbackLabel(score)}`], ["To work on", String(FEEDBACK.toWork)], ["Next step", "Retake"]]} />
    </>
  );
}

const FILM: FilmDef = {
  user: { name: "Daniel Reyes", initials: "DR", email: "daniel.reyes@example.com" },
  id: "for-laid-off",
  label: "A short film of the Preciprocal app with example data: a laid-off engineer's resume, written for his old team, scores 57 of 100 and the analysis lists what to fix first; tailoring it to a new job raises the keyword match from 46 to 79 with missing skills flagged, not added; the job tracker holds his 12 applications; Find Contacts finds a recruiter with a drafted note; and a practice interview asks why he left, with feedback on how to answer it.",
  scenes: SCENES,
  screens: [
    { Screen: AnalysisScreen, nav: "resume", frame: "flush" },
    { Screen: TailorScreen, nav: "resume", frame: "flush" },
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: ContactsScreen, nav: "tracker", frame: "bare" },
    { Screen: InterviewScreen, nav: "interviews", frame: "bare" },
    { Screen: FeedbackScreen, nav: "interviews" },
  ],
  still: 1,
  lift: Lift,
  end: {
    headline: <>Turn the layoff into <Accent>your next role.</Accent></>,
    note: "Built for a search that has to work this time.",
  },
};
export default FILM;
