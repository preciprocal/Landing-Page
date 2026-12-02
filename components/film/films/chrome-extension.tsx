"use client";
// The Chrome extension film, for the extension page. It plays as a muted
// video (mode "video"), so every beat reads without a click.
//
// One fictional student (Aisha, a new grad on OPT) and the problems F-1
// students hit while applying, each followed by what the extension does about
// it: a "no visa sponsorship" line at the end of a long post, a ghost job
// reposted for months, not knowing whether the employer is E-Verified or has
// sponsored H-1Bs, typing the same answers into every form (and the risk of
// a wrong answer on work authorization or sponsorship), and losing track of
// where you applied.
//
// The job board is made up (screens/extension-browser.tsx), and so are
// Corvane Systems and the other employers in the list. Google's E-Verify
// state and FY2026 H-1B approvals are real (USCIS, filer GOOGLE LLC, the same
// records the homepage film uses); everything about Aisha is example data.
// What the extension shows and says is copied from the extension itself
// (Dashboard origin/main, extension/ at manifest 1.16.0).
import { animate, motion } from "framer-motion";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ClipboardCheck, Ghost, Landmark, ShieldCheck } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import {
  ApplyConfirm, Banner, ChromeWindow, EasyApplyModal, FIELD_COUNT, JobBoard, NeedsYou, PinnedHeader, PostTop, Toast,
  type Fact, type Fit, type Posting, type Signals,
} from "../screens/extension-browser";

// ── Data ───────────────────────────────────────────────────────────────────
const CORVANE: Posting = {
  id: "corvane", company: "Corvane Systems", role: "Software Engineer I", location: "Austin, TX", workplace: "Hybrid",
  posted: "Reposted 3 months ago", applicants: "Over 100 applicants",
  facts: [{ tone: "muted", text: "No E-Verify" }, { tone: "muted", text: "No H-1B record" }],
};
const GOOGLE: Posting = {
  id: "google", company: "Google", role: "Software Engineer, New Grad", location: "Mountain View, CA", workplace: "On-site",
  posted: "2 days ago",
  facts: [{ tone: "good", text: "E-Verified" }, { tone: "good", text: "H-1B 6163" }],
};
const LIST: Posting[] = [
  CORVANE,
  GOOGLE,
  { id: "northwind", company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", workplace: "Hybrid", posted: "1 week ago", facts: [{ tone: "good", text: "E-Verified" }, { tone: "good", text: "H-1B 41" }] },
  { id: "parcel", company: "Parcel & Co", role: "Backend Engineer", location: "United States", workplace: "Remote", posted: "3 weeks ago", facts: [{ tone: "bad", text: "E-Verify ended" }, { tone: "muted", text: "No H-1B record" }] },
  { id: "lumen", company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", workplace: "On-site", posted: "5 days ago", facts: [{ tone: "good", text: "E-Verified" }, { tone: "good", text: "H-1B 17" }] },
];

/** The sentence the posting buries, and so the one the banner quotes. */
const NO_SPONSOR = "Corvane does not offer visa sponsorship for this role, now or in the future.";

// What the extension's /api/extension/job-fit and job-signals answers would
// be for these posts (lib/jobs/fit.ts, lib/jobs/posting-signals.ts): the
// skills each post names against Aisha's resume, the flags quoted from the
// post, and the ghost-job reading of "Reposted 3 months ago".
const CORVANE_FIT: Fit = { score: 40, matched: ["Java", "SQL"], missing: ["Spring Boot", "AWS", "Kubernetes"] };
const CORVANE_FACTS: Fact[] = [
  { tone: "muted", text: "Not found in E-Verify" },
  { tone: "muted", text: "No H-1B record found" },
  { tone: "bad", text: "Says no visa sponsorship", cam: "nospons", tip: `The posting says: ${NO_SPONSOR}` },
  { tone: "muted", text: "3+ years asked" },
];
const CORVANE_SIGNALS: Signals = {
  risk: "high", odds: "Reply rate: not enough data yet",
  list: [
    { sev: "warn", text: "Reposted. The role was listed before and is back, so it may be hard to fill or not actively hiring." },
    { sev: "warn", text: "Posted 3 months ago. Most roles that are really hiring fill or close within a month." },
  ],
};
const GOOGLE_FIT: Fit = { score: 71, matched: ["Python", "Java", "SQL", "Linux", "Distributed Systems"], missing: ["C++", "Kubernetes"] };
const GOOGLE_FACTS: Fact[] = [
  { tone: "good", text: "E-Verified", cam: "gev" },
  // banner.js prints the USCIS count as is, with the fiscal year as USCIS labels it.
  { tone: "good", text: "H-1B: 6163 approved in 2026", cam: "gh1b" },
];
const GOOGLE_SIGNALS: Signals = { risk: "low", odds: "Reply rate: not enough data yet", list: [{ sev: "good", text: "Posted 2 days ago. You are early." }] };

const URL_CORVANE = { host: "jobboard.example", path: "/jobs/view/4102887" };
const URL_GOOGLE = { host: "jobboard.example", path: "/jobs/view/4109352" };
const TAB_CORVANE = "Software Engineer I | Corvane Systems | jobboard";
const TAB_GOOGLE = "Software Engineer, New Grad | Google | jobboard";

// ── Screens ────────────────────────────────────────────────────────────────
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 text-[14px] leading-[1.6] text-[#c4c7c5]">{children}</p>;
const H = ({ children }: { children: ReactNode }) => <p className="mt-6 text-[15px] font-semibold text-[#f1f3f4]">{children}</p>;
const Li = ({ children }: { children: ReactNode }) => <li className="mt-1.5 text-[14px] leading-[1.55] text-[#c4c7c5]">{children}</li>;

/** The whole Corvane description, the way a long post reads. */
function CorvaneDescription({ highlight }: { highlight: boolean }) {
  return (
    <>
      <p className="text-[18px] font-semibold text-[#f1f3f4]">About the job</p>
      <P>Corvane Systems builds routing and dispatch software for freight carriers across North America. Our platform plans deliveries for thousands of trucks, and our engineering team is growing.</P>
      <P>You will join the Dispatch team, which owns the services that assign loads to drivers, price each route and keep carriers updated in real time. We work in small groups with a product manager and a designer, and we ship every week.</P>
      <H>What you will do</H>
      <ul className="list-disc pl-5">
        <Li>Build and maintain backend services in Java and Spring Boot.</Li>
        <Li>Design SQL schemas and write the queries behind our dispatch tools.</Li>
        <Li>Ship features to AWS, with deployments on Kubernetes.</Li>
        <Li>Join code reviews, on-call rotations and sprint planning.</Li>
        <Li>Work with support to find and fix issues carriers report.</Li>
      </ul>
      <H>What we are looking for</H>
      <ul className="list-disc pl-5">
        <Li>A degree in computer science or a related field.</Li>
        <Li>3+ years of professional experience building backend services.</Li>
        <Li>Strong Java and SQL. Spring Boot, AWS and Kubernetes are a plus.</Li>
        <Li>Clear written communication and a habit of testing your work.</Li>
      </ul>
      <H>Benefits</H>
      <ul className="list-disc pl-5">
        <Li>Medical, dental and vision coverage from day one.</Li>
        <Li>401(k) with a company match, and a yearly learning budget.</Li>
        <Li>Hybrid schedule: three days a week in our Austin office.</Li>
      </ul>
      <H>How we hire</H>
      <P>A short call with a recruiter, a take-home exercise, then a half day with the team. We aim to give you an answer within two weeks of your last interview.</P>
      <P>Corvane Systems is an equal opportunity employer. We welcome applicants of every background.</P>
      <p className="mt-3 text-[14px] leading-[1.6] text-[#c4c7c5]">
        <span data-cam="buried" className={highlight ? "rounded-[2px] bg-[rgba(138,180,248,0.38)] text-[#f1f3f4] transition-colors duration-300" : "transition-colors duration-300"}>{NO_SPONSOR}</span>
      </p>
      <span className="mt-4 inline-block text-[14px] font-semibold text-[#9aa0a6]">Show less</span>
      <div className="mt-6 rounded-lg border border-white/[0.08] p-4">
        <p className="text-[15px] font-semibold text-[#f1f3f4]">About the company</p>
        <p className="mt-1 text-[13px] text-[#9aa0a6]">Corvane Systems · Software development · 201 to 500 employees</p>
        <p className="mt-2 text-[13.5px] leading-[1.55] text-[#c4c7c5]">Routing and dispatch software for freight carriers.</p>
      </div>
    </>
  );
}

const S1 = { scroll: 600, scrollFor: 2.4, mark: 3200 };
function FinePrintScreen({ t, live }: ScreenProps) {
  // The post is laid out scrolled to its end (what the camera measures); while
  // the film plays it starts near the top and scrolls down to there.
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!live || !el?.parentElement) return;
    const d = Math.max(0, el.offsetHeight - el.parentElement.offsetHeight);
    el.style.transform = `translateY(${d}px)`;
    const c = animate(el, { y: [d, 0] }, { delay: S1.scroll / 1000, duration: S1.scrollFor, ease: [0.45, 0, 0.2, 1] });
    return () => c.stop();
  }, [live]);
  const pane = (
    <div className="flex h-full flex-col">
      <PinnedHeader p={CORVANE} />
      <div data-cam="desc" className="relative min-h-0 flex-1 overflow-hidden">
        <div ref={ref} className="absolute inset-x-0 bottom-0 px-6 pb-6">
          <CorvaneDescription highlight={!live || t >= S1.mark} />
        </div>
      </div>
    </div>
  );
  return <ChromeWindow tab={TAB_CORVANE} url={URL_CORVANE}><JobBoard list={LIST} open="corvane" pane={pane} live={live} /></ChromeWindow>;
}

const S2 = { load: 500, signals: 1000, tip: [2700, 3700] as const, next: 9300 };
function FlagScreen({ t, live }: ScreenProps) {
  const pane = (
    <div className="flex h-full flex-col">
      {/* Scrolled just past the top card, so the banner sits under the pinned header. */}
      <PinnedHeader p={CORVANE} />
      <div className="min-h-0 flex-1 overflow-hidden px-6">
      <div className="-mt-[150px]"><PostTop p={CORVANE} cam="ctop" /></div>
      <Banner live={live} loaded={!live || t >= S2.load} fit={CORVANE_FIT} facts={CORVANE_FACTS} signals={!live || t >= S2.signals ? CORVANE_SIGNALS : null}
        tipOn={live && t >= S2.tip[0] && t < S2.tip[1] ? "nospons" : undefined} />
      <p className="text-[18px] font-semibold text-[#f1f3f4]">About the job</p>
      <P>Corvane Systems builds routing and dispatch software for freight carriers across North America.</P>
      </div>
    </div>
  );
  return <ChromeWindow tab={TAB_CORVANE} url={URL_CORVANE}><JobBoard list={LIST} open="corvane" pane={pane} live={live} /></ChromeWindow>;
}

function GooglePane({ t, live, load, apply, tracked }: ScreenProps & { load: number; apply: "idle" | "filling" | "done"; tracked: boolean }) {
  const loaded = !live || t >= load;
  return (
    <div className="h-full px-6 py-5">
      <PostTop p={GOOGLE} cam="gtop" />
      <Banner live={live} loaded={loaded} fit={GOOGLE_FIT} facts={GOOGLE_FACTS} signals={loaded ? GOOGLE_SIGNALS : null} apply={apply} tracked={tracked} />
      <p className="text-[18px] font-semibold text-[#f1f3f4]">About the job</p>
      <P>Join a team building the systems behind products used by billions of people. You will write and test production code in Python, Java or C++.</P>
    </div>
  );
}

const S3 = { load: 2300, save: 9700, apply: 11600 };
function CheckScreen({ t, live }: ScreenProps) {
  const saved = !live || t >= S3.save + 250;
  return (
    <ChromeWindow tab={TAB_GOOGLE} url={URL_GOOGLE}>
      <JobBoard list={LIST} open="google" chips={saved ? { google: "saved" } : {}} live={live}
        pane={<GooglePane t={t} live={live} load={S3.load} apply="idle" tracked={saved} />}
        overlay={<Toast live={live} show={!live || t >= S3.save + 400} msg="Saved to your job tracker" sub={`${GOOGLE.role} at ${GOOGLE.company}`} link="Open tracker" />} />
    </ChromeWindow>
  );
}

const S4 = { fill: 1300, step: 450, flag: 3800, a1: 8700, a2: 9500, submit: 10800 };
function AutofillScreen({ t, live }: ScreenProps) {
  const filled = live ? Math.max(0, Math.min(FIELD_COUNT, Math.floor((t - S4.fill) / S4.step) + 1)) : FIELD_COUNT;
  const flagged = !live || t >= S4.flag;
  const answers: [string | null, string | null] = [!live || t >= S4.a1 ? "Yes" : null, !live || t >= S4.a2 ? "Yes" : null];
  return (
    <ChromeWindow tab={TAB_GOOGLE} url={URL_GOOGLE}>
      <JobBoard list={LIST} open="google" chips={{ google: "saved" }} live={live}
        pane={<GooglePane t={Number.POSITIVE_INFINITY} live={false} load={0} apply={flagged ? "done" : "filling"} tracked />}
        overlay={<>
          <EasyApplyModal company={GOOGLE.company} s={{ filled, flagged, answers }} live={live} />
          <NeedsYou live={live} show={flagged} items={["Work authorization", "Visa sponsorship"]} />
        </>} />
    </ChromeWindow>
  );
}

const S5 = { ask: 700, yes: 3300 };
function ConfirmScreen({ t, live }: ScreenProps) {
  const yes = !live || t >= S5.yes + 150;
  return (
    <ChromeWindow tab={TAB_GOOGLE} url={URL_GOOGLE}>
      <JobBoard list={LIST} open="google" chips={{ google: yes ? "applied" : "saved" }} live={live}
        pane={<GooglePane t={Number.POSITIVE_INFINITY} live={false} load={0} apply="done" tracked />}
        overlay={<>
          <ApplyConfirm live={live} open={live && t >= S5.ask && !yes} role={GOOGLE.role} company={GOOGLE.company} />
          <Toast live={live} show={yes} msg="Marked as Applied and added to tracker" />
        </>} />
    </ChromeWindow>
  );
}

const G_JOB: Job = {
  company: "Google", role: "Software Engineer, New Grad", location: "Mountain View, CA", type: "Onsite", when: "Today",
  everify: "verified", h1b: { count: 6163, year: "FY2026" }, status: "Applied", source: "jobboard",
};
const OTHERS: Job[] = [
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "4 days ago", everify: "verified", status: "Applied", source: "jobboard" },
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "3 days ago", everify: "verified", status: "Wishlist", source: "jobboard" },
  { company: "Parcel & Co", role: "Backend Engineer", location: "Remote", type: "Remote", when: "9 days ago", everify: "ended", status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "8 days ago", status: "Applied", source: "jobboard" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "6 days ago", status: "Applied", source: "jobboard" },
];
function TrackerScreen({ live }: ScreenProps) {
  return (
    <TrackerPage kpis={trackerKpis({ applied: 9, prev: 6, replied: 1, sent: 18, interviews: 0, waiting: 4 })}
      jobs={[G_JOB, ...OTHERS].map(j => (
        <motion.div key={j.company} initial={j === G_JOB && live ? { opacity: 0, scale: 0.96, y: -6 } : false} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}>
          <AppCard job={j} cam={j === G_JOB ? "g" : undefined} highlight={j === G_JOB} />
        </motion.div>
      ))}>
      <Pipeline counts={{ Wishlist: 2, Applied: 18 }} />
    </TrackerPage>
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "fine-print", chapter: "The fine print", ms: 6500,
    captions: [
      { from: 300, to: 3100, text: "A long job post. You read every line of it.", tone: "pain" },
      { from: 3200, to: 6300, text: "The last line: no visa sponsorship.", tone: "pain" },
    ],
    shots: [{ at: 2900, dur: 1000, target: "buried", fill: 0.8, max: 1.9 }],
    lifts: [],
    points: [{ at: 1500, target: "desc", move: 1000, ax: 0.6, ay: 0.45 }, { at: 3150, target: "buried", move: 800, ax: 0.99, ay: 0.7 }],
  },
  {
    id: "flagged", chapter: "Warnings up top", ms: 9500,
    captions: [
      { from: 300, to: 3500, text: "Preciprocal reads the whole post and flags it up top.", tone: "fix" },
      { from: 3600, to: 5900, text: "Reposted, and up for 3 months. Is anyone hiring?", tone: "pain" },
      { from: 6000, to: 9200, text: "Ghost-job signals, before you spend an hour on it.", tone: "fix" },
    ],
    shots: [{ at: 900, dur: 1000, target: "facts", fill: 0.9, max: 1.9 }, { at: 3700, dur: 1000, target: "signals", fill: 0.9, max: 1.8 }, { at: 8500, dur: 800, target: null }],
    lifts: [{ id: "ghost", target: "risk", at: 6000, hold: 1700 }],
    points: [{ at: 2600, target: "nospons", move: 1000, ax: 0.5 }, { at: 4800, target: "risk", move: 900, ax: 0.4 }, { at: 9200, target: "list-google", move: 900, ax: 0.4, click: S2.next }],
  },
  {
    id: "employer", chapter: "Who can hire you", ms: 12000,
    captions: [
      { from: 300, to: 3200, text: "STEM OPT needs an E-Verify employer. Is this one?", tone: "pain" },
      { from: 3300, to: 7400, text: "Its E-Verify status and past H-1B approvals, on the post.", tone: "fix" },
      { from: 7500, to: 9500, text: "Plus the skills it asks for that are on your resume.", tone: "fix" },
      { from: 9600, to: 11900, text: "Save it to your tracker in one click.", tone: "fix" },
    ],
    shots: [
      { at: 500, dur: 900, target: "gtop", fill: 0.8, max: 1.6 },
      { at: 2900, dur: 1000, target: "facts", fill: 0.9, max: 1.9 },
      { at: 7600, dur: 900, target: "fit", fill: 0.9, max: 1.7 },
      { at: 9700, dur: 900, target: "toast", fill: 0.4, max: 1.5 },
    ],
    lifts: [{ id: "h1b", target: "gh1b", at: 4300, hold: 1900 }],
    points: [
      { at: 3900, target: "gh1b", move: 900, ax: 0.4 },
      { at: 8300, target: "fit", move: 900, ax: 0.75, ay: 0.7 },
      { at: 9600, target: "track", move: 800, click: S3.save },
      { at: 11500, target: "autoapply", move: 1000, click: S3.apply },
    ],
  },
  {
    id: "autofill", chapter: "Autofill", ms: 11000,
    captions: [
      { from: 300, to: 3500, text: "Name, email, phone: typed again for every application.", tone: "pain" },
      { from: 3600, to: 7700, text: "Filled from your profile. Sponsorship questions are left to you.", tone: "fix" },
      { from: 7800, to: 10700, text: "The same on Greenhouse, Lever, Workday and more.", tone: "fix" },
    ],
    shots: [{ at: 500, dur: 900, target: "modal", fill: 0.94, max: 1.25 }, { at: 3700, dur: 900, target: "questions", fill: 0.85, max: 1.8 }, { at: 7900, dur: 900, target: "lower", fill: 0.9, max: 1.6 }],
    lifts: [{ id: "autofill", target: "needsyou", at: 5100, hold: 1700 }],
    points: [
      { at: 8600, target: "q0yes", move: 900, ax: 0.15, click: S4.a1 },
      { at: 9400, target: "q1yes", move: 600, ax: 0.15, click: S4.a2 },
      { at: 10700, target: "submit", move: 900, click: S4.submit },
    ],
  },
  {
    id: "applied", chapter: "Did you apply?", ms: 7500,
    captions: [
      { from: 300, to: 3300, text: "Ten tabs later: which ones did you actually send?", tone: "pain" },
      { from: 3400, to: 7100, text: "One click, and it goes in your Job Tracker as Applied.", tone: "fix" },
    ],
    shots: [{ at: 800, dur: 900, target: "confirm", fill: 0.62, max: 1.7 }, { at: 3700, dur: 900, target: "toast", fill: 0.4, max: 1.5 }, { at: 5300, dur: 900, target: "list-google", fill: 0.8, max: 1.9 }],
    lifts: [],
    points: [{ at: 3100, target: "yes", move: 1100, click: S5.yes }, { at: 5900, target: "list-google", move: 900, ax: 0.55, ay: 0.3 }],
  },
  {
    id: "tracker", chapter: "Your tracker", ms: 7000,
    captions: [{ from: 400, to: 6300, text: "Every job you save or apply to, with its E-Verify and H-1B record.", tone: "fix" }],
    shots: [{ at: 700, dur: 1000, target: "gcard", fill: 0.8, max: 1.9 }, { at: 5700, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 2300, target: "geverify", move: 1000, ax: 0.4 }, { at: 3800, target: "gh1b", move: 700, ax: 0.4 }],
    cursorOut: 6200,
  },
];

function Lift(id: string) {
  if (id === "ghost") return (
    <>
      <Eyebrow icon={Ghost} tone="bad">{CORVANE.company} · {CORVANE.role}</Eyebrow>
      <Big className="mt-4 text-[30px] text-rose-300 sm:text-[44px]">Likely a ghost job</Big>
      <Line>Reposted, and first listed 3 months ago.</Line>
      <Facts items={[["Reposted", "Yes"], ["Posted", "3 months ago"], ["Reply rate", "Not enough data"]]} />
    </>
  );
  if (id === "h1b") return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Eyebrow icon={Landmark}>Google · public records</Eyebrow>
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300"><ShieldCheck size={12} />E-Verified</span>
      </div>
      <Big className="mt-4 text-sky-300">6,163 <Unit>H-1B approvals</Unit></Big>
      <Line>In FY2026. And enrolled in E-Verify, which a STEM OPT extension needs.</Line>
      <p className="mt-3 text-[11px] leading-snug text-[#8a8f98] sm:text-[12.5px]">Past sponsorship, not a promise for this role. Source: USCIS and E-Verify records.</p>
    </>
  );
  return (
    <>
      <Eyebrow icon={ClipboardCheck} tone="warn">Autofill · {GOOGLE.company} application</Eyebrow>
      <Big className="mt-4">2 <Unit>questions left for you</Unit></Big>
      <Line>Work authorization and visa sponsorship are never guessed.</Line>
      <Facts items={[["Filled from profile", `${FIELD_COUNT} fields`], ["Left for you", "2 questions"], ["Outlined in", "Amber"]]} />
    </>
  );
}

const CHROME_EXTENSION_FILM: FilmDef = {
  id: "chrome-extension",
  label: "A short film of the Preciprocal Chrome extension with example data: a job post that hides 'no visa sponsorship' in its last line gets the warning and a ghost-job signal at the top, another post shows the employer's E-Verify and H-1B record and which of its skills are on the resume, autofill fills the application but leaves work authorization and sponsorship for the student to answer, and the job lands in the Job Tracker as Applied.",
  scenes: SCENES,
  screens: [
    { Screen: FinePrintScreen, nav: "extension", frame: "bare" },
    { Screen: FlagScreen, nav: "extension", frame: "bare" },
    { Screen: CheckScreen, nav: "extension", frame: "bare" },
    { Screen: AutofillScreen, nav: "extension", frame: "bare" },
    { Screen: ConfirmScreen, nav: "extension", frame: "bare" },
    { Screen: TrackerScreen, nav: "tracker" },
  ],
  still: 2,
  lift: Lift,
  end: {
    headline: <>Know who can hire you <Accent>before you apply.</Accent></>,
    note: "Free for Chrome. Works with your Preciprocal account.",
  },
};
export default CHROME_EXTENSION_FILM;
