"use client";
// The live interview, full screen, with the code editor of a technical round:
// app/(root)/interview/[id]/FullScreenInterviewpanel.tsx, components/interview/
// CodePanel.tsx and CodeEditor.tsx (CodeMirror theme and highlight colours) on
// Dashboard origin/main. With the editor open it takes the right half and the
// panel tiles keep the left half. Only interviewers get the "speaking" chip.
// Avatars and names use the app's sm sizes (w-20, text-base): at the film's
// 768px height the md sizes overflow the tiles, as they do in the app.
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, CheckCircle2, ChevronDown, Clock, Code2, Mic, PhoneOff, Send, Video, Volume2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Press } from "./mock-kit";

export type Seat = { name: string; role: string; kind: "hr" | "lead" | "junior" | "you"; years: string };
export type Said = { who: string; text: string; at: number };

const LOOK = {
  hr: { grad: "from-pink-500 to-rose-600", status: "Available", tone: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", border: "border-slate-800" },
  lead: { grad: "from-blue-500 to-indigo-600", status: "Presenting", tone: "text-blue-400 bg-blue-500/10 border-blue-500/20", border: "border-blue-500/30 shadow-lg" },
  junior: { grad: "from-teal-500 to-cyan-600", status: "Listening", tone: "text-purple-400 bg-purple-500/10 border-purple-500/20", border: "border-slate-800" },
  you: { grad: "from-indigo-500 to-purple-600", status: "Engaged", tone: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", border: "border-purple-500/30 shadow-lg" },
};

function Tile({ p, speaking }: { p: Seat; speaking: boolean }) {
  const l = LOOK[p.kind];
  // The app shows the candidate's first initial, and the personas' own initials.
  const initials = p.kind === "you" ? p.name.charAt(0).toUpperCase() : p.name.split(" ").map(w => w[0]).join("");
  return (
    <div className={cn("relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border bg-white/[0.024] transition-[transform,box-shadow,border-color] duration-300", "p-6", l.border,
      speaking && "scale-[1.02] shadow-xl ring-2 ring-blue-500/50")}>
      {(p.kind === "lead" || p.kind === "you") && (
        <div className="absolute right-4 top-4 rounded-full bg-[#6e79d6] px-3 py-1 text-sm font-medium text-white">{p.kind === "lead" ? "Lead" : "You"}</div>
      )}
      <div className="text-center">
        <div className="relative mx-auto mb-3 h-20 w-20">
          <div className={cn("flex h-full w-full items-center justify-center rounded-full border-2 border-white/[0.08] bg-gradient-to-br transition-transform duration-300", l.grad, speaking && "scale-105")}>
            <span className="text-xl font-bold text-white">{initials}</span>
          </div>
          {speaking && <div className="absolute inset-0 animate-ping rounded-full border border-blue-400 opacity-75" />}
        </div>
        <h3 className={cn("mb-1 text-base font-medium text-white transition-colors", speaking && "text-blue-300")}>{p.name}</h3>
        <p className="mb-2 text-sm text-slate-400">{p.role}</p>
        <div className={cn("inline-flex rounded-full border px-3 py-1 text-xs", speaking ? "border-blue-500/20 bg-blue-500/10 text-blue-400" : l.tone)}>{speaking ? "Speaking" : l.status}</div>
        <div className="mt-2 text-xs text-slate-500">{p.years}</div>
      </div>
      {p.kind === "you" && (
        <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-950 bg-[#0f1011]"><div className="h-4 w-4 animate-pulse rounded-full bg-emerald-500" /></div>
      )}
    </div>
  );
}

// ── The editor (CodeEditor.tsx theme) ──────────────────────────────────────
const KW = new Set(["from", "import", "def", "return", "for", "in", "if", "else", "lambda", "not", "and", "or", "None", "True", "False"]);
const HL = { kw: "#a5b4fc", str: "#86efac", num: "#fcd34d", com: "#7c8598", fn: "#7dd3fc", op: "#cbd5e1", def: "#e2e8f0" };

/** A small Python highlighter in the app's colours: keywords, strings, numbers, comments, called functions. */
function highlight(line: string) {
  const out: { s: string; c?: string; i?: boolean }[] = [];
  const re = /(#.*$)|("[^"]*"?|'[^']*'?)|(\b\d+\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\sA-Za-z0-9_])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ s: m[1], c: HL.com, i: true });
    else if (m[2]) out.push({ s: m[2], c: HL.str });
    else if (m[3]) out.push({ s: m[3], c: HL.num });
    else if (m[4]) {
      const next = line.slice(re.lastIndex).trimStart()[0];
      out.push({ s: m[4], c: KW.has(m[4]) ? HL.kw : next === "(" ? HL.fn : undefined });
    } else if (m[5]) out.push({ s: m[5] });
    else out.push({ s: m[6], c: HL.op });
  }
  return out;
}

function Editor({ code, typing }: { code: string; typing: boolean }) {
  const lines = code.split("\n");
  return (
    <div className="flex h-full min-h-[240px] bg-[#0d0e10] py-[10px] font-mono text-[13px] leading-[1.6] text-[#d0d3d8]">
      <div className="select-none border-r border-white/[0.08] pl-2 pr-3 text-right text-[#7a7f88]">
        {lines.map((_, i) => <div key={i} className={cn(i === lines.length - 1 && typing && "text-[#8a8f98]")}>{i + 1}</div>)}
      </div>
      <div className="min-w-0 flex-1">
        {lines.map((ln, i) => (
          <div key={i} className={cn("whitespace-pre px-1.5", i === lines.length - 1 && "bg-white/[0.03]")}>
            {highlight(ln).map((p, j) => <span key={j} style={{ color: p.c }} className={p.i ? "italic" : undefined}>{p.s}</span>)}
            {i === lines.length - 1 && typing && <span className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] animate-pulse bg-[#c3c9ff]" />}
            {ln === "" && !(i === lines.length - 1 && typing) && "​"}
          </div>
        ))}
      </div>
    </div>
  );
}

/** CodePanel.tsx: title bar with the language, the editor, then auto-share and the share button. */
function CodePanel({ code, typing, shared, t, live, pressShare }: { code: string; typing: boolean; shared: boolean; t: number; live: boolean; pressShare?: number }) {
  return (
    <section data-cam="code" className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0f1011]">
      <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2">
        <Code2 className="h-4 w-4 flex-shrink-0 text-[#6e79d6]" />
        <span className="text-sm font-medium text-[#f7f8f8]">Code</span>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-[132px] items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3.5 text-xs text-[#f7f8f8]">Python<ChevronDown className="h-4 w-4 text-slate-400" /></span>
          <span className="rounded-lg p-1.5 text-slate-400"><X className="h-4 w-4" /></span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden"><Editor code={code} typing={typing} /></div>
      <div className="flex flex-row items-center gap-2 border-t border-white/[0.08] px-3 py-2.5">
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] bg-[#6e79d6]"><Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} /></span>
          Keep interviewer updated (every 20s at most)
        </span>
        <div className="ml-auto flex items-center gap-2">
          <span data-cam="shared" className="min-w-0 truncate text-xs text-slate-400">
            {shared && <span className="inline-flex items-center gap-1 text-emerald-400"><Check className="h-3.5 w-3.5" />Shared</span>}
          </span>
          <Press t={t} live={live} press={pressShare} cam="share"
            className="inline-flex h-[34px] flex-shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] bg-[#f7f8f8] px-[13px] text-[13px] font-medium text-[#08090a] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_24px_-12px_rgba(129,140,248,0.35)]">
            <Send className="h-3.5 w-3.5" />Share code with interviewer
          </Press>
        </div>
      </div>
    </section>
  );
}

/** The whole screen. `code` set opens the editor; `t` picks the speaker and the transcript line. */
export function CodeConference({ role, round, panel, lines, question, t, live, code, codeTyping, shared, press }: {
  role: string; round: string; panel: Seat[]; lines: Said[]; question: string; t: number; live: boolean;
  code?: string; codeTyping?: boolean; shared?: boolean; press?: { code?: number; share?: number; end?: number };
}) {
  const said = live ? lines.filter(l => t >= l.at) : lines;
  const last = said[said.length - 1];
  const speaker = last?.who;
  const speakerSeat = panel.find(p => p.kind !== "you" && p.name === speaker);
  const open = code !== undefined;
  const secs = 312 + Math.floor((Number.isFinite(t) ? t : 0) / 1000);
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
            <div className="flex items-center gap-2"><Clock className="h-4 w-4" /><span className="tabular-nums">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span></div>
            <div className="flex items-center gap-2"><div className="h-2 w-2 animate-pulse rounded-full bg-red-500" /><span className="text-red-400">Recording</span></div>
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <div data-cam="panel" className={cn("grid min-h-0 flex-1 grid-cols-2", "gap-4 p-6")}>
          {panel.map(p => <Tile key={p.name} p={p} speaking={p.kind !== "you" && speaker === p.name} />)}
        </div>
        {open && (
          <div className="flex min-h-0 w-1/2 py-6 pr-6">
            <CodePanel code={code} typing={!!codeTyping} shared={!!shared} t={t} live={live} pressShare={press?.share} />
          </div>
        )}
      </div>
      <div className="border-t border-white/[0.08] bg-[#0f1011] px-6 py-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2"><div className="h-3 w-3 animate-pulse rounded-full bg-emerald-500" /><span className="font-medium text-white">Active</span></div>
            <div className="text-slate-400">{question}</div>
            {speakerSeat && (
              <div className="flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1">
                <div className="h-2 w-2 animate-pulse rounded-full bg-blue-400" /><span className="text-sm text-blue-300">{speakerSeat.name} speaking</span>
              </div>
            )}
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="rounded-full bg-[#151618] p-3 text-white"><Mic className="h-5 w-5" /></span>
            <span className="rounded-full bg-[#151618] p-3 text-white"><Video className="h-5 w-5" /></span>
            <Press t={t} live={live} press={press?.end} cam="end" className="rounded-full bg-red-600 p-3 text-white"><PhoneOff className="h-5 w-5" /></Press>
            <span className="rounded-full bg-[#151618] p-3 text-white"><Volume2 className="h-5 w-5" /></span>
            <Press t={t} live={live} press={press?.code} cam="codebtn" className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-medium text-white transition-colors", open ? "bg-[#6e79d6]" : "bg-slate-800")}>
              <Code2 className="h-5 w-5" /><span>Code</span>
            </Press>
          </div>
          <div data-cam="transcript" className="rounded-xl border border-white/[0.08] bg-white/[0.042] p-4">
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
