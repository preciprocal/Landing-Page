"use client";
// The Dashboard app's own building blocks, for the product films. Every class
// here is copied from the Dashboard (origin/main, read 2026-12-01):
// components/LayoutClient.tsx (sidebar, top bar), components/PageHeader.tsx,
// app/globals.css (.glass-card, .btn-primary, .btn-secondary, .btn-pill,
// .field, tokens). The Dashboard is Tailwind v4 with CSS variables; here the
// variables are written out as their hex values.
import Image from "next/image";
import { createContext, useContext, type ReactNode } from "react";
import {
  Home, Building2, FileText, Pen, Video, Calendar, NotebookPen, Sparkles, Briefcase, Contact, CircleDollarSign, Puzzle,
  BookOpen, Settings, ArrowUpRight, ArrowDownRight, HelpCircle, Crown, LogOut, Search, Bell, ChevronRight, Info, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Satoshi, as the app sets it on h1, h2 and .font-display. */
export const DISPLAY = "[font-family:var(--font-satoshi),var(--font-inter),system-ui,sans-serif]";

export const T = {
  bg: "#08090a", sidebar: "#0a0b0c", sheet: "#0f1011", subtle: "#0d0e10", raised: "#151618",
  text1: "#f7f8f8", text2: "#d0d3d8", text3: "#8a8f98", text4: "#7a7f88", text5: "#5c6068", accent: "#6e79d6",
} as const;

// ── Buttons and fields (globals.css) ───────────────────────────────────────
const BTN = "inline-flex items-center justify-center gap-2 h-10 px-4 text-[14px] font-semibold rounded-lg whitespace-nowrap [&>svg]:w-4 [&>svg]:h-4";
export const BTN_PRIMARY = cn(BTN, "bg-[#f7f8f8] text-[#08090a] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_24px_-12px_rgba(129,140,248,0.35)]");
export const BTN_SECONDARY = cn(BTN, "text-[#f7f8f8] bg-white/[0.03] border border-white/[0.08]");
export const BTN_PILL = cn(BTN, "px-3.5 text-[13px] text-[#c5cbf5] bg-[rgba(94,106,210,0.12)] border border-[rgba(110,121,214,0.40)]");
export const FIELD = "flex items-center h-11 px-3.5 text-[14px] text-[#f7f8f8] bg-white/[0.03] border border-white/[0.08] rounded-[10px]";
/** .glass-card inside .app-main: an outline on the sheet. */
export const GLASS = "border border-white/[0.08] rounded-[14px]";
/** .app-glass, the faint top-lit fill. */
export const APP_GLASS = "bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.012))]";

export function InfoI() {
  return <Info className="h-3.5 w-3.5 text-[#5c6068]" />;
}

// ── Page header (components/PageHeader.tsx) ────────────────────────────────
export function PageHeader({ icon: I, title, sub, crumbs, actions }: { icon: LucideIcon; title: string; sub: string; crumbs: string[]; actions?: ReactNode }) {
  return (
    <header className="mb-6">
      <ol className="-ml-1.5 mb-2.5 flex items-center gap-0.5 text-[12.5px] leading-none">
        <li className="inline-flex h-7 items-center gap-1.5 px-1.5 text-[#7a7f88]"><Home className="h-3.5 w-3.5" />Home</li>
        {crumbs.map((c, i) => (
          <li key={c} className="inline-flex items-center gap-0.5">
            <ChevronRight className="h-3.5 w-3.5 text-[#5c6068]" />
            <span className={cn("inline-flex h-7 items-center px-1.5", i === crumbs.length - 1 ? "text-[#d0d3d8]" : "text-[#7a7f88]")}>{c}</span>
          </li>
        ))}
      </ol>
      <div className="flex items-end gap-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/[0.08] bg-[#0f1011] text-[#6e79d6]", APP_GLASS)}><I className="h-[18px] w-[18px]" strokeWidth={1.75} /></div>
          <div>
            <h1 className={cn("truncate text-[24px] font-semibold leading-tight tracking-[-0.024em] text-[#f7f8f8]", DISPLAY)}>{title}</h1>
            <p className="mt-1 text-[13px] leading-snug text-[#8a8f98]">{sub}</p>
          </div>
        </div>
        {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

// ── App shell (components/LayoutClient.tsx) ────────────────────────────────
export type NavKey = "overview" | "jobs" | "resume" | "cover-letter" | "interviews" | "planner" | "journal" | "career-tools" | "tracker" | "contacts" | "pay" | "extension" | "templates" | "settings" | "support";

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

export type FilmUser = { name: string; initials: string; email: string };
export const USER: FilmUser = { name: "Aisha Khan", initials: "AK", email: "aisha@example.edu" };
/** The signed-in person a film shows in the sidebar and top bar (FilmDef.user, default Aisha). */
export const FilmUserContext = createContext<FilmUser>(USER);
const useUser = () => useContext(FilmUserContext);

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

export function Sidebar({ active }: { active: NavKey }) {
  const USER = useUser();
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col overflow-hidden border-r border-white/[0.06] bg-[#0a0b0c]">
      <div className="px-4 pb-3 pt-4">
        <div className="flex h-[41px] items-center gap-2.5">
          <Image src="/logo.png" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-[9px]" />
          <span className="text-[17px] font-bold tracking-tight text-white">Preciprocal</span>
        </div>
        <div className={cn("mt-3 flex w-full items-center gap-2.5 rounded-[10px] border border-white/[0.08] bg-[#0f1011] px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]", APP_GLASS)}>
          <div className="relative flex-shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6e79d6] text-sm font-semibold text-white">{USER.initials}</div>
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a0b0c] bg-emerald-500" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{USER.name}</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">{USER.email}</p>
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

export function TopBar() {
  const USER = useUser();
  return (
    <header className="flex h-[65px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#0f1011] px-6">
      <div className="relative w-full max-w-xl">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <div className="w-full rounded-xl border border-white/10 bg-slate-800/50 py-2.5 pl-11 pr-4 text-sm text-slate-500">Search pages, FAQs…</div>
      </div>
      <div className="flex items-center gap-3">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-[#d0d3d8] ring-1 ring-inset ring-white/[0.08]">
          <Bell className="h-[17px] w-[17px]" />
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#f7f8f8] px-1 text-[10.5px] font-semibold leading-none tabular-nums text-[#08090a] ring-2 ring-[#08090a]">3</span>
        </span>
        <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] p-1"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6e79d6] text-sm font-semibold text-white">{USER.initials}</span></span>
      </div>
    </header>
  );
}

// ── KPI strip (components/job-tracker/TrackerKpis.tsx, overview Sections) ──
export type Kpi = { icon: LucideIcon; label: string; value: ReactNode; trend?: { text: string; up: boolean } | null; sub: string; tone?: "indigo" | "amber" | "rose" };
export function KpiStrip({ items, cam }: { items: Kpi[]; cam?: string }) {
  return (
    <div data-cam={cam} className={cn(GLASS, "grid grid-cols-4 overflow-hidden")}>
      {items.map((k, i) => {
        const I = k.icon;
        return (
          <div key={k.label} className={cn("block border-white/[0.08] p-5 text-left", i > 0 && "border-l")}>
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[12px] text-[#8a8f98]"><I className="h-3.5 w-3.5 text-[#7a7f88]" />{k.label}</p>
              <InfoI />
            </div>
            <div className="mt-2.5 flex items-end gap-2">
              <p className={cn("text-[26px] font-semibold leading-none tabular-nums tracking-[-0.02em]", DISPLAY,
                k.tone === "indigo" ? "text-indigo-200" : k.tone === "amber" ? "text-amber-200" : k.tone === "rose" ? "text-rose-300" : "text-white")}>{k.value}</p>
              {k.trend && <span className={cn("mb-0.5 inline-flex items-center text-[11.5px] font-medium tabular-nums", k.trend.up ? "text-emerald-400" : "text-rose-400")}>{k.trend.up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}{k.trend.text}</span>}
            </div>
            <p className="mt-1.5 truncate text-[12px] text-[#7a7f88]">{k.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
