"use client";
// New Interview as the app renders it: app/(root)/interview/create/page.tsx
// (header, the "Practising for your ..." banner for a tracked application)
// and components/InterviewGeneratorForm.tsx with components/profile/FormKit.tsx
// (FormSection, Field) on Dashboard origin/main.
import type { ReactNode } from "react";
import { Check, History, Loader2, Shield, Sparkles, Target, Upload, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PILL, BTN_PRIMARY, BTN_SECONDARY, DISPLAY, GLASS, PageHeader } from "../app-ui";
import { Caret, FOCUS, Ghost, Press } from "./mock-kit";

/** FormSection (components/profile/FormKit.tsx), at its desktop layout. */
export function FormSection({ title, desc, done, total, first, cam, ghost, children }: {
  title: string; desc?: string; done?: number; total?: number; first?: boolean; cam?: string; ghost?: { cam: string; dy: number }; children: ReactNode;
}) {
  const full = total !== undefined && done !== undefined && total > 0 && done >= total;
  return (
    <section data-cam={cam} className={cn("relative grid grid-cols-[220px_minmax(0,1fr)] gap-x-10 gap-y-4 py-7", first ? "pt-1" : "border-t border-white/[0.06]")}>
      {ghost && <Ghost cam={ghost.cam} dy={ghost.dy} />}
      <header className="pt-1">
        <div className="flex items-center gap-2">
          <h3 className={cn("text-[15px] font-semibold tracking-[-0.01em] text-white", DISPLAY)}>{title}</h3>
          {total !== undefined && done !== undefined && (full
            ? <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
            : <span className="text-[11px] tabular-nums text-[#5c6068]">{done}/{total}</span>)}
        </div>
        {desc && <p className="mt-1 text-[12.5px] leading-relaxed text-[#7a7f88]">{desc}</p>}
      </header>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}

/** Field (FormKit): a label above a control, with a quiet hint. */
export function Field({ label, hint, children, cam }: { label: string; hint?: string; children: ReactNode; cam?: string }) {
  return (
    <div data-cam={cam}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-[#d0d3d8]">{label}</span>
        {hint && <span className="truncate text-[11.5px] text-[#5c6068]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/** .field as an input, or as a textarea (min-height 88, padding 11 by 14, line height 1.55). */
export function Input({ value, placeholder, focus, area, className }: { value: string; placeholder?: string; focus?: boolean; area?: boolean; className?: string }) {
  return (
    <div className={cn("w-full rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[14px] text-[#f7f8f8]",
      area ? "min-h-[88px] whitespace-pre-wrap px-3.5 py-[11px] leading-[1.55]" : "flex h-11 items-center overflow-hidden whitespace-nowrap px-3.5 leading-5", focus && FOCUS, className)}>
      {value ? <span className={area ? undefined : "truncate"}>{value}<Caret on={!!focus} /></span> : <span className="text-[#5c6068]">{focus ? <Caret on /> : placeholder}</span>}
    </div>
  );
}

const seg = (on: boolean) => cn("flex h-9 flex-1 items-center justify-center rounded-md text-[13px] font-medium transition-colors duration-200", on ? "bg-white/[0.1] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]" : "text-[#7a7f88]");

export type Level = "entry" | "mid" | "senior";
export type IvType = "technical" | "behavioural" | "mixed";
const LEVEL = { entry: "Entry", mid: "Mid", senior: "Senior" };
const LEVEL_HINT = { entry: "0 to 2 years", mid: "2 to 5 years", senior: "5+ years" };
const TYPES = [
  { id: "technical" as const, title: "Technical", body: "Skills and problem solving for the role." },
  { id: "behavioural" as const, title: "Behavioral", body: "Past situations, teamwork and judgment." },
  { id: "mixed" as const, title: "Mixed", body: "Half technical, half behavioral, back to back." },
];

export type CreateForm = {
  /** Set when practising for a tracked application: its stage label and company. */
  practice?: { stage: string; company: string };
  jd: string; role: string; level: Level; type: IvType; amount: number; skills: string;
  /** "Fill in from the posting": not pressed, reading, or done (with how many skills it found). */
  fill: "idle" | "reading" | "done"; generating?: boolean;
  /** Fields being typed into. */
  focus?: "skills" | "role";
};

/** The page. `ghost` is how far the page scrolls in its scene, for the camera targets above the fold. */
export function CreateInterview({ f, t, live, left = "3 left", press, ghost = 0 }: {
  f: CreateForm; t: number; live: boolean; left?: string; press?: { fill?: number; generate?: number }; ghost?: number;
}) {
  const skills = f.skills.split(",").map(s => s.trim()).filter(Boolean);
  const g = (cam: string) => (ghost ? { cam, dy: ghost } : undefined);
  return (
    <div className="space-y-4 pt-4">
      <PageHeader icon={Video} title="New Interview" sub="Questions written for your role, level and the job" crumbs={["Interviews", "New"]} actions={<>
        <span className={BTN_PILL}><Shield />{left}</span>
        <span className={BTN_SECONDARY}><History />History</span>
      </>} />
      <div className={cn(GLASS, "px-7 py-6")}>
        {f.practice && (
          <div data-cam={ghost ? undefined : "banner"} className="relative mb-6 flex items-start gap-3 rounded-xl bg-white/[0.03] px-4 py-3.5 ring-1 ring-inset ring-white/[0.08]">
            {ghost ? <Ghost cam="banner" dy={ghost} /> : null}
            <Target className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#d0d3d8]" />
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium text-white">Practising for your {f.practice.stage} at {f.practice.company}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#8a8f98]">Questions are built for this stage from the job posting you saved, plus anything you logged in past debriefs with this company. The interviewer introduces themselves as working there.</p>
            </div>
          </div>
        )}

        <FormSection first title="Job posting" desc="Optional. Add the posting and the role, level, type and skills below are filled in from it." cam={ghost ? undefined : "posting"} ghost={g("posting")}>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex h-full min-h-[66px] items-center gap-3.5 rounded-xl border border-dashed border-white/[0.12] p-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.03] text-[#7a7f88]"><Upload className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] text-[#f7f8f8]">Upload the posting</span>
                <span className="mt-0.5 block text-[11.5px] text-[#7a7f88]">TXT works best. PDF or DOCX, paste the text instead.</span>
              </span>
              <span className={cn(BTN_SECONDARY, "!h-8 flex-shrink-0 !text-[12.5px]")}>Choose file</span>
            </div>
            <Field label="Or paste it" hint={f.jd ? `${f.jd.length.toLocaleString("en-US")} characters` : undefined}>
              <Input area value={f.jd} placeholder="Paste the job description" className="max-h-[150px] overflow-hidden" />
            </Field>
          </div>
          {f.jd.trim().length > 20 && (
            <div className="flex flex-wrap items-center gap-3">
              <Press t={t} live={live} press={press?.fill} cam={ghost ? undefined : "fill"} className={cn(BTN_SECONDARY, "!h-9 !text-[13px]", f.fill === "reading" && "opacity-50")}>
                {ghost ? <Ghost cam="fill" dy={ghost} /> : null}
                {f.fill === "reading" ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {f.fill === "reading" ? "Reading the posting" : f.fill === "done" ? "Read it again" : "Fill in from the posting"}
              </Press>
              {f.fill === "done" && (
                <p className="flex items-center gap-1.5 text-[12.5px] text-[#8a8f98]">
                  <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.5} />
                  Filled in the role, level, type{skills.length ? ` and ${skills.length} skills` : ""}. Change anything below.
                </p>
              )}
            </div>
          )}
        </FormSection>

        <FormSection title="The role" desc="What the questions are written for." cam="role">
          <Field label="Job role"><Input value={f.role} placeholder="e.g. Data Analyst" focus={f.focus === "role"} /></Field>
          <Field label="Experience level" hint={LEVEL_HINT[f.level]}>
            <div className="flex gap-1 rounded-[10px] bg-white/[0.02] p-1 ring-1 ring-inset ring-white/[0.07]">
              {(["entry", "mid", "senior"] as const).map(l => <span key={l} className={seg(f.level === l)}>{LEVEL[l]}</span>)}
            </div>
          </Field>
          <Field label="Technologies and skills" hint={skills.length ? `${skills.length} listed, comma separated` : "comma separated"} cam="skills">
            <Input area value={f.skills} placeholder="e.g. SQL, Python, Tableau, Excel" focus={f.focus === "skills"} />
          </Field>
        </FormSection>

        <FormSection title="The interview" desc="The kind of questions, and how many." cam="format">
          <div className="grid grid-cols-3 gap-3">
            {TYPES.map(ty => {
              const on = f.type === ty.id;
              return (
                <span key={ty.id} className={cn("rounded-xl p-4 text-left ring-1 ring-inset transition-colors", on ? "bg-white/[0.05] ring-white/[0.22]" : "bg-white/[0.02] ring-white/[0.07]")}>
                  <span className="flex items-center justify-between">
                    <span className="text-[13.5px] font-medium text-white">{ty.title}</span>
                    <span className={cn("flex h-4 w-4 items-center justify-center rounded-full", on ? "bg-white text-[#0f1011]" : "ring-1 ring-inset ring-white/[0.2]")}>{on && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}</span>
                  </span>
                  <span className="mt-1.5 block text-[12px] leading-relaxed text-[#7a7f88]">{ty.body}</span>
                </span>
              );
            })}
          </div>
          <Field label="Number of questions" hint={f.type === "mixed" ? `${Math.ceil(f.amount / 2)} technical, ${Math.floor(f.amount / 2)} behavioral` : "5 to 10 works well"}>
            <div className="flex max-w-md gap-1 rounded-[10px] bg-white/[0.02] p-1 ring-1 ring-inset ring-white/[0.07]">
              {[3, 5, 7, 10].map(n => <span key={n} className={cn(seg(f.amount === n), "tabular-nums")}>{n}</span>)}
            </div>
          </Field>
        </FormSection>

        <div className="flex items-center justify-end gap-3 border-t border-white/[0.06] pt-6">
          <p className="mr-auto text-[12.5px] text-[#7a7f88]">
            {f.role.trim() ? <><span className="text-[#d0d3d8]">{f.role.trim()}</span> · {LEVEL[f.level]} · {TYPES.find(x => x.id === f.type)?.title} · {f.amount} questions</> : "Add the role to continue"}
          </p>
          <Press t={t} live={live} press={press?.generate} cam="generate" className={cn(BTN_PRIMARY, "!h-10 !px-5", (!f.role.trim() || !skills.length) && !f.generating && "opacity-50", f.generating && "opacity-50")}>
            {f.generating && <Loader2 className="animate-spin" />}
            {f.generating ? (f.type === "mixed" ? "Writing both sets" : "Writing your interview") : "Generate interview"}
          </Press>
        </div>
      </div>
    </div>
  );
}
