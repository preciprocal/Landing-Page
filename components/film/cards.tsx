"use client";
// The larger cards that lift out of the app window when the film highlights
// something, and the end card. Every figure comes from data.ts.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Hourglass, Landmark, ScanSearch, Video, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_URL } from "@/lib/site";
import { FEEDBACK, JOB, TAILOR, VISA } from "./data";
import type { LiftId } from "./film";

function Eyebrow({ icon: I, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-[12px] font-medium text-[#8a8f98] sm:text-[13px]">
      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#6e79d6]/15 text-[#a3aaf0]"><I size={13} /></span>
      {children}
    </p>
  );
}

function Big({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[34px] font-semibold leading-none tracking-[-0.035em] text-[#f7f8f8] tabular-nums sm:text-[56px]", className)}>{children}</p>;
}

function Line({ children }: { children: ReactNode }) {
  return <p className="mt-2.5 text-[14px] font-medium leading-snug tracking-[-0.015em] text-[#f7f8f8] sm:text-[20px]">{children}</p>;
}

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-4 hidden grid-cols-3 gap-2 border-t border-white/[0.07] pt-3.5 sm:grid">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[10.5px] leading-tight text-[#8a8f98] sm:text-[11.5px]">{k}</dt>
          <dd className="mt-0.5 text-[14px] font-medium tabular-nums text-[#f7f8f8] sm:text-[16px]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LiftContent({ id }: { id: LiftId }) {
  if (id === "unemployment") return (
    <>
      <Eyebrow icon={Hourglass}>Unemployment days</Eyebrow>
      <Big className="mt-4">{VISA.unemploymentLeft} <span className="text-[22px] font-medium text-[#8a8f98] sm:text-[28px]">of {VISA.unemploymentTotal} left</span></Big>
      <Line>Every day you have left, counted for you.</Line>
      <Facts items={[["Used", String(VISA.unemploymentTotal - VISA.unemploymentLeft)], ["Days left on OPT", String(VISA.daysLeft)], ["OPT ends", VISA.ends]]} />
    </>
  );
  if (id === "h1b") return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Eyebrow icon={Landmark}>{JOB.company} · H-1B record</Eyebrow>
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300"><ShieldCheck size={12} />{JOB.everify}</span>
      </div>
      <table className="mt-4 w-full text-left tabular-nums">
        <thead>
          <tr className="text-[11px] text-[#8a8f98] sm:text-[12px]">
            <th className="pb-2 font-medium">Year</th><th className="pb-2 text-right font-medium">Approved</th><th className="pb-2 text-right font-medium">New hires</th><th className="pb-2 text-right font-medium">Denied</th>
          </tr>
        </thead>
        <tbody>
          {JOB.h1b.map((y, i) => (
            <tr key={y.year} className={cn("border-t border-white/[0.07] text-[13px] text-[#d0d3d8] sm:text-[15px]", i > 0 && "hidden sm:table-row")}>
              <td className="py-2 font-medium text-[#f7f8f8]">{y.year}</td>
              <td className={cn("py-2 text-right", i === 0 && "font-semibold text-sky-300")}>{y.approved.toLocaleString("en-US")}</td>
              <td className="py-2 text-right">{y.newHires.toLocaleString("en-US")}</td>
              <td className="py-2 text-right">{y.denied}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[11px] leading-snug text-[#8a8f98] sm:text-[12.5px]">Past sponsorship, not a promise for this role. Source: USCIS and E-Verify records.</p>
    </>
  );
  if (id === "ats") return (
    <>
      <Eyebrow icon={ScanSearch}>ATS score</Eyebrow>
      <Big className="mt-4"><span className="text-[#62666d]">{TAILOR.ats.before}</span> <span className="text-[#62666d]">to</span> <span className="text-[#4cb782]">{TAILOR.ats.after}</span></Big>
      <Line>Tailored to the {JOB.company} job description.</Line>
      <Facts items={[["Job keyword match", `${TAILOR.match.before}% to ${TAILOR.match.after}%`], ["Keywords matched", `${TAILOR.matched.length} of ${TAILOR.matched.length + TAILOR.missing.length}`], ["Still missing", TAILOR.missing.join(", ")]]} />
    </>
  );
  const best = FEEDBACK.areas.reduce((a, b) => (b.score > a.score ? b : a));
  const low = FEEDBACK.areas.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <>
      <Eyebrow icon={Video}>{FEEDBACK.kind}</Eyebrow>
      <Big className="mt-4 text-[#4cb782]">{FEEDBACK.score}<span className="text-[22px] font-medium text-[#8a8f98] sm:text-[28px]"> / 100</span></Big>
      <Line>{FEEDBACK.label}. Work on {low.name.toLowerCase()} next.</Line>
      <Facts items={[["Strengths", String(FEEDBACK.strengths)], ["To work on", String(FEEDBACK.toWork)], ["Best area", best.name.split(" ")[0]]]} />
    </>
  );
}

/**
 * The end card, laid out in units of the frame (it is a size container) so it
 * fills the picture the same way at every width. HeroFilm.tsx animates each
 * `data-outro` beat.
 */
export function EndCard({ linkable }: { linkable: boolean }) {
  const tab = linkable ? undefined : -1;
  const size = "h-[clamp(40px,7cqh,54px)] px-[clamp(18px,3.6cqh,30px)] text-[clamp(13px,2.3cqh,17px)]";
  return (
    <div data-outro="body" className="relative flex h-full flex-col items-center justify-center px-5 text-center sm:px-8 sm:pb-12">
      <div data-outro="word" className="flex items-center gap-[2cqh]">
        <Image src="/logo.png" alt="" width={96} height={96} className="h-[11cqh] w-[11cqh] rounded-[2.6cqh]" />
        <span className="text-[9cqh] font-semibold leading-none tracking-[-0.03em] text-[#f7f8f8]">Preciprocal</span>
      </div>
      <p data-outro="head" className="mt-[5cqh] max-w-[17em] text-balance text-[min(7.4cqw,5.4cqh)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#f7f8f8] sm:text-[min(4.4cqw,6.4cqh)]">
        Land the job before your <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">OPT clock runs out.</span>
      </p>
      <div data-outro="cta" className="mt-[5cqh] flex w-full max-w-[300px] flex-col items-stretch gap-2.5 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-3">
        <a href={`${APP_URL}/sign-up`} tabIndex={tab}
          className={cn("inline-flex items-center justify-center gap-2 rounded-lg bg-[#f7f8f8] font-semibold text-[#08090a] transition-opacity hover:opacity-90", size)}>
          Start free<ArrowRight size={15} />
        </a>
        <Link href="/pricing" tabIndex={tab}
          className={cn("inline-flex items-center justify-center rounded-lg border border-white/[0.12] font-medium text-[#f7f8f8] transition-colors hover:bg-white/[0.05]", size)}>
          See pricing
        </Link>
      </div>
      <p data-outro="note" className="mt-[3cqh] text-[12px] text-[#8a8f98] sm:text-[clamp(12px,1.9cqh,15px)]">Free plan. Students: a month of Pro with a .edu email, no card needed.</p>
    </div>
  );
}
