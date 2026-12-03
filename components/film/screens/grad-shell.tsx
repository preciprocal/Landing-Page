"use client";
// The app window for a film whose student is not the films' usual one
// (app-ui.tsx USER): the same sidebar and top bar (components/LayoutClient.tsx,
// Dashboard origin/main, copied in app-ui.tsx) with another signed-in user.
// Screens that use it take the "bare" frame and bring this shell, so the
// sidebar's account card and the top bar's avatar show that student.
//
// Film.tsx fades a bare screen in and out whole. Screens after the first are
// marked `continues`, so the window stays put and only the page under the top
// bar fades in (`live`), the way the app changes pages.
import Image from "next/image";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Home, Building2, FileText, Pen, Video, Calendar, NotebookPen, Sparkles, Briefcase, Contact, CircleDollarSign, Puzzle,
  BookOpen, Settings, HelpCircle, Crown, LogOut, Search, Bell, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_GLASS, type NavKey } from "../app-ui";

export type ShellUser = { name: string; initials: string; email: string };

const MENU: { id: NavKey; label: string; icon: LucideIcon; isNew?: boolean }[] = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "jobs", label: "Jobs", icon: Building2, isNew: true },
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
const RESOURCES: typeof MENU = [{ id: "templates", label: "Templates", icon: BookOpen }];
const OTHER: typeof MENU = [{ id: "settings", label: "Settings", icon: Settings }, { id: "support", label: "Support", icon: HelpCircle }];

function NavItem({ n, on }: { n: (typeof MENU)[number]; on: boolean }) {
  const I = n.icon;
  return (
    <li data-cam={`nav-${n.id}`} className={cn("relative flex h-8 items-center justify-between rounded-md px-2.5 text-[13px] transition-colors duration-200",
      on ? "bg-white/[0.06] font-medium text-[#f7f8f8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" : "text-[#8a8f98]")}>
      <span className="flex min-w-0 items-center gap-2.5">
        <I className={cn("h-4 w-4 transition-colors duration-200", on ? "text-[#6e79d6]" : "text-[#7a7f88]")} strokeWidth={1.75} />
        <span className="truncate">{n.label}</span>
      </span>
      {n.isNew && !on && <span className="rounded-full bg-[rgba(94,106,210,0.12)] px-1.5 py-[3px] text-[10px] font-semibold uppercase leading-none tracking-wider text-[#a9b0f7] ring-1 ring-inset ring-[rgba(110,121,214,0.40)]">New</span>}
    </li>
  );
}

function Group({ label, items, active, className }: { label: string; items: typeof MENU; active: NavKey; className?: string }) {
  return (
    <div className={className}>
      <p className="px-2.5 pb-1 pt-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a7f88]">{label}</p>
      <ul className="space-y-px">{items.map(n => <NavItem key={n.id} n={n} on={n.id === active} />)}</ul>
    </div>
  );
}

function Sidebar({ active, user }: { active: NavKey; user: ShellUser }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col overflow-hidden border-r border-white/[0.06] bg-[#0a0b0c]">
      <div className="px-4 pb-3 pt-4">
        <div className="flex h-[41px] items-center gap-2.5">
          <Image src="/logo.png" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-[9px]" />
          <span className="text-[17px] font-bold tracking-tight text-white">Preciprocal</span>
        </div>
        <div className={cn("mt-3 flex w-full items-center gap-2.5 rounded-[10px] border border-white/[0.08] bg-[#0f1011] px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]", APP_GLASS)}>
          <div className="relative flex-shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6e79d6] text-sm font-semibold text-white">{user.initials}</div>
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a0b0c] bg-emerald-500" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{user.name}</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">{user.email}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-px px-3 pb-3 pt-1">
        <Group label="Menu" items={MENU} active={active} />
        <Group label="Resources" items={RESOURCES} active={active} className="pt-5" />
        <Group label="Other" items={OTHER} active={active} className="pt-5" />
        <div className="pt-4">
          <div className={cn("space-y-2.5 rounded-xl border border-white/[0.08] bg-[#0f1011] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]", APP_GLASS)}>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-white">Your plan</span>
              <span className="flex items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-400"><Crown className="h-3.5 w-3.5" />Pro</span>
            </div>
            <p className="text-xs leading-snug text-slate-400">Higher allowances than Free. Upgrade for the highest.</p>
          </div>
        </div>
        <div className="flex h-8 items-center gap-2.5 px-2.5 text-[13px] text-[#8a8f98]"><LogOut className="h-4 w-4" strokeWidth={1.75} /><span className="font-medium">Sign out</span></div>
      </nav>
    </aside>
  );
}

function TopBar({ user }: { user: ShellUser }) {
  return (
    <header className="flex h-[65px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#0f1011] px-6">
      <div className="relative w-full max-w-xl">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <div className="w-full rounded-xl border border-white/10 bg-slate-800/50 py-2.5 pl-11 pr-4 text-sm text-slate-500">Search pages, FAQs…</div>
      </div>
      <div className="flex items-center gap-3">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]">
          <Bell className="h-[17px] w-[17px]" />
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#f7f8f8] px-1 text-[10.5px] font-semibold leading-none tabular-nums text-[#08090a] ring-2 ring-[#08090a]">2</span>
        </span>
        <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] p-1"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6e79d6] text-sm font-semibold text-white">{user.initials}</span></span>
      </div>
    </header>
  );
}

/**
 * The app window around a page. `nav` is the page's sidebar item; from `navAt`
 * ms the sidebar shows `next` (the click that leaves for the next page).
 * `flush` drops the main area's padding.
 */
export function UserShell({ user, nav, next, navAt, flush, t, live, children }: {
  user: ShellUser; nav: NavKey; next?: NavKey; navAt?: number; flush?: boolean; t: number; live: boolean; children: ReactNode;
}) {
  const active = live && next && navAt !== undefined && t >= navAt ? next : nav;
  return (
    <div className="flex h-full w-full">
      <Sidebar active={active} user={user} />
      <div className="flex min-w-0 flex-1 flex-col bg-[#0f1011]">
        <TopBar user={user} />
        <div className={cn("relative min-h-0 flex-1 overflow-hidden", !flush && "p-6")}>
          <motion.div className="h-full" initial={live ? { opacity: 0, scale: 0.99 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
