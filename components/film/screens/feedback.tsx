"use client";
// The interview feedback page as the app renders it:
// app/(root)/interview/[id]/feedback/page.tsx (Dashboard origin/main).
import { motion } from "framer-motion";
import { Video, CheckCircle, Target, ArrowLeft, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, DISPLAY, GLASS, PageHeader } from "../app-ui";
import { Num } from "../parts";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

export const feedbackLabel = (n: number) => (n >= 95 ? "Outstanding" : n >= 85 ? "Excellent" : n >= 75 ? "Very good" : n >= 65 ? "Good" : n >= 55 ? "Satisfactory" : "Needs work");
const tone = (n: number) => (n >= 80 ? { stroke: "#34d399", text: "text-emerald-300", bar: "bg-emerald-400" } : n >= 60 ? { stroke: "#38bdf8", text: "text-sky-300", bar: "bg-sky-400" } : { stroke: "#fbbf24", text: "text-amber-300", bar: "bg-amber-400" });

export type Feedback = {
  role: string; company: string; date: string; type: "Technical" | "Behavioral" | "Mixed"; questions: number;
  areas: { name: string; score: number; comment: string }[]; strengths: number; toWork: number;
  summary: string; well: string[]; work: string[];
};

export function FeedbackPage({ f, live }: { f: Feedback; live: boolean }) {
  const score = Math.round(f.areas.reduce((n, a) => n + a.score, 0) / f.areas.length);
  const lowest = f.areas.reduce((a, b) => (b.score < a.score ? b : a));
  const C = 2 * Math.PI * 52;
  const tn = tone(score);
  return (
    <div className="space-y-4 pt-4">
      <PageHeader icon={Video} title="Interview feedback" sub={`${f.role} at ${f.company} · ${f.date}`} crumbs={["Interviews", "Feedback"]} actions={<>
        <span className={BTN_SECONDARY}>Save to Interview Journal</span>
        <span data-cam="retake" className={BTN_PRIMARY}>Retake</span>
      </>} />
      <section data-cam="areas" className={cn(GLASS, "grid grid-cols-[300px_minmax(0,1fr)]")}>
        <div data-cam="ring" className="flex flex-col items-center border-r border-white/[0.06] p-7 text-center">
          <div className="relative h-[132px] w-[132px]">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
              <motion.circle cx="60" cy="60" r="52" fill="none" stroke={tn.stroke} strokeWidth="8" strokeLinecap="round" strokeDasharray={C}
                initial={live ? { strokeDashoffset: C } : false} animate={{ strokeDashoffset: C * (1 - score / 100) }} transition={{ duration: 1.2, delay: live ? 0.5 : 0, ease: EASE }} />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn("text-[38px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-white", DISPLAY)}><Num value={score} live={live} from={0.4} /></span>
              <span className="mt-1 text-[12px] text-[#7a7f88]">out of 100</span>
            </span>
          </div>
          <p className={cn("mt-4 text-[15px] font-semibold", tn.text)}>{feedbackLabel(score)}</p>
          <p className="mt-1 text-[12.5px] text-[#7a7f88]">{f.type} interview · {f.questions} questions</p>
          <dl className="mt-6 grid w-full grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/[0.06] ring-1 ring-inset ring-white/[0.07]">
            <div className="bg-[#0f1011] px-3 py-2.5"><dd className={cn("text-[20px] font-semibold tabular-nums text-white", DISPLAY)}>{f.strengths}</dd><dt className="text-[11.5px] text-[#7a7f88]">Strengths</dt></div>
            <div className="bg-[#0f1011] px-3 py-2.5"><dd className={cn("text-[20px] font-semibold tabular-nums text-white", DISPLAY)}>{f.toWork}</dd><dt className="text-[11.5px] text-[#7a7f88]">To work on</dt></div>
          </dl>
        </div>
        <div className="min-w-0 p-7">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className={cn("text-[15px] font-semibold text-white", DISPLAY)}>By area</h2>
            <p className="truncate text-[12px] text-[#7a7f88]">Lowest: {lowest.name}</p>
          </div>
          <ul className="space-y-4">
            {f.areas.map((a, i) => {
              const at = tone(a.score);
              return (
                <li key={a.name} data-cam={a.name === lowest.name ? "lowest" : undefined}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[13.5px] font-medium text-white">{a.name}</span>
                    <span className={cn("text-[13px] font-semibold tabular-nums", at.text)}>{a.score}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div className={cn("h-full origin-left rounded-full", at.bar)} style={{ width: `${a.score}%` }}
                      initial={live ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: live ? 0.6 + i * 0.07 : 0, ease: EASE }} />
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8a8f98]">{a.comment}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className={cn(GLASS, "divide-y divide-white/[0.06]")}>
        <div className="p-7"><h2 className={cn("mb-2 text-[15px] font-semibold text-white", DISPLAY)}>Summary</h2><p className="max-w-3xl text-[13.5px] leading-relaxed text-[#d0d3d8]">{f.summary}</p></div>
        <div className="grid grid-cols-2 divide-x divide-white/[0.06]">
          <div className="p-7">
            <h2 className={cn("mb-3 flex items-center gap-2 text-[15px] font-semibold text-white", DISPLAY)}><CheckCircle className="h-4 w-4 text-emerald-400" />What went well</h2>
            <ul className="space-y-2.5">{f.well.map(w => <li key={w} className="flex gap-2.5 text-[13px] leading-relaxed text-[#d0d3d8]"><span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-400" />{w}</li>)}</ul>
          </div>
          <div className="p-7">
            <h2 className={cn("mb-3 flex items-center gap-2 text-[15px] font-semibold text-white", DISPLAY)}><Target className="h-4 w-4 text-amber-300" />What to work on</h2>
            <ul className="space-y-2.5">{f.work.map(w => <li key={w} className="flex gap-2.5 text-[13px] leading-relaxed text-[#d0d3d8]"><span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-400" />{w}</li>)}</ul>
          </div>
        </div>
      </section>
      <section className={cn(GLASS, "flex items-center gap-4 p-6")}>
        <div className="flex-1"><h2 className={cn("text-[15px] font-semibold text-white", DISPLAY)}>Practise again</h2><p className="mt-0.5 text-[12.5px] text-[#8a8f98]">Retake the same questions to see if {lowest.name.toLowerCase()} moves, or start a new interview.</p></div>
        <div className="flex gap-2"><span className={BTN_SECONDARY}><ArrowLeft />All interviews</span><span className={BTN_SECONDARY}><Plus />New interview</span><span className={BTN_PRIMARY}>Retake this interview</span></div>
      </section>
    </div>
  );
}
