"use client";
// The Job Tracker film. One fictional student (Aisha, a new grad on OPT) and
// what goes wrong with a job search kept in a spreadsheet and an inbox:
// applications that went quiet with no follow-up, an employer that left
// E-Verify (which rules it out for STEM OPT), recruiter replies buried in
// email, and an interview date that is easy to lose. Each is followed by the
// part of the tracker that handles it. Screens copy the Dashboard (see
// screens/tracker.tsx and screens/tracker-board.tsx). Google's E-Verify state
// and H-1B figures are real (USCIS, filer GOOGLE LLC, via /api/tools/everify
// on 2026-12-01); every other company and everything about Aisha is example data.
import { motion } from "framer-motion";
import { CalendarClock, Hourglass, MessageSquareReply, Send, ShieldCheck } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import type { Kpi } from "../app-ui";
import { AppCard, type Job } from "../screens/tracker";
import { InboundEmailPanel, TrackerBoard, UpcomingInterviews } from "../screens/tracker-board";

// ── Data ───────────────────────────────────────────────────────────────────
const GOOGLE: Job = {
  company: "Google", role: "Software Engineer, New Grad", location: "Mountain View, CA", type: "Onsite", when: "6 days ago",
  everify: "verified", h1b: { count: 6163, year: "FY2026" }, status: "Applied", source: "LinkedIn",
};
const LUMEN: Job = { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "2 days ago", everify: "verified", h1b: { count: null }, status: "Wishlist", source: "Referral" };
const PARCEL: Job = {
  company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", everify: "ended", h1b: { count: null },
  status: "Applied", source: "Indeed", notes: "No reply yet.",
};
const QUIET: Job[] = [
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "8 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "LinkedIn" },
  { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "9 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "LinkedIn" },
  PARCEL,
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "15 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Cobalt Systems", role: "Software Engineer", location: "Chicago, IL", type: "Hybrid", when: "18 days ago", everify: "verified", h1b: { count: null }, status: "Applied", source: "Handshake" },
  { company: "Harbor Analytics", role: "Data Analyst", location: "Remote", type: "Remote", when: "21 days ago", everify: "none", h1b: { count: null }, status: "Applied", source: "LinkedIn" },
];
const ALL = [LUMEN, GOOGLE, ...QUIET];

/** TrackerKpis, from the 31 applications: 3 saved, 28 sent. */
function kpis(o: { replied: number; interviews: number; next?: string; waitingOn?: boolean }): Kpi[] {
  return [
    { icon: Send, label: "Applied this week", value: 6, trend: { text: "+2", up: true }, sub: "4 the week before" },
    { icon: MessageSquareReply, label: "Response rate", value: `${Math.round((o.replied / 28) * 100)}%`, sub: `${o.replied} of 28 sent got a reply` },
    { icon: CalendarClock, label: "Interviews, next 7 days", value: o.interviews, tone: o.interviews ? "indigo" : undefined, sub: o.interviews ? `Next ${o.next}` : "None scheduled" },
    { icon: Hourglass, label: "Waiting over a week", value: 9, tone: "amber", sub: o.waitingOn ? "Showing them below. Click to clear" : "Click to see them and follow up" },
  ];
}
const COUNTS = { Wishlist: 3, Applied: 26, "Phone Screen": 1 } as const;
const ADDRESS = "k7m2q9xr4hwp8tna@in.preciprocal.com";

const card = (j: Job, cam?: string, highlight?: boolean) => <AppCard key={j.company} job={j} cam={cam} highlight={highlight} />;

// ── Screens ────────────────────────────────────────────────────────────────
function BoardScreen({ t, live }: ScreenProps) {
  return <TrackerBoard t={t} live={live} kpis={kpis({ replied: 2, interviews: 0 })} counts={COUNTS} total={31} count="31 applications" jobs={ALL.map(j => card(j))} />;
}

const WAIT = { on: 400 };
function WaitingScreen({ t, live }: ScreenProps) {
  const on = !live || t >= WAIT.on;
  return (
    <TrackerBoard t={t} live={live} kpis={kpis({ replied: 2, interviews: 0, waitingOn: on })} activeKpi={on ? 3 : undefined} counts={COUNTS} total={31}
      count={on ? <>9 applications matching filters · waiting over a week <span data-cam="clear" className="ml-1 text-indigo-300">Clear</span></> : "31 applications"}
      jobs={(on ? QUIET : ALL).map((j, i) => (
        <motion.div key={j.company} initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: live ? 0.05 * i : 0 }}>
          {card(j)}
        </motion.div>
      ))} />
  );
}

function EverifyScreen({ t, live }: ScreenProps) {
  return (
    <TrackerBoard t={t} live={live} kpis={kpis({ replied: 2, interviews: 0 })} counts={COUNTS} total={31} scroll={300}
      count="31 applications" jobs={ALL.map(j => card(j, j === GOOGLE ? "g" : j === PARCEL ? "p" : undefined, j === PARCEL))} />
  );
}

const MAIL = { arrive: 1700, move: 3300 };
function EmailScreen({ t, live }: ScreenProps) {
  const arrived = !live || t >= MAIL.arrive;
  const moved = !live || t >= MAIL.move;
  const g: Job = { ...GOOGLE, status: moved ? "Technical" : "Applied", notes: moved ? "Recruiter invited me to a technical round." : undefined };
  return (
    <TrackerBoard t={t} live={live} kpis={kpis({ replied: moved ? 3 : 2, interviews: 0 })} total={31} count="31 applications" scroll={200}
      counts={moved ? { Wishlist: 3, Applied: 25, "Phone Screen": 1, Technical: 1 } : COUNTS}
      panels={<InboundEmailPanel address={ADDRESS} show={arrived} items={[{ title: "Google · Software Engineer, New Grad", desc: "Moved from Applied to Technical.", evidence: "We would like to invite you to a technical interview with the team.", undo: true }]} />}
      jobs={[LUMEN, g, ...QUIET].map(j => card(j, j === g ? "g" : undefined, j === g && moved))} />
  );
}

function InterviewScreen({ t, live }: ScreenProps) {
  const g: Job = { ...GOOGLE, status: "Technical", notes: "Recruiter invited me to a technical round.", interview: "Tue, Dec 8, 10:00 AM" };
  return (
    <TrackerBoard t={t} live={live} kpis={kpis({ replied: 3, interviews: 1, next: "Tue, Dec 8" })} total={31} count="31 applications" scroll={320}
      counts={{ Wishlist: 3, Applied: 25, "Phone Screen": 1, Technical: 1 }}
      panels={<UpcomingInterviews items={[{ day: "Tue, Dec 8", time: "10:00 AM", title: "Software Engineer, New Grad at Google", stage: "Technical" }]} />}
      jobs={[LUMEN, g, ...QUIET].map(j => card(j, j === g ? "g" : undefined, j === g))} />
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "board", chapter: "One place for every application", ms: 8000,
    captions: [
      { from: 300, to: 3700, text: "31 applications, spread across job boards, inboxes and a spreadsheet.", tone: "pain" },
      { from: 3800, to: 7000, text: "One tracker shows where every one stands.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "kpis", fill: 0.92, max: 1.5 }, { at: 4200, dur: 900, target: "pipeline", fill: 0.7, max: 1.8 }, { at: 6500, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 4400, target: "pipeline", move: 1000, ax: 0.2 }, { at: 7500, target: "kpi3", move: 900, ax: 0.5, ay: 0.5, click: 7600 }],
    navAt: 7600,
  },
  {
    id: "waiting", chapter: "Follow up on time", ms: 9400,
    captions: [
      { from: 300, to: 3600, text: "9 applications with no reply in over a week, and no follow-up sent.", tone: "pain" },
      { from: 3700, to: 7800, text: "One click lists them, so you can follow up.", tone: "fix" },
    ],
    shots: [{ at: 500, dur: 900, target: "kpi3", fill: 0.6, max: 1.9 }, { at: 5300, dur: 1000, target: "count", fill: 0.85, max: 1.6 }, { at: 7800, dur: 900, target: null }],
    lifts: [{ id: "waiting", target: "kpi3", at: 1700, hold: 1900 }],
    points: [{ at: 5600, target: "count", move: 900, ax: 0.4 }, { at: 8800, target: "clear", move: 900, click: 8900 }],
    navAt: 8900,
  },
  {
    id: "everify", chapter: "Who can hire you", ms: 9800,
    captions: [
      { from: 300, to: 4000, text: "STEM OPT needs an employer in E-Verify. One of yours just left it.", tone: "pain" },
      { from: 4100, to: 8300, text: "Every card shows E-Verify and past H-1B records.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "pcard", fill: 0.8, max: 1.9 }, { at: 5200, dur: 1000, target: "gcard", fill: 0.8, max: 1.9 }, { at: 8300, dur: 900, target: null }],
    lifts: [{ id: "everify", target: "peverify", at: 2300, hold: 1900 }],
    points: [{ at: 2000, target: "peverify", move: 1000, ax: 0.4 }, { at: 6300, target: "gh1b", move: 900, ax: 0.4 }],
  },
  {
    id: "email", chapter: "Updates from your inbox", ms: 9000,
    captions: [
      { from: 300, to: 3400, text: "Recruiter replies get buried, and the tracker goes stale.", tone: "pain" },
      { from: 3500, to: 7500, text: "Forward them. The card moves itself, and you can undo it.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "inbound", fill: 0.9, max: 1.6 }, { at: 3200, dur: 900, target: "gcard", fill: 0.75, max: 1.9 }, { at: 7500, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2300, target: "inbound-row", move: 1000, ax: 0.3 }, { at: 4200, target: "gstatus", move: 900, ax: 0.4 }],
  },
  {
    id: "interview", chapter: "Never miss the interview", ms: 8600,
    captions: [
      { from: 300, to: 3400, text: "A technical round on Tuesday, easy to lose in your inbox.", tone: "pain" },
      { from: 3500, to: 7400, text: "Upcoming interviews sit on top, with a way to prepare for each.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "upcoming", fill: 0.9, max: 1.7 }, { at: 4700, dur: 1000, target: "gcard", fill: 0.75, max: 1.9 }, { at: 7400, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2400, target: "prepare", move: 1000 }, { at: 6000, target: "gpractise", move: 900 }],
    cursorOut: 7600,
  },
];

function Lift(id: string) {
  if (id === "waiting") return (
    <>
      <Eyebrow icon={Hourglass} tone="warn">Waiting over a week</Eyebrow>
      <Big className="mt-4 text-amber-300">9 <Unit>with no reply</Unit></Big>
      <Line>Still at Applied, sent 7 or more days ago.</Line>
      <Facts items={[["Sent", "28"], ["Replies", "2"], ["Follow up after", "7 days"]]} />
    </>
  );
  return (
    <>
      <Eyebrow icon={ShieldCheck} tone="bad">Parcel &amp; Co · E-Verify</Eyebrow>
      <Big className="mt-4 text-red-300">Ended</Big>
      <Line>It would need to enrol again before it could employ you on STEM OPT.</Line>
      <Facts items={[["E-Verify", "No longer enrolled"], ["H-1B", "None on record"], ["Your status", "Applied"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "job-application-tracker",
  label: "A short film of the Preciprocal Job Tracker with example data: an F-1 student on OPT sees 9 applications waiting over a week for a reply, an employer that is no longer E-Verified next to Google's E-Verify and H-1B record, a forwarded recruiter email moving a card to Technical, and the interview showing under Upcoming interviews.",
  scenes: SCENES,
  screens: [
    { Screen: BoardScreen, nav: "tracker" },
    { Screen: WaitingScreen, nav: "tracker" },
    { Screen: EverifyScreen, nav: "tracker" },
    { Screen: EmailScreen, nav: "tracker" },
    { Screen: InterviewScreen, nav: "tracker" },
  ],
  still: 2,
  lift: Lift,
  end: {
    headline: <>Every application, and every employer&apos;s <Accent>E-Verify record</Accent>, in one place.</>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
