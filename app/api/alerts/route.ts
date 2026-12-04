/**
 * app/api/alerts/route.ts
 *
 * GET  -> { ready }: whether the free tools should show an alert form.
 * POST -> sign an address up for one alert from a free tool (no account).
 *
 *   { kind: "opt-day", email, limit, threshold, sendOn, lastDay }
 *   { kind: "employer-jobs", email, names: string[] }
 *   { kind: "ats-report", email }   (the visitor's own check, by cookie)
 *
 * Every alert sends a first email straight away (the confirmation, or the
 * report itself), which also tells someone whose address was entered by
 * another person how to stop it. See lib/alerts/server.ts.
 */

import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/interviewTools/server";
import { normalizeCompany } from "@/lib/everify";
import { COOKIE, findCheck, identify } from "@/lib/resumeCheck/store";
import { EMAIL_RE, TABLE, alertsLive, db, ipHash, jobsAt, loadFeed, normEmail, sendEmail, type AlertKind } from "@/lib/alerts/server";
import { atsReportEmail, employerConfirmEmail, optConfirmEmail, type EmployerData, type OptDayData } from "@/lib/alerts/emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAY = 86_400_000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date().toISOString().slice(0, 10);
const dayNum = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
/** Sign-ups from one address in a day, across instances. */
const IP_DAILY = 15;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function GET() {
  return NextResponse.json({ ready: await alertsLive() }, { headers: { "Cache-Control": "public, s-maxage=300" } });
}

export async function POST(req: NextRequest) {
  if (!(await alertsLive())) return fail(503, "Email alerts are not available right now.");
  if (!rateLimit(req, "alerts", 6, 10 * 60 * 1000)) return fail(429, "Too many sign-ups. Try again in a few minutes.");

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail(400, "Bad request."); }

  const kind = body.kind as AlertKind;
  const email = normEmail(String(body.email ?? ""));
  if (email.length > 254 || !EMAIL_RE.test(email)) return fail(400, "Enter a valid email address.");

  const client = db()!;
  const ip = ipHash(req);
  const { count, error: countError } = await client.from(TABLE).select("id", { count: "exact", head: true })
    .eq("ip_hash", ip).gte("created_at", new Date(Date.now() - DAY).toISOString());
  if (countError) return fail(503, "Email alerts are not available right now.");
  if ((count ?? 0) >= IP_DAILY) return fail(429, "Too many sign-ups today from this connection.");

  // One live alert per address and subject: a repeat sign-up is a no-op.
  const existing = async (match: Record<string, string>) => {
    let q = client.from(TABLE).select("id").eq("email", email).eq("kind", kind).is("unsubscribed_at", null);
    for (const [k, v] of Object.entries(match)) q = q.eq(k, v);
    const { data } = await q.limit(1);
    return (data?.length ?? 0) > 0;
  };

  let row: { data: object; send_on?: string; last_sent_at?: string; sends?: number };
  let first;
  let result: Record<string, unknown> = {};

  if (kind === "opt-day") {
    const limit = Number(body.limit), threshold = Number(body.threshold);
    const sendOn = String(body.sendOn ?? ""), lastDay = String(body.lastDay ?? "");
    const t = dayNum(today());
    if (![90, 150].includes(limit) || !Number.isInteger(threshold) || threshold < 1 || threshold >= limit
      || !ISO.test(sendOn) || !ISO.test(lastDay)
      || dayNum(sendOn) <= t || dayNum(sendOn) > t + limit
      || dayNum(lastDay) - dayNum(sendOn) !== limit - threshold) {
      return fail(400, "Those dates do not add up. Recount and try again.");
    }
    const data: OptDayData = { limit, threshold, lastDay };
    if (await existing({ send_on: sendOn })) return NextResponse.json({ ok: true, sendOn });
    row = { data, send_on: sendOn };
    first = optConfirmEmail(email, data, sendOn);
    result = { sendOn };
  } else if (kind === "employer-jobs") {
    const names = (Array.isArray(body.names) ? body.names : []).map(String).filter((n) => n.length <= 120).slice(0, 4);
    const feed = await loadFeed();
    if (!feed) return fail(503, "Job alerts are not available right now.");
    const pick = names.map((n) => ({ n, k: normalizeCompany(n) })).find((x) => x.k && feed.boards.has(x.k));
    if (!pick?.k) return fail(422, "We do not read this employer's job board yet.");
    const open = jobsAt(feed, pick.k);
    const data: EmployerData = { key: pick.k, name: open[0]?.c ?? pick.n };
    if (await existing({ "data->>key": pick.k })) return NextResponse.json({ ok: true, name: data.name });
    // The confirmation lists what is open now, so the weekly email counts from today.
    // `seen`: postings from today already in this email, so the next one skips them.
    row = { data: { ...data, seen: open.filter((j) => j.p === today()).map((j) => j.u) }, last_sent_at: new Date().toISOString() };
    first = employerConfirmEmail(email, data, open);
    result = { name: data.name, open: open.length };
  } else if (kind === "ats-report") {
    const check = await findCheck(identify(req, req.cookies.get(COOKIE)?.value));
    // Only the browser that ran the check: a network match may be someone else.
    if (!check || check.restored !== "device") return fail(404, "Run the check in this browser first.");
    const { data: recent } = await client.from(TABLE).select("id").eq("email", email).eq("kind", kind)
      .gte("created_at", new Date(Date.now() - DAY).toISOString()).limit(1);
    if (recent?.length) return NextResponse.json({ ok: true });
    row = { data: { score: check.result.overallScore } };
    first = atsReportEmail(email, check.result);
  } else {
    return fail(400, "Unknown alert.");
  }

  const sent = await sendEmail(email, first);
  if (!sent) return fail(502, "We could not send to that address. Check it and try again.");

  const ins = await client.from(TABLE).insert({
    email, kind, ip_hash: ip, ...row,
    ...(kind !== "employer-jobs" ? { last_sent_at: new Date().toISOString() } : {}),
    sends: kind === "opt-day" ? 0 : 1,
  });
  if (ins.error) console.error("[alerts] insert failed", ins.error.message);

  // The nurture list. An address that unsubscribed before stays unsubscribed.
  const nl = await client.from("newsletter_subscribers")
    .upsert({ email, subscribed: true, source: `landing:${kind}` }, { onConflict: "email", ignoreDuplicates: true });
  if (nl.error) console.error("[alerts] newsletter upsert failed", nl.error.message);

  return NextResponse.json({ ok: true, ...result });
}
