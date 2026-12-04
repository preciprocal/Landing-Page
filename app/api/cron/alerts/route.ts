/**
 * app/api/cron/alerts/route.ts
 *
 * Daily (vercel.json). Sends the free-tool alerts that are due:
 *   opt-day        the one reminder, on its send_on day
 *   employer-jobs  new postings at the employer, when there are any and the
 *                  last email was at least 7 days ago
 * Vercel calls it with "Authorization: Bearer $CRON_SECRET". Fails closed.
 * ?dry=1 reports what would be sent and sends nothing.
 */

import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { TABLE, db, jobsAt, loadFeed, sendEmail } from "@/lib/alerts/server";
import { employerJobsEmail, optReminderEmail, type EmployerData, type OptDayData } from "@/lib/alerts/emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const WEEK = 7 * 86_400_000;
const BATCH = 500;

function authorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function GET(req: NextRequest) {
  if (!authorised(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const client = db();
  if (!client) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const dry = req.nextUrl.searchParams.get("dry") === "1";
  const today = new Date().toISOString().slice(0, 10);
  const out = { opt: { due: 0, sent: 0 }, jobs: { checked: 0, due: 0, sent: 0 } };

  // ── OPT reminders ──
  const { data: opt, error: e1 } = await client.from(TABLE).select("id, email, data")
    .eq("kind", "opt-day").eq("sends", 0).is("unsubscribed_at", null).lte("send_on", today).limit(BATCH);
  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
  out.opt.due = opt?.length ?? 0;
  for (const a of dry ? [] : opt ?? []) {
    if (await sendEmail(a.email, optReminderEmail(a.email, a.data as OptDayData))) {
      await client.from(TABLE).update({ sends: 1, last_sent_at: new Date().toISOString() }).eq("id", a.id);
      out.opt.sent++;
    }
    await sleep(120); // Resend's default limit is 10 a second
  }

  // ── New jobs at an employer ──
  const { data: emp, error: e2 } = await client.from(TABLE).select("id, email, data, last_sent_at, sends")
    .eq("kind", "employer-jobs").is("unsubscribed_at", null)
    .lte("last_sent_at", new Date(Date.now() - WEEK).toISOString()).limit(BATCH);
  if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });
  const feed = emp?.length ? await loadFeed() : null;
  for (const a of emp ?? []) {
    if (!feed) break;
    out.jobs.checked++;
    const d = a.data as EmployerData & { seen?: string[] };
    const since = String(a.last_sent_at).slice(0, 10);
    const seen = new Set(d.seen ?? []);
    const fresh = jobsAt(feed, d.key, since).filter((j) => !seen.has(j.u));
    if (!fresh.length) continue;
    out.jobs.due++;
    if (dry) continue;
    if (await sendEmail(a.email, employerJobsEmail(a.email, d, fresh))) {
      await client.from(TABLE).update({
        last_sent_at: new Date().toISOString(),
        sends: (a.sends ?? 0) + 1,
        data: { key: d.key, name: d.name, seen: jobsAt(feed, d.key, today).map((j) => j.u) },
      }).eq("id", a.id);
      out.jobs.sent++;
    }
    await sleep(120);
  }

  return NextResponse.json({ dry, ...out });
}
