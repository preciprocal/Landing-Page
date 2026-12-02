"use client";
// The LinkedIn profile film. Aisha (a new grad on OPT) has the headline many
// students start with, "Aspiring Software Engineer | Open to work", and an
// About section that names no skills. Career Tools scores the profile for
// the role she wants, shows how visible it is in search, rewrites the
// headline and About with the keywords it adds, and lists quick wins.
// Screens copy the Dashboard (screens/career-tools). The profile and every
// score and rewrite are example data.
import { Gauge, Hash } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import {
  CareerToolsPage, LinkedInFormView, LinkedInResultsView, LoadingCard, STICK, WhatYouGet, scoreTone, typed,
  type LinkedInResult, type LinkedInValues,
} from "../screens/career-tools";

// ── Data ───────────────────────────────────────────────────────────────────
const PROFILE: LinkedInValues = {
  headline: "Aspiring Software Engineer | Open to work",
  about: "Recent computer science graduate passionate about technology and always eager to learn. Looking for new opportunities where I can grow.",
  experience: "",
  targetRole: "Software Engineer",
  industry: "Fintech",
};

const RESULT: LinkedInResult = {
  overallScore: 38,
  overallVerdict: "The headline says what you are looking for, not what you do, and the About section names no skills or projects.",
  seoScore: {
    current: 22, potential: 81,
    missingKeywords: ["Java", "Python", "REST APIs", "SQL", "Unit testing", "Distributed systems", "Git"],
    explanation: "Your headline and About use none of the terms in Software Engineer job posts, so they match few searches.",
  },
  headline: {
    currentScore: 24,
    problem: "\"Aspiring\" and \"Open to work\" say you are looking, not what you can do. It names no role keywords or skills.",
    rewritten: "Software Engineer | Java, Python, REST APIs, SQL | M.S. Computer Science",
    alternatives: ["Backend Software Engineer | Java and Python | Built and tested REST APIs", "New Grad Software Engineer | APIs, SQL and testing | Fintech"],
    whyItWorks: "Leads with the role you want, then the skills in the jobs you are aiming for.",
  },
  about: {
    currentScore: 31,
    problems: ["A generic opening that could belong to anyone.", "No projects, tools or results."],
    rewritten: "I am a software engineer with an M.S. in Computer Science. I build backend services in Java and Python, most recently a REST API for three services with unit tests and a SQL schema.\n\nI am looking for a Software Engineer role on a fintech team that ships and tests carefully.",
    keywordsAdded: ["Software Engineer", "Java", "Python", "REST APIs", "SQL", "Unit testing"],
    whyItWorks: "",
  },
  quickWins: [
    { action: "Replace your headline with the rewrite", impact: "high", timeRequired: "2 min", reason: "It is the first line people see next to your name in search." },
    { action: "Add Java, Python and SQL to Skills", impact: "high", timeRequired: "5 min", reason: "They are in the jobs you are aiming for and missing from your profile." },
    { action: "Add your REST API project to Featured", impact: "medium", timeRequired: "10 min", reason: "It shows the backend work your About section describes." },
  ],
  sectionRecommendations: { skills: ["Java", "Python", "SQL", "REST APIs", "Git"] },
};

const USAGE = { linkedin: "3 of 3 left this month", outreach: "10 of 10 left this month" };
const USED = { ...USAGE, linkedin: "2 of 3 left this month" };
/** How far the page scrolls to bring each result card up. Checked against the rendered page. */
export const AT_HEADLINE = 552;
export const AT_ABOUT = 1064;
export const AT_WINS = 1270;

// ── Screens ────────────────────────────────────────────────────────────────
const F = { headline: 700, paste: 2300, scroll: 4000, role: 5300, industry: 6200, press: 9800 };
function FormScreen({ t, live }: ScreenProps) {
  const at = (ms: number) => !live || t >= ms;
  const v: LinkedInValues = live ? {
    ...PROFILE,
    headline: typed(PROFILE.headline, t, F.headline, 1200),
    about: t >= F.paste ? PROFILE.about : "",
    targetRole: typed(PROFILE.targetRole, t, F.role, 600),
    industry: typed(PROFILE.industry, t, F.industry, 400),
  } : PROFILE;
  const focus = !live ? null : t >= F.industry - 100 && t < F.industry + 600 ? "industry" : t >= F.role - 100 && t < F.role + 800 ? "targetRole"
    : t >= F.paste - 200 && t < F.paste + 500 ? "about" : t >= F.headline - 100 && t < F.headline + 1400 ? "headline" : null;
  return (
    <CareerToolsPage tool="linkedin" usage={USAGE} live={live} scroll={at(F.scroll) ? STICK : 0}
      form={<LinkedInFormView v={v} focus={focus} ghosts={{ headline: STICK }} />}
      results={<WhatYouGet tool="linkedin" />} />
  );
}

/** One results screen: the page at `from`, scrolling to `to` at `when`. Only the first one loads and grows its score in. */
function results(from: number, to: number, when: number, o: { loadMs?: number; copyAt?: number } = {}) {
  return function ResultsScreen({ t, live }: ScreenProps) {
    const done = !live || t >= (o.loadMs ?? 0);
    return (
      <CareerToolsPage tool="linkedin" usage={USED} live={live} scroll={!live || t >= when ? to : from}
        form={<LinkedInFormView v={PROFILE} loading={!done} />}
        results={done ? <LinkedInResultsView data={RESULT} live={live && o.loadMs !== undefined} copied={o.copyAt !== undefined && live && t >= o.copyAt + 100 && t < o.copyAt + 2100} /> : <LoadingCard tool="linkedin" />} />
    );
  };
}
const ScoreScreen = results(STICK, STICK, 0, { loadMs: 1300 });
const HeadlineScreen = results(STICK, AT_HEADLINE, 300, { copyAt: 4300 });
const AboutScreen = results(AT_HEADLINE, AT_ABOUT, 300);
const WinsScreen = results(AT_ABOUT, AT_WINS, 300);

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "profile", chapter: "Your profile now", ms: 10300,
    captions: [
      { from: 300, to: 3900, text: "Your headline says what you want, not what you can do.", tone: "pain" },
      { from: 4200, to: 8800, text: "Add the role you want, and get your profile scored for it.", tone: "fix" },
    ],
    shots: [{ at: 500, dur: 1000, target: "headline-at-top", fill: 0.8, max: 1.9 }, { at: 3500, dur: 900, target: null }, { at: 4900, dur: 1000, target: "aim", fill: 0.8, max: 1.8 }, { at: 7400, dur: 900, target: null }],
    lifts: [],
    points: [
      { at: 600, target: "headline-at-top", move: 700, ax: 0.7, ay: 0.7, click: 650 },
      { at: 5200, target: "aim", move: 1000, ax: 0.6, ay: 0.75 },
      { at: 9700, target: "optimise", move: 1000, click: F.press },
    ],
    navAt: F.press,
  },
  {
    id: "score", chapter: "Profile strength", ms: 8800,
    captions: [
      { from: 300, to: 4300, text: "38 of 100 for the role you want.", tone: "pain" },
      { from: 4400, to: 8200, text: "See how visible you are in search, and how far rewrites take it.", tone: "fix" },
    ],
    shots: [{ at: 1700, dur: 1000, target: "strength", fill: 0.85, max: 1.7 }, { at: 5300, dur: 900, target: "seo", fill: 0.85, max: 1.9 }, { at: 8000, dur: 800, target: null }],
    lifts: [{ id: "strength", target: "ring", at: 2600, hold: 1600 }],
    points: [{ at: 6100, target: "seo", move: 1000, ax: 0.85, ay: 0.3 }],
  },
  {
    id: "headline", chapter: "A new headline", ms: 8400,
    captions: [
      { from: 300, to: 3000, text: "It names no skills and no role.", tone: "pain" },
      { from: 3100, to: 7400, text: "Here is a headline to paste in, with other options.", tone: "fix" },
    ],
    shots: [{ at: 1200, dur: 1000, target: "hl-problem", fill: 0.85, max: 1.9 }, { at: 3300, dur: 900, target: "hl-rewritten", fill: 0.85, max: 1.9 }, { at: 5300, dur: 900, target: "hl-options", fill: 0.85, max: 1.8 }, { at: 7300, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 3900, target: "hl-rewritten-copy", move: 1000, click: 4300 }],
  },
  {
    id: "about", chapter: "A new About", ms: 8400,
    captions: [
      { from: 300, to: 3000, text: "An About section with no projects or tools.", tone: "pain" },
      { from: 3100, to: 7400, text: "A rewrite to copy, with the keywords it adds.", tone: "fix" },
    ],
    shots: [{ at: 1200, dur: 1000, target: "ab-rewritten", fill: 0.85, max: 1.7 }, { at: 3500, dur: 900, target: "keywords", fill: 0.8, max: 1.9 }, { at: 7300, dur: 900, target: null }],
    lifts: [{ id: "keywords", target: "keywords", at: 4500, hold: 1700 }],
    points: [{ at: 2200, target: "ab-rewritten-copy", move: 1000 }],
  },
  {
    id: "wins", chapter: "Quick wins", ms: 7600,
    captions: [{ from: 400, to: 6600, text: "Then a few quick wins, with the time each takes.", tone: "fix" }],
    shots: [{ at: 1000, dur: 1000, target: "wins", fill: 0.88, max: 1.7 }, { at: 6100, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2600, target: "wins", move: 1000, ax: 0.55, ay: 0.3 }],
    cursorOut: 6600,
  },
];

function Lift(id: string) {
  if (id === "strength") return (
    <>
      <Eyebrow icon={Gauge} tone="bad">Profile strength · Software Engineer</Eyebrow>
      <Big className="mt-4 text-rose-300">{RESULT.overallScore}<Unit> / 100</Unit></Big>
      <Line>{scoreTone(RESULT.overallScore).t}. The headline and About name no skills.</Line>
      <Facts items={[["Headline", `${RESULT.headline.currentScore}/100`], ["About", `${RESULT.about.currentScore}/100`], ["Search visibility", `${RESULT.seoScore.current} to ${RESULT.seoScore.potential}`]]} />
    </>
  );
  return (
    <>
      <Eyebrow icon={Hash} tone="good">Keywords added to your About</Eyebrow>
      <Big className="mt-4 text-emerald-300">{RESULT.about.keywordsAdded.length}<Unit> keywords</Unit></Big>
      <Line>{RESULT.about.keywordsAdded.join(", ")}</Line>
      <Facts items={[["About was", `${RESULT.about.currentScore}/100`], ["Search visibility", `${RESULT.seoScore.current} to ${RESULT.seoScore.potential}`], ["Rewrite", "Ready to copy"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "linkedin-profile-optimizer",
  label: "A short film of Preciprocal's LinkedIn profile tool with example data: a student's headline \"Aspiring Software Engineer | Open to work\" scores 38 of 100 for the role she wants, and the tool shows how visible it is in search, rewrites the headline and About section with the keywords it adds, and lists quick wins.",
  scenes: SCENES,
  screens: [
    { Screen: FormScreen, nav: "career-tools" },
    { Screen: ScoreScreen, nav: "career-tools", continues: true },
    { Screen: HeadlineScreen, nav: "career-tools", continues: true },
    { Screen: AboutScreen, nav: "career-tools", continues: true },
    { Screen: WinsScreen, nav: "career-tools", continues: true },
  ],
  still: 1,
  lift: Lift,
  end: {
    headline: <>A profile that says <Accent>what you can do.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
