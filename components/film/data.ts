// The example behind the homepage film: one fictional student (Aisha, a new
// grad on OPT) and the real Dashboard screens she uses. Labels copy the app
// (Dashboard origin/main, checked 2026-12-01). Employer records are real:
// Google's H-1B figures are USCIS's for the filer GOOGLE LLC and its E-Verify
// state is from the E-Verify list, both as served by /api/tools/everify on
// 2026-12-01. Everything about Aisha (dates, scores, the letter) is example
// data, and the film is labelled as such.
import {
  Home, FileText, Pen, Video, Calendar, NotebookPen, Sparkles, Briefcase, Contact, CircleDollarSign, Puzzle,
  type LucideIcon,
} from "lucide-react";

export const STUDENT = { name: "Aisha", initials: "AK", email: "aisha@example.edu" };

export type NavKey = "overview" | "resume" | "cover-letter" | "interviews" | "planner" | "journal" | "career-tools" | "tracker" | "contacts" | "pay" | "extension";

/** The sidebar's Menu group, in the app's order (Jobs is left out: the job feed stays app-only). */
export const NAV: { id: NavKey; label: string; icon: LucideIcon; isNew?: boolean }[] = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "cover-letter", label: "Cover Letter", icon: Pen },
  { id: "interviews", label: "Interviews", icon: Video },
  { id: "planner", label: "Planner", icon: Calendar },
  { id: "journal", label: "Interview Journal", icon: NotebookPen },
  { id: "career-tools", label: "Career Tools", icon: Sparkles },
  { id: "tracker", label: "Job Tracker", icon: Briefcase },
  { id: "contacts", label: "Contacts", icon: Contact, isNew: true },
  { id: "pay", label: "Market Pay", icon: CircleDollarSign, isNew: true },
  { id: "extension", label: "Extension", icon: Puzzle },
];

export type StepId = "overview" | "tracker" | "resume" | "scheduled" | "interview" | "feedback";

/** The screens of the film, in order: the page title and the sidebar item that is lit. Timings live in film.ts. */
export const STEPS: { id: StepId; title: string; nav: NavKey }[] = [
  { id: "overview", title: "Overview", nav: "overview" },
  { id: "tracker", title: "Job Tracker", nav: "tracker" },
  { id: "resume", title: "Resume writer", nav: "resume" },
  { id: "scheduled", title: "Job Tracker", nav: "tracker" },
  { id: "interview", title: "Interview Conference", nav: "interviews" },
  { id: "feedback", title: "Interview feedback", nav: "interviews" },
];

/** Shown before the film starts: the tracker with the employer check. */
export const STILL_STEP = 1;

// ── Overview: the Work authorization card ──────────────────────────────────
export const VISA = {
  headline: "6 months 13 days",
  daysLeft: 195,
  ends: "Jun 14, 2027",
  unemploymentLeft: 52,
  unemploymentTotal: 90,
  /** How far "Today" sits along the OPT segment. */
  todayPct: 47,
  reminder: "If you qualify, the STEM OPT extension can be filed up to 90 days before your OPT ends. Talk to your DSO about timing.",
};

export const HOME_KPIS = [
  { label: "Applied this week", value: 6, sub: "4 the week before" },
  { label: "In progress", value: 9, sub: "2 interviewing" },
  { label: "Interviews, next 7 days", value: 1, sub: "Next Tue, Dec 8" },
  { label: "Follow-ups due", value: 3, sub: "Waiting over a week" },
];

// ── Job Tracker ────────────────────────────────────────────────────────────
export type Status = "Wishlist" | "Applied" | "Phone Screen" | "Technical" | "Final Round" | "Offer";
export const STATUS_COLOR: Record<Status, string> = {
  Wishlist: "#94a3b8", Applied: "#60a5fa", "Phone Screen": "#a78bfa", Technical: "#818cf8", "Final Round": "#fbbf24", Offer: "#34d399",
};

export const JOB = {
  company: "Google", letter: "G", role: "Software Engineer, New Grad", location: "Mountain View, CA", type: "Onsite",
  /** E-Verify state from the E-Verify list (enrolled, open accounts). */
  everify: "E-Verified",
  /** USCIS H-1B Employer Data Hub, filer GOOGLE LLC. */
  h1b: [
    { year: "FY2026", approved: 6163, newHires: 2201, denied: 85 },
    { year: "FY2025", approved: 5552, newHires: 1042, denied: 57 },
    { year: "FY2024", approved: 5364, newHires: 1051, denied: 65 },
  ],
  interview: "Tue, Dec 8 · 10:00 AM",
};

/** The rest of Aisha's tracker. No employer badges on these: only Google's records are shown. */
export const OTHER_JOBS: { company: string; letter: string; role: string; meta: string; status: Status; tint: string }[] = [
  { company: "Northwind Health", letter: "N", role: "Data Engineer I", meta: "Boston, MA · Hybrid · 3 days ago", status: "Applied", tint: "#2dd4bf" },
  { company: "Brightline Labs", letter: "B", role: "Backend Engineer", meta: "Remote · 6 days ago", status: "Phone Screen", tint: "#f472b6" },
  { company: "Parcel & Co", letter: "P", role: "Software Engineer I", meta: "Austin, TX · Onsite · 9 days ago", status: "Applied", tint: "#fb923c" },
  { company: "Lumen Robotics", letter: "L", role: "Platform Engineer", meta: "Pittsburgh, PA · Onsite · 2 weeks ago", status: "Wishlist", tint: "#a3e635" },
  { company: "Atlas Finance", letter: "A", role: "Junior Developer", meta: "New York, NY · Hybrid · 2 weeks ago", status: "Applied", tint: "#38bdf8" },
];

export const TRACKER_KPIS = [
  { label: "Applied this week", value: "6", sub: "4 the week before" },
  { label: "Response rate", value: "22%", sub: "4 of 18 sent got a reply" },
  { label: "Interviews, next 7 days", value: "0", sub: "None scheduled", after: { value: "1", sub: "Next Tue, Dec 8" } },
  { label: "Waiting over a week", value: "3", sub: "Click to see them and follow up" },
];

// ── Resume writer: tailoring to the Google role ────────────────────────────
export const TAILOR = {
  title: "Software Engineer, New Grad",
  jd: "Build and maintain large-scale distributed systems. Experience with Java or Go, data structures and algorithms, REST APIs and SQL. Familiarity with cloud platforms, CI/CD and testing...",
  ats: { before: 64, after: 86 },
  match: { before: 41, after: 78 },
  matched: ["Java", "Distributed systems", "REST APIs", "SQL", "Data structures", "Testing"],
  missing: ["Go", "CI/CD"],
  change: {
    before: "Worked on the backend for a class project.",
    after: "Built a REST API in Java serving 3 services, with unit tests and a SQL schema for 40k records.",
  },
};

// ── Interview Conference ───────────────────────────────────────────────────
/** One of the app's fixed persona sets (lib/config/interview-personas.ts). */
export const PANEL = [
  { name: "Priya Menon", role: "HR Manager", tint: "#f472b6" },
  { name: "Rohan Sharma", role: "Software Engineer Lead", tint: "#818cf8", lead: true },
  { name: "Aditya Nair", role: "Junior Software Engineer", tint: "#38bdf8" },
];

export const TRANSCRIPT = [
  { who: "Rohan Sharma", text: "Walk me through how you'd design a URL shortener that handles a spike in traffic." },
  { who: "You", text: "I'd start with the write path: a key generation service, then a cache in front of the database for reads..." },
  { who: "Rohan Sharma", text: "Good. How would you stop two requests getting the same short key?" },
];

// ── Feedback ───────────────────────────────────────────────────────────────
export const FEEDBACK = {
  score: 82, label: "Very good", kind: "Technical interview · 5 questions", strengths: 4, toWork: 2,
  areas: [
    { name: "Communication Skills", score: 86 },
    { name: "Technical Knowledge", score: 79 },
    { name: "Problem Solving", score: 84 },
    { name: "Cultural Fit", score: 85 },
    { name: "Confidence and Clarity", score: 76 },
  ],
};
