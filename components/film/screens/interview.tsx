"use client";
// The live interview as the app renders it, full screen:
// app/(root)/interview/[id]/FullScreenInterviewpanel.tsx (Dashboard origin/main).
// Avatars are initials on gradients, as in the app.
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Clock, Mic, Video, PhoneOff, Volume2, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type Panelist = { name: string; role: string; kind: "hr" | "lead" | "junior" | "you"; years: string };

const LOOK = {
  hr: { grad: "from-pink-500 to-rose-600", status: "Available", tone: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", border: "border-slate-800" },
  lead: { grad: "from-blue-500 to-indigo-600", status: "Presenting", tone: "text-blue-400 bg-blue-500/10 border-blue-500/20", border: "border-blue-500/30 shadow-lg" },
  junior: { grad: "from-teal-500 to-cyan-600", status: "Listening", tone: "text-purple-400 bg-purple-500/10 border-purple-500/20", border: "border-slate-800" },
  you: { grad: "from-indigo-500 to-purple-600", status: "Engaged", tone: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", border: "border-purple-500/30 shadow-lg" },
};

function Tile({ p, speaking }: { p: Panelist; speaking: boolean }) {
  const l = LOOK[p.kind];
  // The app shows the candidate's first initial only.
  const initials = p.kind === "you" ? p.name[0] : p.name.split(" ").map(w => w[0]).join("");
  return (
    <div className={cn("relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border bg-white/[0.024] p-2 transition-[transform,box-shadow,border-color] duration-300", l.border,
      speaking && "scale-[1.02] shadow-xl ring-2 ring-blue-500/50")}>
      {(p.kind === "lead" || p.kind === "you") && (
        <div className="absolute right-4 top-4 rounded-full bg-[#6e79d6] px-3 py-1 text-sm font-medium text-white">{p.kind === "lead" ? "Lead" : "You"}</div>
      )}
      <div className="text-center">
        <div className="relative mx-auto mb-2 h-20 w-20">
          <div className={cn("flex h-full w-full items-center justify-center rounded-full border-2 border-white/[0.08] bg-gradient-to-br transition-transform duration-300", l.grad, speaking && "scale-105")}>
            <span className="text-xl font-bold text-white">{initials}</span>
          </div>
          {speaking && <div className="absolute inset-0 animate-ping rounded-full border border-blue-400 opacity-75" />}
          {p.kind === "you" && <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" /></div>}
        </div>
        <h3 className={cn("mb-1 text-lg font-medium text-white transition-colors", speaking && "text-blue-300")}>{p.name}</h3>
        <p className="mb-2 text-sm text-slate-400">{p.role}</p>
        <div className={cn("inline-flex rounded-full border px-3 py-1 text-xs", speaking ? "border-blue-500/20 bg-blue-500/10 text-blue-400" : l.tone)}>{speaking ? "Speaking" : l.status}</div>
        <div className="mt-1 text-xs text-slate-500">{p.years}</div>
      </div>
    </div>
  );
}

export type Line = { who: string; text: string; at: number };

/** `t` picks who is speaking and the latest transcript line. */
export function InterviewConference({ role, round, panel, lines, question, t, live, pressEnd }: {
  role: string; round: string; panel: Panelist[]; lines: Line[]; question: string; t: number; live: boolean; pressEnd?: number;
}) {
  const said = live ? lines.filter(l => t >= l.at) : lines;
  const last = said[said.length - 1];
  const speaker = last?.who;
  const pressing = live && pressEnd !== undefined && t >= pressEnd - 40 && t < pressEnd + 160;
  const secs = 251 + Math.floor((Number.isFinite(t) ? t : 0) / 1000);
  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#08090a]">
      <div className="border-b border-white/[0.08] bg-[#0f1011] px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <span className="rounded-lg p-2 text-slate-400"><ArrowLeft className="h-5 w-5" /></span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6e79d6]"><span className="text-sm font-semibold text-white">AI</span></div>
            <div><h1 className="truncate text-base font-medium text-white">Interview Conference</h1><p className="truncate text-xs text-slate-400">{role} • {round}</p></div>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /><span>excellent</span>
            <div className="flex items-center gap-2"><Clock className="h-4 w-4" /><span className="tabular-nums">{String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}</span></div>
            <div className="flex items-center gap-2"><div className="h-2 w-2 animate-pulse rounded-full bg-red-500" /><span className="text-red-400">Recording</span></div>
          </div>
        </div>
      </div>
      <div data-cam="panel" className="grid min-h-0 flex-1 grid-cols-2 gap-3 px-6 py-4">
        {panel.map(p => <Tile key={p.name} p={p} speaking={p.kind === "you" ? speaker === "You" : speaker === p.name} />)}
      </div>
      <div className="border-t border-white/[0.08] bg-[#0f1011] px-6 py-3">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2"><div className="h-3 w-3 animate-pulse rounded-full bg-emerald-500" /><span className="font-medium text-white">Active</span></div>
            <div className="text-slate-400">{question}</div>
            {speaker && speaker !== "You" && (
              <div className="flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1">
                <div className="h-2 w-2 animate-pulse rounded-full bg-blue-400" /><span className="text-sm text-blue-300">{speaker} speaking</span>
              </div>
            )}
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="rounded-full bg-[#151618] p-3 text-white"><Mic className="h-5 w-5" /></span>
            <span className="rounded-full bg-[#151618] p-3 text-white"><Video className="h-5 w-5" /></span>
            <motion.span data-cam="end" className="rounded-full bg-red-600 p-3 text-white" animate={{ scale: pressing ? 0.92 : 1 }} transition={{ duration: 0.12 }}><PhoneOff className="h-5 w-5" /></motion.span>
            <span className="rounded-full bg-[#151618] p-3 text-white"><Volume2 className="h-5 w-5" /></span>
            <span data-cam="code" className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-4 py-3 text-sm font-medium text-white"><Code2 className="h-5 w-5" /><span>Code</span></span>
          </div>
          <div data-cam="transcript" className="rounded-xl border border-white/[0.08] bg-white/[0.042] px-4 py-3">
            <div className="mb-2 flex items-center gap-2"><div className="h-2 w-2 animate-pulse rounded-full bg-[#6e79d6]" /><span className="text-sm font-medium text-slate-400">Live Transcript</span></div>
            <div className="relative h-10 overflow-hidden">
              <AnimatePresence initial={false} mode="wait">
                <motion.p key={last?.text ?? "ready"} className="line-clamp-2 text-sm text-white"
                  initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
                  {last?.text ?? "Interview session ready…"}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
