"use client";
// The Find Contacts film. Aisha (a new grad on OPT) applied to a job nine
// days ago and heard nothing, with no idea who to write to. Find Contacts on
// the tracker card looks up the recruiters at the company, drafts a note for
// the role, saves the person to Contacts, and logging the email sets the
// follow-up that turns up on the Overview a week later. Screens copy the
// Dashboard (screens/tracker, screens/contacts, screens/overview). The
// company, its people and their addresses are made up (".example" domain).
import { BellRing, Mail } from "lucide-react";
import { Accent, Big, Eyebrow, Facts, Line, Unit } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef, ScreenProps } from "../types";
import { AppCard, Pipeline, TrackerPage, trackerKpis, type Job } from "../screens/tracker";
import { Greeting, KpiStrip, PipelineAndUpNext, Stack, UP_NEXT_ICONS, WorkAuthorization, overviewKpis, type Visa } from "../screens/overview";
import { typed } from "../screens/career-tools";
import { ContactDrawer, ContactsPage, FindContactsSheet, Shell, contactKpis, type ContactRow, type DrawerContact, type FoundContact } from "../screens/contacts";

// ── Data ───────────────────────────────────────────────────────────────────
const COMPANY = "Brightline Labs";
const ROLE = "Backend Engineer";
const DOMAIN = "brightlinelabs.example";

const BRIGHTLINE: Job = { company: COMPANY, role: ROLE, location: "Remote", type: "Remote", when: "9 days ago", status: "Applied", source: "LinkedIn", notes: "No reply yet." };
const JOBS: Job[] = [
  { company: "Lumen Robotics", role: "Platform Engineer", location: "Pittsburgh, PA", type: "Onsite", when: "3 days ago", status: "Wishlist", source: "Referral" },
  { company: "Atlas Finance", role: "Junior Developer", location: "New York, NY", type: "Hybrid", when: "6 days ago", status: "Applied", source: "LinkedIn" },
  BRIGHTLINE,
  { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "10 days ago", status: "Applied", source: "Company site", notes: "No reply yet." },
  { company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", status: "Applied", source: "Indeed", notes: "No reply yet." },
  { company: "Cedar Mobile", role: "Software Engineer, New Grad", location: "Seattle, WA", type: "Onsite", when: "13 days ago", status: "Applied", source: "LinkedIn" },
];

const NOTE = "Hi Maya,\n\nI applied for the Backend Engineer role on Nov 22. I just finished an M.S. in Computer Science, where I built a Java REST API for three services with tests and a SQL schema.\n\nCould you tell me more about the team, or point me to the right person?\n\nThanks,\nAisha";
const PEOPLE: FoundContact[] = [
  { email: `maya.ortiz@${DOMAIN}`, firstName: "Maya", lastName: "Ortiz", fullName: "Maya Ortiz", position: "Technical Recruiter", department: "", confidence: 94, linkedin: true, note: NOTE },
  { email: `ben.carter@${DOMAIN}`, firstName: "Ben", lastName: "Carter", fullName: "Ben Carter", position: "Talent Acquisition Partner", department: "", confidence: 88, linkedin: false, note: NOTE },
];

const VISA: Visa = { months: 6, days: 6, daysLeft: 188, start: "Jun 15, 2026", ends: "Jun 14, 2027", todayPct: 48, unemploymentLeft: 22, unemploymentTotal: 90 };

// ── Screens ────────────────────────────────────────────────────────────────
function TrackerScreen() {
  return (
    <TrackerPage kpis={trackerKpis({ applied: 6, prev: 9, replied: 1, sent: 31, interviews: 0, waiting: 9 })}
      jobs={JOBS.map(j => <AppCard key={j.company} job={j} cam={j === BRIGHTLINE ? "b" : undefined} highlight={j === BRIGHTLINE} />)}>
      <Pipeline counts={{ Wishlist: 3, Applied: 31 }} />
    </TrackerPage>
  );
}

const SEARCH = { click: 2600, done: 4300 };
function SearchScreen({ t, live }: ScreenProps) {
  const state = !live || t >= SEARCH.done ? "done" : t >= SEARCH.click + 100 ? "loading" : "intro";
  return (
    <Shell nav="tracker" overlay={<FindContactsSheet company={COMPANY} jobTitle={ROLE} domain={DOMAIN} state={state} people={PEOPLE} searchesLeft={9} live={live} />}>
      <TrackerScreen />
    </Shell>
  );
}

const NOTE_AT = { scroll: 300, save: 7100, open: 8400 };
export const NOTE_SCROLL = 112;
function NoteScreen({ t, live }: ScreenProps) {
  const saved = !live || t >= NOTE_AT.save + 100;
  return (
    <Shell nav="tracker" overlay={
      <FindContactsSheet company={COMPANY} jobTitle={ROLE} domain={DOMAIN} state="done" people={PEOPLE} saved={saved} searchesLeft={8} live={live} enter={false}
        noteScroll={!live || t >= NOTE_AT.scroll ? NOTE_SCROLL : 0} />
    }>
      <TrackerScreen />
    </Shell>
  );
}

const LOG = { row: 1400, scroll: 1700, type: 2800, typeMs: 1500, press: 5200, close: 9400 };
const SUMMARY = "Sent the drafted note about the Backend Engineer role.";
const OTHERS: ContactRow[] = [
  { name: "Lena Brooks", role: "Software Engineer", company: "Atlas Finance", relationship: "Alumni", status: "contacted", last: "3 days ago", next: { text: "In 2 weeks" } },
  { name: "Omar Haddad", role: "Engineering Manager", company: "Lumen Robotics", relationship: "Hiring manager", status: "replied", last: "1 week ago", next: { text: "Not set", tone: "none" } },
  { name: "Grace Kim", role: "Talent Partner", company: "Northwind Health", relationship: "Recruiter", status: "contacted", last: "6 days ago", next: { text: "In 2 weeks" } },
];
function ContactsScreen({ t, live }: ScreenProps) {
  const logged = !live || t >= LOG.press + 120;
  const open = !live || (t >= LOG.row + 100 && t < LOG.close + 80);
  const typing = live && t >= LOG.type - 300 && !logged;
  const maya: ContactRow = logged
    ? { name: "Maya Ortiz", role: "Technical Recruiter", company: COMPANY, relationship: "Recruiter", status: "contacted", last: "Today", next: { text: "In 1 week" } }
    : { name: "Maya Ortiz", role: "Technical Recruiter", company: COMPANY, relationship: "Recruiter", status: "to_contact", last: "Never", next: { text: "Not set", tone: "none" } };
  const c: DrawerContact = {
    name: "Maya Ortiz", role: "Technical Recruiter", company: COMPANY, email: PEOPLE[0].email, linkedin: true, relationship: "Recruiter",
    status: logged ? "contacted" : "to_contact", last: logged ? "Today" : "Never", source: "From Find Contacts", application: true,
    followUp: logged ? { text: "In 1 week", date: "Dec 8" } : null,
    timeline: logged ? [{ type: "Email", date: "Dec 1", summary: SUMMARY }] : [],
  };
  const summary = logged ? "" : live ? typed(SUMMARY, t, LOG.type, LOG.typeMs) : "";
  return (
    <Shell nav="contacts" overlay={<ContactDrawer c={c} summary={summary} focus={typing} open={open} scroll={!live || t >= LOG.scroll ? 150 : 0} live={live} />}>
      <ContactsPage rows={[maya, ...OTHERS]} highlight="Maya Ortiz"
        kpis={contactKpis({ due: 0, overdue: 0, waiting: 1, reached: logged ? 4 : 3, replied: 1, meetings: 0, referrals: 0 })} />
    </Shell>
  );
}

function OverviewScreen({ live }: ScreenProps) {
  return (
    <Stack>
      <Greeting date="Tuesday, December 8" name="Aisha" summary="5 applications this week" />
      <KpiStrip cam="kpis" items={overviewKpis({ applied: 5, prev: 6, inProgress: 31, interviewing: 0, interviews: 0, followUps: 1 })} />
      <WorkAuthorization v={VISA} live={live} />
      <PipelineAndUpNext
        stages={[{ label: "Saved", n: 3, cls: "bg-slate-500/70" }, { label: "Applied", n: 31, cls: "bg-blue-500/80" }, { label: "Interviewing", n: 0, cls: "bg-indigo-500/90" }, { label: "Offers", n: 0, cls: "bg-emerald-500/90" }]}
        rates={{ response: "3%", interview: "0%" }} weeks={[3, 5, 4, 6, 7, 9, 6, 5]}
        rows={[
          { icon: UP_NEXT_ICONS.BellRing, tone: "amber", title: "1 follow-up due", sub: "Contacts waiting to hear from you" },
          { icon: UP_NEXT_ICONS.MailQuestion, tone: "slate", title: "Follow up on 9 applications", sub: "Sent over a week ago with no reply, oldest Cedar Mobile" },
          { icon: UP_NEXT_ICONS.Bookmark, tone: "slate", title: "3 saved jobs to apply to", sub: "Tailor your resume and apply in a few minutes" },
        ]} />
    </Stack>
  );
}

// ── Story ──────────────────────────────────────────────────────────────────
const SCENES: Scene[] = [
  {
    id: "silence", chapter: "No reply", ms: 7900,
    captions: [
      { from: 300, to: 3800, text: "Applied 9 days ago. No reply, and no one to ask.", tone: "pain" },
      { from: 3900, to: 7000, text: "Find Contacts shows who to write to.", tone: "fix" },
    ],
    shots: [{ at: 800, dur: 1000, target: "bcard", fill: 0.8, max: 1.9 }, { at: 6300, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 4600, target: "bcontacts", move: 1100, ax: 0.4 }, { at: 7300, target: "bcontacts", move: 400, ax: 0.45, click: 7400 }],
    navAt: 7400,
  },
  {
    id: "people", chapter: "The right people", ms: 9400,
    captions: [
      { from: 300, to: 4200, text: "It looks up recruiters and hiring managers first.", tone: "fix" },
      { from: 4300, to: 8500, text: "Each with a public work email, and how sure the source is.", tone: "fix" },
    ],
    shots: [{ at: 600, dur: 900, target: "intro-list", fill: 0.8, max: 1.6 }, { at: 2000, dur: 800, target: null }, { at: 4500, dur: 900, target: "contact-box", fill: 0.82, max: 1.9 }, { at: 8300, dur: 900, target: null }],
    lifts: [{ id: "email", target: "email", at: 5400, hold: 1800 }],
    points: [{ at: 2500, target: "find", move: 1100, click: SEARCH.click }, { at: 5100, target: "sure", move: 900 }, { at: 9100, target: "note", move: 900, ax: 0.4, ay: 0.3 }],
  },
  {
    id: "note", chapter: "What to say", ms: 8900,
    captions: [
      { from: 300, to: 3000, text: "And what do you say to a recruiter?", tone: "pain" },
      { from: 3100, to: 6900, text: "A note drafted for the role. Edit it, send it from your own email.", tone: "fix" },
    ],
    shots: [{ at: 1200, dur: 1000, target: "message", fill: 0.86, max: 1.7 }, { at: 4600, dur: 900, target: "send", fill: 0.8, max: 1.7 }, { at: 6500, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 5300, target: "send", move: 1000, ax: 0.25 }, { at: 7000, target: "save", move: 900, click: NOTE_AT.save }, { at: 8300, target: "save", move: 500, ax: 0.4, click: NOTE_AT.open }],
    navAt: NOTE_AT.open,
  },
  {
    id: "log", chapter: "Follow up on time", ms: 10800,
    captions: [
      { from: 300, to: 3300, text: "Then a week goes by, and you forget to follow up.", tone: "pain" },
      { from: 3400, to: 8800, text: "Log the email, and a follow-up is set for a week later.", tone: "fix" },
    ],
    shots: [{ at: 2600, dur: 900, target: "log", fill: 0.85, max: 1.6 }, { at: 5500, dur: 900, target: "followup", fill: 0.85, max: 1.8 }, { at: 8700, dur: 900, target: null }],
    lifts: [{ id: "followup", target: "followup", at: 6000, hold: 1700 }],
    points: [
      { at: 1300, target: "row", move: 1000, ax: 0.12, click: LOG.row },
      { at: 2700, target: "summary", move: 900, ax: 0.3, click: 2750 },
      { at: 5100, target: "logbtn", move: 900, click: LOG.press },
      { at: 9300, target: "drawer-close", move: 800, click: LOG.close },
      { at: 10200, target: "nav-overview", move: 800, ax: 0.4, click: 10300 },
    ],
    navAt: 10300,
  },
  {
    id: "reminder", chapter: "The reminder", ms: 7600,
    captions: [
      { from: 300, to: 3000, text: "A week later, still no reply.", tone: "pain" },
      { from: 3100, to: 6800, text: "Your Overview shows who is due a follow-up today.", tone: "fix" },
    ],
    shots: [{ at: 700, dur: 1000, target: "kpis", fill: 0.92, max: 1.5 }, { at: 3300, dur: 1000, target: "upnext", fill: 0.85, max: 1.8 }, { at: 6300, dur: 900, target: null }],
    lifts: [],
    points: [{ at: 4300, target: "upnext", move: 1000, ax: 0.5, ay: 0.22 }],
    cursorOut: 6800,
  },
];

function Lift(id: string) {
  if (id === "email") return (
    <>
      <Eyebrow icon={Mail}>Maya Ortiz · Technical Recruiter</Eyebrow>
      <Big className="mt-4">{PEOPLE[0].confidence}%<Unit> sure</Unit></Big>
      <Line>{PEOPLE[0].email}</Line>
      <Facts items={[["Role", "Recruiter"], ["People found", String(PEOPLE.length)], ["Note", "Drafted for you"]]} />
    </>
  );
  return (
    <>
      <Eyebrow icon={BellRing} tone="warn">Follow-up set</Eyebrow>
      <Big className="mt-4 text-amber-300">7<Unit> days</Unit></Big>
      <Line>Maya shows up in Follow-ups due on Dec 8.</Line>
      <Facts items={[["Status", "Contacted"], ["Logged", "Email, Dec 1"], ["Follow up", "Dec 8"]]} />
    </>
  );
}

const FILM: FilmDef = {
  id: "recruiter-contact-finder",
  label: "A short film of Preciprocal's Find Contacts with example data: a student who applied nine days ago with no reply finds the company's recruiters with their work emails, gets a drafted note for the role, saves the recruiter to Contacts, logs the email to set a follow-up, and sees it due on the Overview a week later.",
  scenes: SCENES,
  screens: [
    { Screen: TrackerScreen, nav: "tracker" },
    { Screen: SearchScreen, nav: "tracker", frame: "bare" },
    { Screen: NoteScreen, nav: "tracker", frame: "bare", continues: true },
    { Screen: ContactsScreen, nav: "contacts", frame: "bare" },
    { Screen: OverviewScreen, nav: "overview" },
  ],
  still: 1,
  lift: Lift,
  end: {
    headline: <>Stop waiting on applications. <Accent>Write to the people who hire.</Accent></>,
    note: "Free plan. Students: a month of Pro with a .edu email, no card needed.",
  },
};
export default FILM;
