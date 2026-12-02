"use client";
// Find Contacts and the Contacts page as the app renders them (Dashboard
// origin/main): components/job-tracker/FindContactsSheet.tsx,
// components/contacts/SaveToContactsButton.tsx, ContactsView.tsx,
// ContactKpis.tsx, ContactDrawer.tsx and ui.tsx, with labels from
// lib/contacts/model.ts. Both the sheet and the drawer cover the whole app
// window (sidebar included), so these screens bring their own shell and use
// the "bare" frame.
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Check, Copy, ExternalLink, Loader2, Mail, Search, Sparkles, UserSearch, Users, X, UserPlus, Contact as ContactIcon, Plus, Play,
  ChevronDown, List, Columns3, BellRing, Hourglass, MessageSquareReply, Handshake, Pencil, Trash2, Send, BookOpen, CalendarClock, Briefcase,
  CalendarDays, Phone, StickyNote, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, DISPLAY, GLASS, InfoI, PageHeader, Sidebar, TopBar, type NavKey } from "../app-ui";
import { CompanyLogo } from "./tracker";
import { LinkedInIcon, OutlookIcon } from "./career-tools";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

/** lucide's Linkedin outline, which the app uses; this lucide version no longer ships brand icons. */
function Linkedin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" />
    </svg>
  );
}

/** The app window as Film.tsx frames an "app" screen, with room for an overlay over all of it. */
export function Shell({ nav, children, overlay }: { nav: NavKey; children: ReactNode; overlay?: ReactNode }) {
  return (
    <div className="relative h-full w-full">
      <div className="flex h-full w-full">
        <Sidebar active={nav} />
        <div className="flex min-w-0 flex-1 flex-col bg-[#0f1011]">
          <TopBar />
          <div className="relative min-h-0 flex-1 overflow-hidden p-6">{children}</div>
        </div>
      </div>
      {overlay}
    </div>
  );
}

// ── Find Contacts ──────────────────────────────────────────────────────────
export type FoundContact = { email: string; firstName: string; lastName: string; fullName: string; position: string; department: string; confidence: number; linkedin: boolean; note: string };

/** roleLabel() from FindContactsSheet.tsx. */
export function roleLabel(position: string): string {
  const p = position.toLowerCase();
  if (/recruit|talent|\bhr\b|people/.test(p)) return "Recruiter";
  if (/ceo|founder|president|chief exec/.test(p)) return "Founder";
  if (/cto|chief tech|vp of eng|vp eng/.test(p)) return "Engineering lead";
  if (/director|\bvp\b|vice president/.test(p)) return "Director";
  if (/lead|manager|principal|staff|head/.test(p)) return "Hiring manager";
  return "Team member";
}
const initialsOf = (c: FoundContact) => ((c.firstName[0] ?? "") + (c.lastName[0] ?? "")).toUpperCase();

function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex h-5 items-center whitespace-nowrap rounded-md bg-white/[0.04] px-1.5 text-[11px] font-medium text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]">{children}</span>;
}

export type SheetState = "intro" | "loading" | "done";

/**
 * The sheet. Its three states are stacked and only the current one is
 * visible, so every state's targets can be measured on the finished copy.
 * `noteScroll` scrolls the person's column (the note runs below the fold).
 */
export function FindContactsSheet({ company, jobTitle, domain, state, people, active = 0, saved, copied, searchesLeft, noteScroll = 0, open = true, live, enter = live }: {
  company: string; jobTitle: string; domain: string; state: SheetState; people: FoundContact[]; active?: number; saved?: boolean; copied?: boolean;
  searchesLeft: number; noteScroll?: number; open?: boolean; live: boolean;
  /** Slide the sheet in (false when a scene opens on a sheet that is already there). */
  enter?: boolean;
}) {
  const person = people[active];
  const subject = `${jobTitle} role at ${company}`;
  const layer = (s: SheetState) => cn("absolute inset-0", state !== s && "invisible");
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div key="sheet" className="absolute inset-0 z-[100] flex justify-end" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={enter ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
          <motion.aside data-cam="sheet" className="relative flex h-full w-[880px] max-w-full flex-col bg-[#151618] shadow-[0_0_0_1px_rgba(255,255,255,0.08),-24px_0_60px_-16px_rgba(0,0,0,0.8)]"
            initial={enter ? { x: 60, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.45, ease: EASE }}>
            <header className="flex h-[72px] flex-shrink-0 items-center gap-3 border-b border-white/[0.06] px-6">
              <CompanyLogo name={company} />
              <div className="min-w-0 flex-1">
                <h2 className={cn("truncate text-[16px] font-semibold tracking-[-0.01em] text-white", DISPLAY)}>People at {company}</h2>
                <p className="truncate text-[12.5px] text-[#7a7f88]">{jobTitle}</p>
              </div>
              <span className="-mr-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-[#8a8f98]"><X className="h-4 w-4" /></span>
            </header>

            <div className="relative min-h-0 flex-1">
              {/* Intro */}
              <div className={cn(layer("intro"), "overflow-hidden px-6 py-8")}>
                <div className="mx-auto max-w-[460px]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.08]"><Users className="h-5 w-5 text-[#d0d3d8]" /></span>
                  <h3 className={cn("mt-5 text-[20px] font-semibold tracking-[-0.015em] text-white", DISPLAY)}>Reach someone at {company}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#8a8f98]">A short note to the right person is often read before the application pile. We look them up and draft the note; you edit it and send it from your own email.</p>
                  <ul data-cam="intro-list" className="mt-6 space-y-3">
                    {[
                      { icon: Search, t: "Public work emails", d: `Found on ${company}'s domain, each with how sure the source is of the address.` },
                      { icon: UserSearch, t: "The right people first", d: "Recruiters and hiring managers ahead of everyone else." },
                      { icon: Sparkles, t: "A drafted note for each", d: "Written for this role. Read and change it before you send." },
                    ].map(i => (
                      <li key={i.t} className="flex items-start gap-3 rounded-xl bg-white/[0.02] p-3.5 ring-1 ring-inset ring-white/[0.06]">
                        <i.icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#8a8f98]" />
                        <span><span className="block text-[13.5px] font-medium text-white">{i.t}</span><span className="mt-0.5 block text-[12.5px] text-[#7a7f88]">{i.d}</span></span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 space-y-3">
                    <span data-cam="find" className={cn(BTN_PRIMARY, "!h-11 w-full justify-center")}><UserSearch /> Find people at {company}</span>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[12px] text-[#7a7f88]">Uses 1 contact search. {searchesLeft} left this month.</p>
                      <span className="text-[12.5px] text-[#8a8f98]">Use a different domain</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Looking up */}
              <div className={cn(layer("loading"), "overflow-hidden px-6 py-6")}>
                <p className="flex items-center gap-2 text-[13px] text-[#8a8f98]"><Loader2 className="h-4 w-4 animate-spin" /> Looking up people at {company} and drafting notes. This can take a moment.</p>
                <div className="mt-5 space-y-2">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-3 rounded-xl bg-white/[0.02] p-3.5 ring-1 ring-inset ring-white/[0.05]" style={{ opacity: 1 - i * 0.18 }}>
                      <span className="h-9 w-9 animate-pulse rounded-full bg-white/[0.06]" />
                      <span className="flex-1 space-y-2"><span className="block h-3 w-40 animate-pulse rounded bg-white/[0.06]" /><span className="block h-2.5 w-56 max-w-full animate-pulse rounded bg-white/[0.04]" /></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Results */}
              <div className={cn(layer("done"), "flex flex-col")}>
                <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-2.5">
                  <p className="truncate text-[12.5px] text-[#8a8f98]"><span className="font-medium text-white">{people.length} {people.length === 1 ? "person" : "people"}</span> at {domain}</p>
                  <span className="flex-shrink-0 text-[12.5px] text-[#8a8f98]">Wrong company?</span>
                </div>
                <div className="flex min-h-0 flex-1">
                  <ul data-cam="people" className="flex w-[300px] flex-shrink-0 flex-col gap-1 overflow-hidden border-r border-white/[0.06] p-2">
                    {state === "done" && people.map((c, i) => (
                      <motion.li key={c.email} initial={enter ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.12, ease: EASE }}>
                        <span data-cam={`person-${i}`} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", active === i && "bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]")}>
                          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[12px] font-semibold text-white ring-1 ring-inset ring-white/[0.08]">{initialsOf(c)}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-white">{c.fullName}</span>
                            <span className="block truncate text-[12px] text-[#7a7f88]">{c.position}</span>
                          </span>
                          <Chip>{roleLabel(c.position)}</Chip>
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                  {person && (
                    <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
                      <motion.div className="space-y-5 px-6 py-5" initial={false} animate={{ marginTop: -noteScroll }} transition={live ? { duration: 0.9, ease: [0.62, 0, 0.18, 1] } : { duration: 0 }}>
                        <div data-cam="who" className="flex items-start gap-3.5">
                          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[15px] font-semibold text-white ring-1 ring-inset ring-white/[0.08]">{initialsOf(person)}</span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className={cn("text-[17px] font-semibold tracking-[-0.01em] text-white", DISPLAY)}>{person.fullName}</h3>
                              <Chip>{roleLabel(person.position)}</Chip>
                            </div>
                            <p className="mt-0.5 text-[13px] text-[#8a8f98]">{[person.position, person.department].filter(Boolean).join(" · ")}</p>
                          </div>
                        </div>

                        <div data-cam="contact-box" className="divide-y divide-white/[0.06] rounded-xl bg-white/[0.02] ring-1 ring-inset ring-white/[0.07]">
                          <div data-cam="email" className="flex h-12 items-center gap-3 px-3.5">
                            <Mail className="h-4 w-4 flex-shrink-0 text-[#7a7f88]" />
                            <span className="min-w-0 flex-1 truncate text-[13.5px] text-white">{person.email}</span>
                            <span data-cam="sure" className="flex-shrink-0 text-[11.5px] text-[#7a7f88]">{person.confidence}% sure</span>
                            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-[#8a8f98]"><Copy className="h-3.5 w-3.5" /></span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5">
                            {person.linkedin && <span className={cn(BTN_SECONDARY, "!h-8 !text-[12.5px] [&>svg]:!h-3.5 [&>svg]:!w-3.5")}><Linkedin /> LinkedIn</span>}
                            {saved
                              ? <span data-cam="save" className="flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-2 text-xs font-semibold text-emerald-300"><Check className="h-3.5 w-3.5" /> Saved</span>
                              : <span data-cam="save" className="flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200"><UserPlus className="h-3.5 w-3.5" /> Save to contacts</span>}
                          </div>
                        </div>

                        <div data-cam="note" className="overflow-hidden rounded-xl bg-white/[0.02] ring-1 ring-inset ring-white/[0.07]">
                          <div className="flex h-11 items-center justify-between gap-3 border-b border-white/[0.06] px-3.5">
                            <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#d0d3d8]"><Sparkles className="h-3.5 w-3.5 text-[#8a8f98]" /> Your note</span>
                            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#8a8f98]">{copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />} Copy</span>
                          </div>
                          <div className="space-y-3 p-3.5">
                            <div>
                              <span className="mb-1.5 block text-[11.5px] text-[#7a7f88]">Subject</span>
                              <div className="flex h-11 items-center rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-[14px] text-[#f7f8f8]">{subject}</div>
                            </div>
                            <div data-cam="message">
                              <span className="mb-1.5 block text-[11.5px] text-[#7a7f88]">Message</span>
                              <div className="min-h-[200px] whitespace-pre-wrap rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#f7f8f8]">{person.note}</div>
                            </div>
                            <p className="text-[11.5px] text-[#5c6068]">Drafted by AI for this role. Read it, make it yours, then send it from your own email.</p>
                          </div>
                          <div data-cam="send" className="flex flex-row gap-2 border-t border-white/[0.06] px-3.5 py-3">
                            <span className={cn(BTN_PRIMARY, "!h-9 flex-1 justify-center !text-[13px] [&>svg]:!h-3.5 [&>svg]:!w-3.5")}>Open in Gmail <ExternalLink /></span>
                            <span className={cn(BTN_SECONDARY, "!h-9 flex-1 justify-center !text-[13px] [&>svg]:!h-3.5 [&>svg]:!w-3.5")}><Mail /> Open in email app</span>
                          </div>
                        </div>
                      </motion.div>
                    </section>
                  )}
                </div>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Contacts page ──────────────────────────────────────────────────────────
export type ContactStatus = "to_contact" | "contacted" | "replied" | "meeting_set" | "referred" | "closed";
export const STATUS_LABELS: Record<ContactStatus, string> = { to_contact: "To contact", contacted: "Contacted", replied: "Replied", meeting_set: "Meeting set", referred: "Referred", closed: "Closed" };
const STATUS_PILL: Record<ContactStatus, string> = {
  to_contact: "text-[#d0d3d8]", contacted: "text-[#d0d3d8]", replied: "text-[#f7f8f8]", meeting_set: "text-[#f7f8f8]", referred: "text-emerald-200", closed: "text-[#7a7f88]",
};
const STATUS_DOT: Record<ContactStatus, string> = {
  to_contact: "bg-slate-400", contacted: "bg-indigo-400", replied: "bg-sky-400", meeting_set: "bg-amber-300", referred: "bg-emerald-400", closed: "bg-slate-500",
};
export type Relationship = "Recruiter" | "Hiring manager" | "Referral" | "Alumni" | "Peer" | "Other";

export type ContactRow = {
  name: string; role: string; company: string; relationship: Relationship; status: ContactStatus; last: string;
  /** What FollowUpText shows, and how. */
  next: { text: string; tone?: "due" | "overdue" | "none" };
};

function StatusPill({ status }: { status: ContactStatus }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-md bg-white/[0.04] px-2 text-xs font-medium ring-1 ring-inset ring-white/[0.07]", STATUS_PILL[status])}>
      <span className={cn("h-1.5 w-1.5 flex-shrink-0 rounded-full", STATUS_DOT[status])} />{STATUS_LABELS[status]}
    </span>
  );
}

function Avatar({ name, lg }: { name: string; lg?: boolean }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase()).join("");
  return <div className={cn("flex flex-shrink-0 items-center justify-center rounded-full bg-white/[0.06] font-semibold text-[#f7f8f8] ring-1 ring-inset ring-white/[0.08]", lg ? "h-11 w-11 text-sm" : "h-8 w-8 text-xs")}>{initials}</div>;
}

function FollowUpText({ next }: { next: ContactRow["next"] }) {
  if (next.tone === "none") return <span className="text-[13px] text-slate-400">Not set</span>;
  if (next.tone === "overdue") return <span className="whitespace-nowrap text-[13px] font-medium text-red-300">{next.text}</span>;
  if (next.tone === "due") return <span className="whitespace-nowrap text-[13px] font-medium text-amber-300">Due today</span>;
  return <span className="whitespace-nowrap text-[13px] text-slate-300">{next.text}</span>;
}

type CKpi = { icon: LucideIcon; label: string; value: ReactNode; sub: string; tone?: string };
export const contactKpis = (o: { due: number; overdue: number; waiting: number; reached: number; replied: number; meetings: number; referrals: number }): CKpi[] => {
  const rate = o.reached >= 5 ? Math.round((o.replied / o.reached) * 100) : null;
  return [
    { icon: BellRing, label: "Follow-ups due", value: o.due, tone: o.due ? "text-amber-200" : undefined, sub: o.due ? (o.overdue ? `${o.overdue} overdue. Click to see them` : "Due today. Click to see them") : "All caught up" },
    { icon: Hourglass, label: "Waiting on a reply", value: o.waiting, sub: o.waiting ? "Reached 5+ days ago, no reply" : "Nobody waiting" },
    { icon: MessageSquareReply, label: "Reply rate", value: rate !== null ? `${rate}%` : "-", sub: rate !== null ? `${o.replied} of ${o.reached} people reached replied` : `Shown after 5 people reached (${o.reached} so far)` },
    { icon: Handshake, label: "Warm leads", value: o.meetings + o.referrals, tone: o.meetings + o.referrals ? "text-emerald-200" : undefined, sub: `${o.meetings} meeting${o.meetings === 1 ? "" : "s"} set, ${o.referrals} referral${o.referrals === 1 ? "" : "s"}` },
  ];
};

function ContactKpis({ items }: { items: CKpi[] }) {
  return (
    <div data-cam="ckpis" className={cn(GLASS, "grid grid-cols-4 overflow-hidden")}>
      {items.map((k, i) => {
        const I = k.icon;
        return (
          <div key={k.label} className={cn("block border-white/[0.08] p-5 text-left", i > 0 && "border-l")}>
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[12px] text-[#8a8f98]"><I className="h-3.5 w-3.5 text-[#7a7f88]" />{k.label}</p>
              <InfoI />
            </div>
            <p className={cn("mt-2.5 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.02em]", DISPLAY, k.tone ?? "text-white")}>{k.value}</p>
            <p className="mt-1.5 truncate text-[12px] text-[#7a7f88]">{k.sub}</p>
          </div>
        );
      })}
    </div>
  );
}

const SELECT = "flex h-11 w-40 items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-left text-sm text-[#f7f8f8]";

export function ContactsPage({ rows, kpis, highlight, sub = "Everyone you reach out to, and when to follow up" }: { rows: ContactRow[]; kpis: CKpi[]; highlight?: string; sub?: string }) {
  return (
    <div className="space-y-4 pt-4">
      <PageHeader icon={ContactIcon} title="Contacts" sub={sub} crumbs={["Contacts"]}
        actions={<><span className={BTN_SECONDARY}><Play className="!h-3.5 !w-3.5" />See Example</span><span className={BTN_PRIMARY}><Plus />Add contact</span></>} />
      <ContactKpis items={kpis} />
      <div className="flex flex-row gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <div className="flex h-11 items-center rounded-[10px] border border-white/[0.08] bg-white/[0.03] pl-10 text-[14px] text-[#5c6068]">Search name, company, role or email</div>
        </div>
        {["All statuses", "All relationships", "All companies"].map(l => <span key={l} className={SELECT}><span className="truncate">{l}</span><ChevronDown className="h-4 w-4 text-slate-400" /></span>)}
        <span className="inline-flex h-11 items-center justify-center rounded-[10px] border border-white/[0.08] bg-[#0d0e10] px-3.5 text-[14px] font-medium text-[#8a8f98]">Due only</span>
      </div>
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-[13px] text-slate-400">{rows.length} {rows.length === 1 ? "contact" : "contacts"}</p>
        <div className="flex items-center gap-0.5 rounded-full bg-white/[0.035] p-0.5 ring-1 ring-inset ring-white/[0.06]">
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white/[0.1] px-3 text-[12.5px] font-medium text-white"><List className="h-4 w-4" />List</span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-[#8a8f98]"><Columns3 className="h-4 w-4" />Pipeline</span>
        </div>
      </div>
      <div className={cn(GLASS, "overflow-hidden")}>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/[0.06] text-xs font-medium text-slate-400">
              {["Name", "Company", "Relationship", "Status", "Last contact", "Next follow-up"].map(h => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(c => (
              <tr key={c.name} data-cam={c.name === highlight ? "row" : undefined}
                className={cn("border-b border-white/[0.04] transition-colors last:border-0", c.name === highlight && "bg-white/[0.03]", c.next.tone === "due" || c.next.tone === "overdue" ? "shadow-[inset_2px_0_0_0_rgb(252,211,77)]" : "")}>
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={c.name} />
                    <div className="min-w-0">
                      <p className="max-w-[220px] truncate text-[14px] font-medium text-white">{c.name}</p>
                      <p className="max-w-[220px] truncate text-xs text-slate-400">{c.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[13px] text-slate-300"><span className="block max-w-[180px] truncate">{c.company}</span></td>
                <td className="px-4 py-3"><span className="whitespace-nowrap text-[13px] text-slate-300">{c.relationship}</span></td>
                <td className="px-4 py-3"><StatusPill status={c.status} /></td>
                <td className="whitespace-nowrap px-4 py-3 text-[13px] text-slate-300">{c.last}</td>
                <td className="px-4 py-3"><FollowUpText next={c.next} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Contact drawer ─────────────────────────────────────────────────────────
const INTERACTIONS: { label: string; icon: LucideIcon | typeof Linkedin }[] = [
  { label: "Email", icon: Mail }, { label: "LinkedIn", icon: Linkedin }, { label: "Call", icon: Phone }, { label: "Meeting", icon: Users }, { label: "Note", icon: StickyNote },
];
const CHOICE = "inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-[13px] font-medium [&>svg]:h-4 [&>svg]:w-4 [&>svg]:flex-shrink-0";
const CHOICE_OFF = "border-white/[0.08] bg-[#0d0e10] text-[#8a8f98]";
const CHOICE_ON = "border-[rgba(110,121,214,0.40)] bg-[rgba(94,106,210,0.12)] text-white";

function Section({ title, children, action, cam }: { title: string; children: ReactNode; action?: ReactNode; cam?: string }) {
  return (
    <section data-cam={cam} className="border-b border-white/[0.06] px-5 py-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export type DrawerContact = {
  name: string; role: string; company: string; email: string; linkedin: boolean; relationship: Relationship; status: ContactStatus; last: string;
  source: string; application: boolean;
  followUp: { text: string; date?: string } | null;
  timeline: { type: "Email"; date: string; summary: string }[];
};

/** ContactDrawer. `summary` is the log box's text; `focus` shows it being typed in; `scroll` scrolls the drawer's body. */
export function ContactDrawer({ c, summary, focus, open = true, scroll = 0, live }: { c: DrawerContact; summary: string; focus?: boolean; open?: boolean; scroll?: number; live: boolean }) {
  const DATE_FIELD = "flex h-9 items-center gap-2.5 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3 text-[13px]";
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div key="drawer" className="absolute inset-0 z-[90] flex justify-end" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <motion.div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
          <motion.aside data-cam="drawer" className="relative flex h-full w-full max-w-[460px] flex-col border-l border-white/[0.08] bg-[#0f1011] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.07)]"
            initial={live ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            <div className="flex-shrink-0 border-b border-white/[0.06] px-5 pb-4 pt-5">
              <div className="flex items-start gap-3">
                <Avatar name={c.name} lg />
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-[17px] font-semibold leading-tight text-white">{c.name}</h2>
                  <p className="mt-0.5 break-words text-[13px] text-slate-400">{c.role} at {c.company}</p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-1">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400"><Pencil className="h-4 w-4" /></span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400"><Trash2 className="h-4 w-4" /></span>
                  <span data-cam="drawer-close" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400"><X className="h-4 w-4" /></span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex h-9 min-w-0 max-w-full items-center gap-2 rounded-[10px] border border-white/[0.08] bg-[#151618] px-3 text-[13px] font-medium text-slate-200"><OutlookIcon className="h-4 w-4 flex-shrink-0" /><span className="truncate">{c.email}</span></span>
                {c.linkedin && <span className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-white/[0.08] bg-[#151618] px-3 text-[13px] font-medium text-slate-200"><LinkedInIcon className="h-4 w-4" />LinkedIn</span>}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <span className="inline-flex h-9 items-center justify-center gap-2 rounded-[10px] bg-[#f7f8f8] px-3 text-[13px] font-semibold text-[#08090a]"><Send className="h-4 w-4" />Write a message</span>
                <span className="inline-flex h-9 items-center justify-center gap-2 rounded-[10px] border border-white/[0.08] bg-[#151618] px-3 text-[13px] font-medium text-slate-200"><BookOpen className="h-4 w-4" />Templates</span>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <motion.div initial={false} animate={{ marginTop: -scroll }} transition={live ? { duration: 0.9, ease: [0.62, 0, 0.18, 1] } : { duration: 0 }}>
              <Section title="Details" cam="details">
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs text-slate-400">Status</p>
                    <div className="flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-sm text-[#f7f8f8]">
                      <span className="truncate">{STATUS_LABELS[c.status]}</span><ChevronDown className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs text-slate-400">Relationship</p>
                    <p className="flex h-10 items-center text-[14px] text-slate-200">{c.relationship}</p>
                  </div>
                </div>
                <dl className="mt-3 space-y-2 text-[13px]">
                  <div className="flex justify-between gap-3"><dt className="text-slate-400">Last contact</dt><dd className="text-right text-slate-200">{c.last}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-400">Source</dt><dd className="text-right text-slate-200">{c.source}</dd></div>
                  {c.application && <div className="flex justify-between gap-3"><dt className="text-slate-400">Application</dt><dd className="text-right"><span className="inline-flex items-center gap-1.5 text-indigo-300"><Briefcase className="h-3.5 w-3.5" />Job Tracker</span></dd></div>}
                </dl>
              </Section>

              <Section title="Follow-up" cam="followup" action={c.followUp ? <span className="text-xs text-slate-400">Clear</span> : undefined}>
                <div className="mb-3 flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-slate-400" />
                  {c.followUp ? <><span className="whitespace-nowrap text-[13px] text-slate-300">{c.followUp.text}</span>{c.followUp.date && <span className="text-xs text-slate-400">{c.followUp.date}</span>}</> : <span className="text-[13px] text-slate-400">Not set</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {["3 days", "1 week", "2 weeks"].map(p => <span key={p} className={cn(CHOICE, CHOICE_OFF)}>{p}</span>)}
                  <span className={cn(DATE_FIELD, "w-[168px]")}><CalendarDays className="h-4 w-4 flex-shrink-0 text-[#7a7f88]" /><span className={c.followUp?.date ? "text-[#f7f8f8]" : "text-[#5c6068]"}>{c.followUp?.date ? `${c.followUp.date}, 2026` : "Select a date"}</span></span>
                </div>
              </Section>

              <Section title="Log interaction" cam="log">
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {INTERACTIONS.map(({ label, icon: I }) => <span key={label} className={cn(CHOICE, label === "Email" ? CHOICE_ON : CHOICE_OFF)}><I />{label}</span>)}
                  </div>
                  <div data-cam="summary" className={cn("min-h-[72px] whitespace-pre-wrap rounded-[10px] border px-3.5 py-[11px] text-[13px] leading-[1.55]",
                    focus ? "border-[rgba(110,121,214,0.7)] bg-white/[0.04] shadow-[0_0_0_3px_rgba(110,121,214,0.25)]" : "border-white/[0.08] bg-white/[0.03]")}>
                    {summary ? <span className="text-[#f7f8f8]">{summary}</span> : !focus && <span className="text-[#5c6068]">What was said, what comes next</span>}
                    {focus && <span className="ml-px inline-block h-[14px] w-px translate-y-[3px] animate-pulse bg-[#f7f8f8]" />}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <span className={cn(DATE_FIELD, "h-10")}><CalendarDays className="h-4 w-4 flex-shrink-0 text-[#7a7f88]" /><span className="text-[#f7f8f8]">Dec 1, 2026</span></span>
                    <span data-cam="logfollow" className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-[13px] text-[#f7f8f8]"><span className="truncate">In 1 week</span><ChevronDown className="h-4 w-4 text-slate-400" /></span>
                  </div>
                  <span data-cam="logbtn" className={cn(BTN_PRIMARY, "!h-10 w-full")}>Log email</span>
                </div>
              </Section>

              <Section title="Timeline" cam="timeline">
                {c.timeline.length === 0 ? (
                  <p className="text-[13px] text-slate-400">Nothing logged yet. Log your first message above and the next follow-up is set for you.</p>
                ) : (
                  <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-white/[0.08]">
                    {c.timeline.map(i => (
                      <motion.li key={i.date + i.summary} className="relative flex gap-3" initial={live ? { opacity: 0, y: -4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                        <div className="z-[1] flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#151618] text-slate-300"><Mail className="h-3.5 w-3.5" /></div>
                        <div className="min-w-0 flex-1 pt-0.5">
                          <div className="flex items-baseline justify-between gap-2"><p className="text-[13px] font-medium text-slate-200">{i.type}</p><p className="flex-shrink-0 text-xs text-slate-400">{i.date}</p></div>
                          <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-slate-300">{i.summary}</p>
                        </div>
                      </motion.li>
                    ))}
                  </ol>
                )}
              </Section>
              </motion.div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
