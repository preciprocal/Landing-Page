/**
 * lib/alerts/emails.ts
 *
 * The emails the free-tool alerts send. Plain, light layout that reads well in
 * every mail app. Every value from a visitor or a job board is escaped; the
 * only things a visitor chooses are dates (validated) and an employer from our
 * own data, so these cannot be used to mail arbitrary text to someone.
 */

import { APP_URL, SITE_URL } from "@/lib/site";
import type { ResumeCheckResult } from "@/lib/resumeCheck/analysis";
import { unsubscribeUrl, type Email, type FeedJob } from "./server";

const SIGN_UP = `${APP_URL}/sign-up`;

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const DATE = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const longDate = (iso: string) => DATE.format(new Date(`${iso}T00:00:00Z`));
const shortDate = (iso: string) => SHORT.format(new Date(`${iso}T00:00:00Z`));

interface Row { title: string; body?: string; link?: { label: string; url: string } }

function layout(o: {
  to: string;
  preheader: string;
  heading: string;
  paragraphs: string[]; // already escaped / trusted HTML
  rows?: Row[]; // escaped here
  cta?: { label: string; url: string };
  why: string;
}): string {
  const rows = (o.rows ?? [])
    .map(
      (r) => `<tr><td style="padding:14px 0;border-top:1px solid #e6e8ee">
<div style="font-weight:600;color:#0f172a;font-size:15px;line-height:1.4">${esc(r.title)}</div>
${r.body ? `<div style="color:#475569;font-size:14px;line-height:1.5;margin-top:4px">${esc(r.body)}</div>` : ""}
${r.link ? `<div style="margin-top:6px"><a href="${esc(r.link.url)}" style="color:#4f46e5;font-size:14px;text-decoration:none;font-weight:500">${esc(r.link.label)} &rarr;</a></div>` : ""}
</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.heading)}</title></head>
<body style="margin:0;padding:0;background:#f4f5f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f8"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 4px 16px"><a href="${SITE_URL}" style="color:#0f172a;font-weight:700;font-size:17px;text-decoration:none;letter-spacing:-0.01em">Preciprocal</a></td></tr>
<tr><td style="background:#ffffff;border:1px solid #e6e8ee;border-radius:12px;padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0f172a;letter-spacing:-0.02em">${esc(o.heading)}</h1>
${o.paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155">${p}</p>`).join("")}
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 6px">${rows}</table>` : ""}
${o.cta ? `<p style="margin:20px 0 0"><a href="${esc(o.cta.url)}" style="display:inline-block;background:#4f46e5;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none;padding:12px 20px;border-radius:8px">${esc(o.cta.label)}</a></p>` : ""}
</td></tr>
<tr><td style="padding:16px 4px;color:#64748b;font-size:12px;line-height:1.6">
${esc(o.why)}<br>
<a href="${esc(unsubscribeUrl(o.to))}" style="color:#64748b">Unsubscribe</a> from these emails. Preciprocal, ${SITE_URL.replace("https://", "")}
</td></tr>
</table></td></tr></table></body></html>`;
}

function text(o: { heading: string; paragraphs: string[]; rows?: Row[]; cta?: { label: string; url: string }; why: string; to: string }): string {
  const rows = (o.rows ?? []).map((r) => `- ${r.title}${r.body ? `\n  ${r.body}` : ""}${r.link ? `\n  ${r.link.url}` : ""}`).join("\n");
  return [o.heading, "", ...o.paragraphs.flatMap((p) => [p.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'"), ""]), rows, rows ? "" : null, o.cta ? `${o.cta.label}: ${o.cta.url}` : null, "", "--", o.why, `Unsubscribe: ${unsubscribeUrl(o.to)}`]
    .filter((l) => l !== null)
    .join("\n");
}

function build(to: string, subject: string, o: Omit<Parameters<typeof layout>[0], "to">): Email {
  return { subject, html: layout({ ...o, to }), text: text({ ...o, to }) };
}

// ── OPT unemployment days ────────────────────────────────────────────────────

export interface OptDayData { limit: number; threshold: number; lastDay: string }

const CALC = `${SITE_URL}/opt/unemployment-calculator`;
const WHY_OPT = "You asked for this reminder on the Preciprocal OPT unemployment calculator.";

export function optConfirmEmail(to: string, d: OptDayData, sendOn: string): Email {
  const left = d.limit - d.threshold;
  return build(to, `Reminder set for ${longDate(sendOn)}`, {
    preheader: `We will email you when you reach day ${d.threshold} of ${d.limit}.`,
    heading: "Your OPT reminder is set",
    paragraphs: [
      `If you stay unemployed, you reach day ${d.threshold} of your ${d.limit} unemployment days on <strong>${longDate(sendOn)}</strong>, with ${left} days left. We will email you that morning.`,
      `Your last allowed unemployment day would be <strong>${longDate(d.lastDay)}</strong>. If you start a qualifying job before then, the clock stops and you can ignore the reminder.`,
      "This is an estimate from the dates you entered. The count your DSO sees in SEVIS is the one that matters.",
    ],
    cta: { label: "Start your search now", url: SIGN_UP },
    why: WHY_OPT,
  });
}

export function optReminderEmail(to: string, d: OptDayData): Email {
  const left = d.limit - d.threshold;
  return build(to, `Day ${d.threshold}: ${left} OPT unemployment days left`, {
    preheader: `Your last allowed unemployment day is ${longDate(d.lastDay)}.`,
    heading: `You have ${left} unemployment days left`,
    paragraphs: [
      `If you have stayed unemployed, today is day ${d.threshold} of your ${d.limit}. Your last allowed unemployment day is <strong>${longDate(d.lastDay)}</strong>.`,
      `${left} days go quickly. Put them into roles related to your degree, check each employer before you apply, and ask your DSO if you are unsure how your days are counted.`,
      `Started a job already? Then your clock stopped and you can ignore this. <a href="${CALC}" style="color:#4f46e5">Recount your days</a> any time.`,
    ],
    cta: { label: "Find jobs and track every application", url: SIGN_UP },
    why: WHY_OPT,
  });
}

// ── New jobs at an employer ──────────────────────────────────────────────────

export interface EmployerData { key: string; name: string }

const WHY_JOBS = (name: string) => `You asked for new jobs at ${name} on the Preciprocal employer lookup. Postings come from ${name}'s own job board.`;
const jobRows = (jobs: FeedJob[]): Row[] =>
  jobs.map((j) => ({ title: j.t, body: [j.l, `Posted ${shortDate(j.p)}`].filter(Boolean).join(" · "), link: { label: "View posting", url: j.u } }));

export const JOBS_PER_EMAIL = 8;

export function employerConfirmEmail(to: string, d: EmployerData, open: FeedJob[]): Email {
  const shown = open.slice(0, JOBS_PER_EMAIL);
  return build(to, `Alerts on for ${d.name}`, {
    preheader: `We will email you when ${d.name} posts a new US job.`,
    heading: `You'll hear when ${d.name} posts a new job`,
    paragraphs: [
      `We check ${esc(d.name)}'s job board every day and email you at most once a week, only when there is something new.`,
      shown.length
        ? `Here ${open.length === 1 ? "is the 1 US role" : `are ${shown.length === open.length ? `the ${open.length}` : `${shown.length} of the ${open.length}`} US roles`} open now, newest first.`
        : `${esc(d.name)} has no US roles open right now posted in the last 60 days.`,
    ],
    rows: jobRows(shown),
    cta: { label: "Tailor your resume to one, free", url: SIGN_UP },
    why: WHY_JOBS(d.name),
  });
}

export function employerJobsEmail(to: string, d: EmployerData, fresh: FeedJob[]): Email {
  const shown = fresh.slice(0, JOBS_PER_EMAIL);
  const n = fresh.length;
  return build(to, n === 1 ? `New at ${d.name}: ${fresh[0].t}` : `${n} new jobs at ${d.name}`, {
    preheader: `${n === 1 ? "A new role" : `${n} new roles`} on ${d.name}'s job board.`,
    heading: n === 1 ? `A new job at ${d.name}` : `${n} new jobs at ${d.name}`,
    paragraphs: [
      `${n === 1 ? "This role went" : n > shown.length ? `Here are ${shown.length} of the ${n} roles that went` : "These roles went"} up on ${esc(d.name)}'s board since our last email. Early applications get read first.`,
    ],
    rows: jobRows(shown),
    cta: { label: "Tailor your resume to one, free", url: SIGN_UP },
    why: WHY_JOBS(d.name),
  });
}

// ── The ATS report ───────────────────────────────────────────────────────────

export function atsReportEmail(to: string, r: ResumeCheckResult): Email {
  const rows: Row[] = r.fixes.map((f) => ({ title: `${f.section}: ${f.tip}`, body: `${f.explanation}${f.solution ? ` Try: ${f.solution}` : ""}` }));
  const scores = r.sections.map((s) => `${esc(s.label)} ${s.score}`).join(" · ");
  const more = r.locked.length;
  return build(to, `Your resume scored ${r.overallScore}/100`, {
    preheader: `${r.fixes.length} fixes to make first${more ? `, and ${more} more in your free account` : ""}.`,
    heading: `Your ATS score: ${r.overallScore}/100`,
    paragraphs: [
      "Here is your report from the free ATS checker.",
      ...(scores ? [`<span style="color:#64748b;font-size:14px">${scores}</span>`] : []),
      more
        ? `The check found ${more} more ${more === 1 ? "fix" : "fixes"}. Create a free account and upload the same file to see every one, each with a rewrite.`
        : "Create a free account to save the report and re-check as you edit.",
      ...(r.fixes.length ? ["<strong>Start with these fixes:</strong>"] : []),
    ],
    rows,
    cta: { label: more ? `See all ${r.totals.findings} findings, free` : "Create a free account", url: SIGN_UP },
    why: "You asked for this report on the Preciprocal free ATS checker. Your resume file was not stored.",
  });
}
