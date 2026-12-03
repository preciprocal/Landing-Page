"use client";
// The homepage feature grid: six real pieces of the app (the same components
// the product films use, copied from the Dashboard), each in a quiet card with
// one line of copy and a link to its feature page. The app pieces drift a few
// pixels against the page as it scrolls (transform only, one motion value per
// card). Example data, labelled under the grid.
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, AlertTriangle, Ghost } from "lucide-react";
import { cn } from "@/lib/utils";
import { H2, LEAD, SECTION } from "@/components/page/Layout";
import { satoshi } from "@/components/film/fonts";
import { AppCard, Pipeline, type Job } from "@/components/film/screens/tracker";
import { KpiStrip } from "@/components/film/app-ui";
import { trackerKpis } from "@/components/film/screens/tracker";

/** Renders an app piece at its natural width, scaled to fit the card. */
function Scaled({ width, children }: { width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.6);
  const [w, setW] = useState(width);
  const [h, setH] = useState<number | null>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, In = inner.current;
    if (!el || !In) return;
    // Narrower than the design width: scale down. Wider: lay out at the full width, so the piece fills the card.
    const fit = () => { const cw = el.offsetWidth; const s = Math.min(1, cw / width); setK(s); setW(Math.max(width, cw)); setH(In.offsetHeight * s); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el); ro.observe(In);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className="relative w-full" style={{ height: h ?? undefined }}>
      <div ref={inner} className="absolute left-0 top-0 origin-top-left text-left" style={{ width: w, transform: `scale(${k})` }}>{children}</div>
    </div>
  );
}

function Tile({ title, body, href, link, children, className, depth = 8 }: {
  title: string; body: string; href: string; link: string; children: ReactNode; className?: string; depth?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [depth, -depth]);
  return (
    <article ref={ref} className={cn("group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0d14]", className)}>
      <div className="p-6 pb-0 sm:p-7 sm:pb-0">
        <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-white">{title}</h3>
        <p className="mt-1.5 max-w-md text-[14px] leading-relaxed text-slate-400">{body}</p>
        <Link href={href} className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-indigo-300 transition-colors hover:text-white">
          {link}<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div aria-hidden="true" className="relative mt-6 flex-1 px-6 pb-6 pt-2 sm:px-7 sm:pb-7">
        <motion.div style={{ y }} className="will-change-transform">{children}</motion.div>
      </div>
    </article>
  );
}

// Example data (Google's records are real: USCIS H-1B data for GOOGLE LLC and the E-Verify list).
const GOOGLE: Job = { company: "Google", role: "Software Engineer, New Grad", location: "Mountain View, CA", type: "Onsite", when: "Today", everify: "verified", h1b: { count: 6163, year: "FY2026" }, status: "Applied", source: "LinkedIn" };
const BRIGHTLINE: Job = { company: "Brightline Labs", role: "Backend Engineer", location: "Remote", type: "Remote", when: "8 days ago", status: "Phone Screen", source: "LinkedIn", interview: "Thu, Dec 3, 2:00 PM" };
const NORTHWIND: Job = { company: "Northwind Health", role: "Data Engineer I", location: "Boston, MA", type: "Hybrid", when: "9 days ago", status: "Applied", source: "Company site", notes: "No reply yet. Follow up this week." };
const PARCEL: Job = { company: "Parcel & Co", role: "Software Engineer I", location: "Austin, TX", type: "Onsite", when: "12 days ago", everify: "ended", status: "Applied", source: "Indeed" };

function KeywordMatch() {
  return (
    <div className="space-y-3 font-sans">
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.035] p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Job keyword match</p>
          <span className="text-xs font-bold text-emerald-400">+37 pts</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-center"><p className="text-xl font-bold tabular-nums text-red-400">41</p><p className="text-[11px] text-slate-400">Before</p></div>
          <div className="flex flex-1 items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-white/[0.08]"><div className="h-full w-[41%] rounded-full bg-red-500/60" /></div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            <div className="h-1.5 flex-1 rounded-full bg-white/[0.08]"><div className="h-full w-[78%] rounded-full bg-emerald-500" /></div>
          </div>
          <div className="text-center"><p className="text-xl font-bold tabular-nums text-emerald-400">78</p><p className="text-[11px] text-slate-400">After</p></div>
        </div>
      </div>
      <div className="space-y-2.5 rounded-xl border border-white/[0.06] bg-white/[0.035] p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Keyword Coverage</p>
        <div className="flex flex-wrap gap-1">{["Java", "REST APIs", "SQL", "Distributed systems", "Testing"].map(k => <span key={k} className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] text-emerald-300">{k}</span>)}</div>
        <p className="text-[11px] font-medium text-amber-400">Not shown on your resume:</p>
        <div className="flex flex-wrap gap-1">{["Go", "CI/CD"].map(k => <span key={k} className="rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[11px] text-amber-300">{k}</span>)}</div>
      </div>
    </div>
  );
}

function Panel() {
  const P = [
    { i: "PM", n: "Priya Menon", r: "HR Manager", g: "from-pink-500 to-rose-600" },
    { i: "RS", n: "Rohan Sharma", r: "Software Engineer Lead", g: "from-blue-500 to-indigo-600", on: true },
  ];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {P.map(p => (
          <div key={p.n} className={cn("relative flex flex-col items-center rounded-2xl border bg-white/[0.024] px-3 py-6", p.on ? "border-blue-500/30 ring-2 ring-blue-500/50" : "border-slate-800")}>
            {p.on && <span className="absolute right-3 top-3 rounded-full bg-[#6e79d6] px-2.5 py-0.5 text-xs font-medium text-white">Lead</span>}
            <span className={cn("flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/[0.08] bg-gradient-to-br text-lg font-bold text-white", p.g)}>{p.i}</span>
            <p className={cn("mt-2.5 text-sm font-medium", p.on ? "text-blue-300" : "text-white")}>{p.n}</p>
            <p className="text-xs text-slate-400">{p.r}</p>
            <span className={cn("mt-2 rounded-full border px-2.5 py-0.5 text-[11px]", p.on ? "border-blue-500/20 bg-blue-500/10 text-blue-400" : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400")}>{p.on ? "Speaking" : "Available"}</span>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.042] px-4 py-3">
        <p className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-400"><span className="h-2 w-2 rounded-full bg-[#6e79d6]" />Live Transcript</p>
        <p className="text-sm text-white">Walk me through how you&apos;d design a URL shortener that handles a spike in traffic.</p>
      </div>
    </div>
  );
}

function Unemployment() {
  return (
    <div className="rounded-xl bg-white/[0.02] px-4 py-4 ring-1 ring-inset ring-white/[0.06]">
      <p className="text-[12px] text-[#8a8f98]">Unemployment days</p>
      <p className="mt-1 text-[15px] text-white"><span className="font-semibold tabular-nums">29</span> of 90 left</p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full w-[68%] rounded-full bg-amber-400" /></div>
      <p className="mt-3 text-[12px] leading-relaxed text-[#8a8f98]">195 days left on OPT, ends Jun 14, 2027</p>
    </div>
  );
}

function Areas() {
  const A = [["Communication Skills", 81, "bg-emerald-400", "text-emerald-300"], ["Technical Knowledge", 74, "bg-sky-400", "text-sky-300"], ["Confidence and Clarity", 58, "bg-amber-400", "text-amber-300"]] as const;
  return (
    <ul className="space-y-3.5 rounded-xl border border-white/[0.08] p-4">
      {A.map(([n, s, bar, txt]) => (
        <li key={n}>
          <div className="flex justify-between text-[13px]"><span className="font-medium text-white">{n}</span><span className={cn("font-semibold tabular-nums", txt)}>{s}</span></div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className={cn("h-full rounded-full", bar)} style={{ width: `${s}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function Warnings() {
  return (
    <div className="space-y-2">
      {[
        { I: AlertTriangle, t: "Says no visa sponsorship", c: "border-red-500/25 bg-red-500/10 text-red-300" },
        { I: Ghost, t: "Likely a ghost job", c: "border-amber-500/25 bg-amber-500/10 text-amber-300" },
      ].map(({ I, t, c }) => (
        <div key={t} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[13px] font-medium", c)}><I className="h-4 w-4" />{t}</div>
      ))}
      <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-[12.5px] text-slate-400">2 questions left for you: work authorization and sponsorship are never guessed.</div>
    </div>
  );
}

export default function BentoFeatures() {
  return (
    <div className={cn(SECTION, satoshi.variable)}>
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className={H2}>Everything you need to get hired on OPT</h2>
          <p className={cn(LEAD, "mt-4")}>Each tool answers one problem international students actually hit, inside one app.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-12">
          <Tile className="md:col-span-7" title="Know who can hire you on OPT" body="Every job shows the employer's E-Verify status and past H-1B approvals, before you spend time applying."
            href="/opt/employer-lookup" link="Check an employer">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2"><Scaled width={380}><AppCard job={GOOGLE} /></Scaled><div className="hidden sm:block"><Scaled width={380}><AppCard job={PARCEL} /></Scaled></div></div>
          </Tile>
          <Tile className="md:col-span-5" title="Your resume, tailored to each job" body="See your job keyword match before and after, and the keywords the posting asks for that you are missing."
            href="/resume-tailoring" link="Tailor your resume">
            <Scaled width={440}><KeywordMatch /></Scaled>
          </Tile>
          <Tile className="md:col-span-7" title="Every application in one place" body="Replies, interviews and follow-ups at a glance, with the ones waiting over a week ready to chase." href="/job-application-tracker" link="See the tracker">
            {/* Phones: just the two cards, readable. Wider: the whole strip. */}
            <div className="sm:hidden"><Scaled width={380}><AppCard job={BRIGHTLINE} /></Scaled></div>
            <div className="hidden sm:block"><Scaled width={880}><div className="space-y-3"><KpiStrip items={trackerKpis({ applied: 14, prev: 8, replied: 4, sent: 31, interviews: 1, next: "Tue, Dec 8", waiting: 9 })} /><Pipeline counts={{ Wishlist: 3, Applied: 26, "Phone Screen": 1, Technical: 1 }} />
              <div className="grid grid-cols-2 items-start gap-4 pt-2"><AppCard job={BRIGHTLINE} /><AppCard job={NORTHWIND} /></div></div></Scaled></div>
          </Tile>
          <Tile className="md:col-span-5" title="Practise the interview out loud" body="An AI panel built from the job description: an HR interviewer and a technical lead ask, you answer." href="/ai-mock-interview" link="Try a mock interview">
            <Scaled width={440}><Panel /></Scaled>
          </Tile>
          <Tile className="md:col-span-4" title="Your OPT clock, counted" body="Add your dates once. The days left on OPT and your unemployment days stay on your dashboard." href="/opt/unemployment-calculator" link="How the 90 days work">
            <Scaled width={360}><Unemployment /></Scaled>
          </Tile>
          <Tile className="md:col-span-4" title="Feedback that shows the gap" body="Scores by area after every practice interview, so you know what to fix before the real one." href="/ai-mock-interview" link="See the feedback">
            <Scaled width={360}><Areas /></Scaled>
          </Tile>
          <Tile className="md:col-span-4" title="An extension that reads the fine print" body="Flags 'no sponsorship' lines and ghost jobs, and autofills without guessing sensitive answers." href="/chrome-extension" link="Get the extension">
            <Scaled width={360}><Warnings /></Scaled>
          </Tile>
        </div>
        <p className="mt-5 text-center text-[12.5px] text-slate-500">Screens from the app with example data. Google&apos;s E-Verify and H-1B figures are from USCIS and E-Verify records.</p>
      </div>
    </div>
  );
}
