"use client";
// The cover letter film. Aisha (a new grad on OPT, example data) writes a
// first letter with only the role and company: the app's own checks
// (lib/ai/writing-check.ts, shown under every letter) flag a number that is
// not in her resume, a tool she has not used and stock AI phrases. She adds
// the job description and a sample of her own writing ("Write like me": only
// the voice is used), writes it again, and the new letter passes the checks.
// The letters below were run through the same rules by hand: the first trips
// a number, a tool and two phrases; the second trips none. The screen copies
// the Dashboard (screens/cover-letter-create.tsx). Brightline Labs is fictional.
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Accent, Eyebrow, Line } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { CoverLetterCreate, type Authenticity, type LetterState } from "../screens/cover-letter-create";

// ── Data ───────────────────────────────────────────────────────────────────
const ROLE = "Backend Engineer, New Grad";
const COMPANY = "Brightline Labs";
const LEFT = 7;

const JD = "Brightline Labs builds routing software for regional delivery fleets. You will build backend services in Java, design REST APIs, write SQL against our order data and test what you ship. You will work in a small team and review each other's code.";

const SAMPLE = "I spent Saturday at the campus hackathon helping a team whose demo kept crashing. It wasn't glamorous. Mostly I read logs and asked questions until the problem got small enough to fix. I like that part of the work more than I expected.";

const DRAFT = `Dear Hiring Manager,

I am writing to express my interest in the ${ROLE} position at ${COMPANY}. As a recent Computer Science graduate, I am eager to grow in a fast-paced environment.

During my internship at Parcel & Co, I improved data quality by 40% and worked on backend tickets. I also have hands-on experience with Kubernetes.

I would welcome the chance to contribute to your team.

Best regards,
Aisha Khan`;

const DRAFT_CHECKS: Authenticity = {
  aiTells: [
    { phrase: "I am writing to express my interest", suggestion: "Open with why this role, in your own words." },
    { phrase: "fast-paced environment", suggestion: "Name what is actually fast about the job." },
  ],
  unsupported: [{ text: "40%", kind: "number" }, { text: "Kubernetes", kind: "tool" }],
  companyMentions: 1,
  verdict: "rework",
};

const LETTER = `Dear Hiring Manager,

${COMPANY} builds the software that gets deliveries to the right door. I want to work on services like that, where people notice when something breaks.

For a class project, I built the backend of an inventory system in Java, with REST APIs and a SQL database behind it. Most of my time went into the unglamorous part: finding slow requests and testing them until they held up.

During my internship at Parcel & Co, I worked through backend tickets with the team and wrote scripts to clean up our data. Sitting in code reviews taught me to keep changes small and easy to read.

I'd like to bring that habit to your backend team. Could we talk?

Best regards,
Aisha Khan`;

const LETTER_CHECKS: Authenticity = { aiTells: [], unsupported: [], companyMentions: 1, verdict: "ready" };

/** The first of the page's COVER_LETTER_FACTS, shown while it writes. */
const FACT = "Open with why this company and this role, not with 'I am writing to apply'.";

const BASE: LetterState = {
  role: ROLE, company: COMPANY, jd: "", tone: "professional", profile: "Aisha Khan", resumes: 1,
  voiceOpen: false, sample: "", savedSample: "",
  generating: false, letter: DRAFT, seconds: 5.4, checks: DRAFT_CHECKS,
};

// ── Screens ────────────────────────────────────────────────────────────────
const SC = { draft: 330, job: 150, voice: 560, letter: 622, send: 470 };

function DraftScreen({ live }: ScreenProps) {
  return <CoverLetterCreate s={BASE} left={LEFT} scroll={SC.draft} scrollFrom={0} scrollDelay={0.5} live={live} />;
}

const JB = { paste: 1000 };
function JobScreen({ t, live }: ScreenProps) {
  const jd = !live || t >= JB.paste ? JD : "";
  return <CoverLetterCreate s={{ ...BASE, jd }} left={LEFT} scroll={SC.job} scrollFrom={SC.draft} scrollDelay={0.1} live={live} />;
}

const VC = { open: 300, paste: 1500, save: 4300 };
function VoiceScreen({ t, live }: ScreenProps) {
  const at = (ms: number) => !live || t >= ms;
  return (
    <CoverLetterCreate live={live} left={LEFT} scroll={SC.voice} scrollFrom={SC.job} scrollDelay={0.5}
      s={{ ...BASE, jd: JD, voiceOpen: at(VC.open), sample: at(VC.paste) ? SAMPLE : "", savedSample: at(VC.save) ? SAMPLE : "" }} />
  );
}

const LT = { done: 2600 };
function LetterScreen({ t, live }: ScreenProps) {
  const done = !live || t >= LT.done;
  const s: LetterState = { ...BASE, jd: JD, voiceOpen: true, sample: SAMPLE, savedSample: SAMPLE, generating: !done, fact: FACT, letter: done ? LETTER : DRAFT, seconds: 6.1, checks: LETTER_CHECKS };
  return <CoverLetterCreate s={s} left={LEFT - 1} scroll={SC.letter} scrollFrom={SC.letter} live={live} />;
}

const SD = { copy: 1300, menu: 2800, pick: 3800, save: 5200 };
function SendScreen({ t, live }: ScreenProps) {
  const at = (ms: number) => !live || t >= ms;
  const s: LetterState = {
    ...BASE, jd: JD, voiceOpen: true, sample: SAMPLE, savedSample: SAMPLE, letter: LETTER, seconds: 6.1, checks: LETTER_CHECKS,
    copied: live && t >= SD.copy && t < SD.copy + 2000, menu: live && t >= SD.menu && t < SD.pick + 250, menuHover: live && t >= SD.pick - 400, saved: at(SD.save),
  };
  return <CoverLetterCreate s={s} left={LEFT - 1} scroll={SC.send} scrollFrom={SC.send} live={live} />;
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "draft", chapter: "The first draft", ms: 9000,
    captions: [
      { from: 300, to: 4400, text: "A 40% you never measured, a tool you never used, stock phrases.", tone: "pain" },
      { from: 4500, to: 8400, text: "Every letter is checked against your resume before you send it.", tone: "fix" },
    ],
    shots: [{ at: 1700, dur: 1000, target: "checks", fill: 0.85, max: 1.8 }, { at: 7800, dur: 900, target: null }],
    lifts: [{ id: "rework", target: "checks", at: 2800, hold: 2000 }],
    points: [{ at: 2500, target: "checks", move: 1000, ax: 0.7, ay: 0.3 }, { at: 8600, target: "jd", move: 1000, ax: 0.5, ay: 0.7, click: 8800 }],
  },
  {
    id: "job", chapter: "Add the job", ms: 7800,
    captions: [
      { from: 300, to: 3000, text: "It was written without the job description.", tone: "pain" },
      { from: 3100, to: 7000, text: "Paste the posting, so the letter speaks to this job.", tone: "fix" },
    ],
    shots: [{ at: 1300, dur: 1000, target: "jd", fill: 0.85, max: 1.7 }, { at: 6200, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 7400, target: "voicehead", move: 1000, ax: 0.3, click: 7600 }],
  },
  {
    id: "voice", chapter: "Write like me", ms: 8800,
    captions: [
      { from: 300, to: 3000, text: "It still sounds like every other letter.", tone: "pain" },
      { from: 3100, to: 7600, text: "Write like me: paste something you wrote. Only the voice is used.", tone: "fix" },
    ],
    shots: [{ at: 1400, dur: 1000, target: "voice", fill: 0.85, max: 1.7 }, { at: 6600, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 4100, target: "savevoice", move: 1000, click: VC.save }, { at: 8400, target: "write", move: 1000, click: 8600 }],
  },
  {
    id: "letter", chapter: "Written from your resume", ms: 10000,
    captions: [
      { from: 300, to: 5600, text: "Written from your resume, the job and your own voice.", tone: "fix" },
      { from: 5700, to: 9400, text: "No stock phrases. Every claim is in your resume.", tone: "fix" },
    ],
    shots: [{ at: 3000, dur: 1000, target: "letter", fill: 0.85, max: 1.6 }, { at: 5900, dur: 900, target: "checks", fill: 0.85, max: 1.8 }, { at: 9100, dur: 800, target: null }],
    lifts: [{ id: "ready", target: "checks", at: 6900, hold: 1500 }],
    points: [{ at: 6600, target: "checks", move: 900, ax: 0.7, ay: 0.4 }],
  },
  {
    id: "send", chapter: "Send it", ms: 7400,
    captions: [{ from: 300, to: 6800, text: "Copy it, download it as PDF or Word, or save it.", tone: "fix" }],
    shots: [{ at: 600, dur: 1000, target: "card", fill: 0.92, max: 1.4 }, { at: 6200, dur: 900, target: null }],
    lifts: [],
    points: [
      { at: 1200, target: "copy", move: 900, click: SD.copy },
      { at: 2700, target: "download", move: 700, click: SD.menu },
      { at: 3700, target: "download", move: 600, ax: -1.0, ay: 1.78, click: SD.pick },
      { at: 5100, target: "save", move: 800, click: SD.save },
    ],
    cursorOut: 6600,
  },
];

function Lift(id: string) {
  if (id === "rework") return (
    <>
      <Eyebrow icon={ShieldAlert} tone="bad">Checks on the first draft</Eyebrow>
      <p className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-red-300 sm:text-[34px]">Fix these before sending</p>
      <ul className="mt-3 space-y-1.5 text-[13px] leading-snug text-[#d0d3d8] sm:text-[16px]">
        <li><span className="font-semibold text-red-300">Not in your resume:</span> 40%</li>
        <li><span className="font-semibold text-amber-300">Check these tools:</span> Kubernetes</li>
        <li className="hidden sm:block"><span className="font-semibold text-amber-300">Sounds like AI:</span> &ldquo;I am writing to express my interest&rdquo;</li>
      </ul>
    </>
  );
  return (
    <>
      <Eyebrow icon={ShieldCheck} tone="good">Checks on the new letter</Eyebrow>
      <p className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-emerald-300 sm:text-[34px]">Reads like you</p>
      <Line>Every claim is in your resume, and it names {COMPANY}.</Line>
    </>
  );
}

const FILM: FilmDef = {
  id: "cover-letter-generator",
  label: "A short film of the Preciprocal cover letter writer with example data: a first draft written without the job description is flagged for a number not in the resume, a tool the student has not used and stock AI phrases; after adding the job description and a sample of her own writing, the new letter passes the same checks and is copied, downloaded and saved.",
  scenes: SCENES,
  screens: [
    { Screen: DraftScreen, nav: "cover-letter" },
    { Screen: JobScreen, nav: "cover-letter" },
    { Screen: VoiceScreen, nav: "cover-letter" },
    { Screen: LetterScreen, nav: "cover-letter" },
    { Screen: SendScreen, nav: "cover-letter" },
  ],
  still: 3,
  lift: Lift,
  end: {
    headline: <>A cover letter that sounds like you, <Accent>and only says what is true.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
