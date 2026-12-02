"use client";
// The cold outreach film. Aisha (a new grad on OPT) applied to a job nine
// days ago with the same note every student sends and heard nothing. In
// Career Tools she picks Cold outreach, says who the person is and what she
// knows about them, and gets messages written for that person: a recommended
// version with its opening hook, other options and a follow-up. Screens copy
// the Dashboard (screens/tracker, screens/career-tools). The company, the
// engineer and every message are example data.
import { Mail, Star } from "lucide-react";
import { Accent, Eyebrow, Facts, Line } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import {
  CareerToolsPage, LinkedInFormView, LoadingCard, OutreachFormView, OutreachResultsView, STICK, WhatYouGet, typed,
  type OutreachResult, type OutreachValues,
} from "../screens/career-tools";

// ── Data ───────────────────────────────────────────────────────────────────
const COMPANY = "Brightline Labs";
const BRIGHTLINE: Job = { company: COMPANY, role: "Backend Engineer", location: "Remote", type: "Remote", when: "9 days ago", status: "Applied", source: "LinkedIn", notes: "No reply yet." };
const JOBS: Job[] = [
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "3 days ago", status: "Wishlist", source: "Referral" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "6 days ago", status: "Applied", source: "LinkedIn" },
  BRIGHTLINE,
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "10 days ago", status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", status: "Applied", source: "Indeed", notes: "No reply yet." },
  { company: "Cedar Mobile", role: "Software Engineer, New Grad", location: "Seattle, WA", type: "Onsite", when: "13 days ago", status: "Applied", source: "LinkedIn" },
];

const FORM: OutreachValues = {
  platform: "email", purpose: "referral-request", tone: "Professional",
  name: "Jordan Patel", role: "Staff Engineer", company: COMPANY,
  context: "Riverside University alum. Wrote a post on moving their payments API to Go.",
  background: "",
};
const EMPTY: OutreachValues = { ...FORM, purpose: "job-inquiry", name: "", role: "", company: "", context: "" };

const RESULT: OutreachResult = {
  primaryMessage: {
    subject: "Riverside alum, a question about your Go migration post",
    approach: "Opens on their post, adds one line on your work, then one small ask.",
    openingHook: "Your post on moving Brightline's payments API to Go was the clearest migration write-up I have read.",
    body: "Hi Jordan,\n\nYour post on moving Brightline's payments API to Go was the clearest migration write-up I have read. I am a Riverside M.S. CS grad too, and I recently built a REST API in Java for three services, with unit tests and a SQL schema.\n\nI applied for the Backend Engineer role. If my background looks like a fit, would you be open to referring me?\n\nThanks,\nAisha",
  },
  alternativeVersions: [
    { subject: "Fellow Riverside grad, Backend Engineer role", approach: "Shorter, and leads with the school you share.", bestFor: "They get a lot of messages.", body: "Hi Jordan, ..." },
    { subject: "Your Go migration post", approach: "Asks a question about the post before any ask.", bestFor: "You want a conversation first.", body: "Hi Jordan, ..." },
  ],
  followUpTemplate: {
    timing: "About a week later, if no reply",
    subject: "Re: Riverside alum, a question about your Go migration post",
    body: "Hi Jordan, a quick follow-up on my note about the Backend Engineer role. Happy to send my resume, or to hear what the team looks for.\n\nThanks,\nAisha",
  },
  personalizationTips: ["Name one detail from the post, not the whole thing.", "Link the API project you mention."],
  doNotDo: ["Opening with \"I am writing to express my interest\".", "Attaching your resume to the first email."],
  responseRateAdvice: "If there is no reply after a week, send the follow-up once, then try someone else on the team.",
};

const USAGE = { linkedin: "3 of 3 left this month", outreach: "10 of 10 left this month" };
/** The form column scrolled to its button, and the page scrolled to the follow-up. Checked against the rendered page. */
export const ASIDE_WHO = 130;
export const ASIDE_END = 318;
export const FOLLOW_SCROLL = 916;

// ── Screens ────────────────────────────────────────────────────────────────
function TrackerScreen() {
  return (
    <TrackerPage kpis={trackerKpis({ applied: 6, prev: 9, replied: 1, sent: 31, interviews: 0, waiting: 9 })}
      jobs={JOBS.map(j => <AppCard key={j.company} job={j} cam={j === BRIGHTLINE ? "b" : undefined} highlight={j === BRIGHTLINE} />)}>
      <Pipeline counts={{ Wishlist: 3, Applied: 31 }} />
    </TrackerPage>
  );
}

const F = { pick: 1200, purpose: 2100, scroll: 2600, name: 3700, role: 4500, company: 5400, context: 6100, asideScroll: 7900, write: 9900 };
function FormScreen({ t, live }: ScreenProps) {
  const at = (ms: number) => !live || t >= ms;
  const tool = at(F.pick + 100) ? "outreach" : "linkedin";
  const v: OutreachValues = live ? {
    ...EMPTY,
    purpose: t >= F.purpose + 100 ? "referral-request" : "job-inquiry",
    name: typed(FORM.name, t, F.name, 600), role: typed(FORM.role, t, F.role, 700),
    company: typed(FORM.company, t, F.company, 500), context: typed(FORM.context, t, F.context, 1500),
  } : FORM;
  const focus = !live ? null : t >= F.context - 100 && t < F.context + 1700 ? "context" : t >= F.company - 100 && t < F.company + 600 ? "company"
    : t >= F.role - 100 && t < F.role + 800 ? "role" : t >= F.name - 100 && t < F.name + 700 ? "name" : null;
  const scroll = at(F.scroll) ? STICK : 0;
  const asideScroll = at(F.asideScroll) ? ASIDE_END : at(F.scroll) ? ASIDE_WHO : 0;
  return (
    <CareerToolsPage tool={tool} usage={USAGE} live={live} scroll={scroll} asideScroll={asideScroll}
      form={tool === "outreach"
        ? <OutreachFormView v={v} focus={focus} ghosts={{ purpose: STICK + ASIDE_END, who: ASIDE_END - ASIDE_WHO }} />
        : <LinkedInFormView v={{ headline: "", about: "", experience: "", targetRole: "", industry: "" }} />}
      results={<WhatYouGet tool={tool} />} />
  );
}

const R = { done: 1300, copy: 9300 };
function ResultsScreen({ t, live }: ScreenProps) {
  const done = !live || t >= R.done;
  return (
    <CareerToolsPage tool="outreach" usage={{ ...USAGE, outreach: "9 of 10 left this month" }} live={live} scroll={STICK} asideScroll={ASIDE_END}
      form={<OutreachFormView v={FORM} loading={!done} />}
      results={done ? <OutreachResultsView data={RESULT} platform="email" copied={live && t >= R.copy + 100} /> : <LoadingCard tool="outreach" />} />
  );
}

const FU = { scroll: 400 };
function FollowUpScreen({ t, live }: ScreenProps) {
  return (
    <CareerToolsPage tool="outreach" usage={{ ...USAGE, outreach: "9 of 10 left this month" }} live={live}
      scroll={!live || t >= FU.scroll ? FOLLOW_SCROLL : STICK} asideScroll={ASIDE_END}
      form={<OutreachFormView v={FORM} />}
      results={<OutreachResultsView data={RESULT} platform="email" />} />
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "silence", chapter: "No reply", ms: 8200,
    captions: [
      { from: 300, to: 3500, text: "Applied 9 days ago. No reply.", tone: "pain" },
      { from: 3600, to: 7000, text: "And the note you sent could have gone to anyone.", tone: "pain" },
    ],
    shots: [{ at: 800, dur: 1000, target: "bcard", fill: 0.8, max: 1.9 }, { at: 6900, dur: 900, target: null }],
    lifts: [{ id: "generic", target: "bcard", at: 3700, hold: 2200 }],
    points: [{ at: 2600, target: "bcard", move: 1100, ax: 0.5, ay: 0.55 }, { at: 7700, target: "nav-career-tools", move: 900, ax: 0.4, click: 7800 }],
    navAt: 7800,
  },
  {
    id: "who", chapter: "Who it is for", ms: 10400,
    captions: [
      { from: 300, to: 3500, text: "You don't know what to say to a stranger.", tone: "pain" },
      { from: 3600, to: 8800, text: "Say who they are and what you know about them.", tone: "fix" },
    ],
    shots: [{ at: 3500, dur: 1000, target: "who-at-top", fill: 0.85, max: 1.8 }, { at: 7700, dur: 900, target: null }],
    lifts: [],
    points: [
      { at: 1100, target: "pick-outreach-at-top", move: 1000, ax: 0.3, click: F.pick },
      { at: 2000, target: "purpose-referral-request-at-top", move: 700, click: F.purpose },
      { at: 3600, target: "who-at-top", move: 900, ax: 0.75, ay: 0.2 },
      { at: 9800, target: "write", move: 1000, click: F.write },
    ],
    navAt: F.write,
  },
  {
    id: "messages", chapter: "Messages to send", ms: 10000,
    captions: [
      { from: 300, to: 4600, text: "A message written for Jordan, from what you told it.", tone: "fix" },
      { from: 4700, to: 8800, text: "It opens on something they made, not on you.", tone: "fix" },
    ],
    shots: [{ at: 1700, dur: 1000, target: "messages", fill: 0.9, max: 1.5 }, { at: 4700, dur: 900, target: "hook", fill: 0.8, max: 1.9 }, { at: 8700, dur: 900, target: null }],
    lifts: [{ id: "hook", target: "hook", at: 5600, hold: 1700 }],
    points: [{ at: 2600, target: "versions", move: 1000, ax: 0.5 }, { at: 9200, target: "body-copy", move: 800, click: R.copy }],
  },
  {
    id: "followup", chapter: "The follow-up", ms: 8800,
    captions: [
      { from: 300, to: 2800, text: "No reply in a week?", tone: "pain" },
      { from: 2900, to: 5300, text: "A follow-up is ready, with when to send it.", tone: "fix" },
      { from: 5400, to: 7800, text: "And what to leave out of the first email.", tone: "fix" },
    ],
    shots: [{ at: 1300, dur: 1000, target: "followup", fill: 0.85, max: 1.6 }, { at: 5200, dur: 900, target: "avoid", fill: 0.85, max: 1.8 }, { at: 7600, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2400, target: "followup", move: 1000, ax: 0.8, ay: 0.08 }, { at: 5800, target: "avoid", move: 900, ax: 0.4, ay: 0.5 }],
    cursorOut: 7800,
  },
];

function Lift(id: string) {
  if (id === "generic") return (
    <>
      <Eyebrow icon={Mail} tone="bad">The note you sent to {COMPANY}</Eyebrow>
      <p className="mt-4 text-[15px] font-medium leading-snug tracking-[-0.015em] text-[#d0d3d8] sm:text-[21px]">&ldquo;Dear Hiring Manager, I am writing to express my interest in the Backend Engineer position&hellip;&rdquo;</p>
      <Facts items={[["Sent", "9 days ago"], ["To", "No one by name"], ["Replies", "None"]]} />
    </>
  );
  return (
    <>
      <Eyebrow icon={Star} tone="warn">Opening hook</Eyebrow>
      <p className="mt-4 text-[16px] font-semibold leading-snug tracking-[-0.02em] text-[#f7f8f8] sm:text-[24px]">&ldquo;{RESULT.primaryMessage.openingHook}&rdquo;</p>
      <Line>Written for Jordan Patel, from what you know about them.</Line>
      <Facts items={[["To", "Jordan Patel"], ["Purpose", "Referral request"], ["Versions", "3"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "cold-email-generator",
  label: "A short film of Preciprocal's cold outreach writer with example data: a student whose application got no reply describes an engineer at the company and what she knows about them, and gets an email written for that person, with an opening hook, other versions and a follow-up for when there is no reply.",
  scenes: SCENES,
  screens: [
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: FormScreen, nav: "career-tools" },
    { Screen: ResultsScreen, nav: "career-tools", continues: true },
    { Screen: FollowUpScreen, nav: "career-tools", continues: true },
  ],
  still: 2,
  lift: Lift,
  end: {
    headline: <>Write to a person, <Accent>not to a careers inbox.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
