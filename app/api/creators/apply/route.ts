/**
 * app/api/creators/apply/route.ts
 *
 * POST -> a creator applies to the affiliate program from /creators.
 *
 *   { name, email, platform, handle, audienceUrl, audienceSize, pitch,
 *     code (optional), payoutMethod: "paypal" | "wise", payoutEmail, agree: true, website }
 *
 * Writes one public.affiliates row with status 'pending' (table from the
 * Dashboard migration 0073_creator_affiliates.sql). The owner approves or
 * rejects it in the ERP, which also creates the creator's Stripe promotion
 * code. `website` is a honeypot: real people never see or fill it.
 *
 * A second application from the same address while one is pending or approved
 * is a quiet success, so the form does not reveal who has applied.
 */

import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/interviewTools/server";
import { EMAIL_RE, db, normEmail } from "@/lib/alerts/server";
import { CODE_RE, RESERVED_CODES, normCode } from "@/lib/creators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TABLE = "affiliates";
const PLATFORMS = ["YouTube", "TikTok", "Instagram", "LinkedIn", "X", "Newsletter", "Blog", "Other"];
const SIZES = ["Under 1,000", "1,000 to 10,000", "10,000 to 50,000", "50,000 to 250,000", "Over 250,000"];

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });
const text = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function POST(req: NextRequest) {
  if (!rateLimit(req, "creators-apply", 4, 60 * 60 * 1000)) {
    return fail(429, "Too many applications from this connection. Try again later.");
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail(400, "Bad request."); }

  // Honeypot: pretend it worked.
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  const name = text(body.name, 120);
  const email = normEmail(text(body.email, 254));
  const platform = text(body.platform, 40);
  const handle = text(body.handle, 120);
  const audienceUrl = text(body.audienceUrl, 300);
  const audienceSize = text(body.audienceSize, 40);
  const pitch = String(body.pitch ?? "").trim().slice(0, 1500);
  const payoutMethod = text(body.payoutMethod, 10).toLowerCase();
  const payoutEmail = normEmail(text(body.payoutEmail, 254) || email);
  const code = normCode(text(body.code, 40));

  if (name.length < 2) return fail(400, "Enter your name.");
  if (!EMAIL_RE.test(email)) return fail(400, "Enter a valid email address.");
  if (!PLATFORMS.includes(platform)) return fail(400, "Choose where your audience is.");
  if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(audienceUrl)) return fail(400, "Add a link to your channel or profile, starting with https://");
  if (!SIZES.includes(audienceSize)) return fail(400, "Choose your audience size.");
  if (pitch.length < 20) return fail(400, "Tell us in a sentence or two how you would share Preciprocal.");
  if (payoutMethod !== "paypal" && payoutMethod !== "wise") return fail(400, "Choose PayPal or Wise for payouts.");
  if (!EMAIL_RE.test(payoutEmail)) return fail(400, "Enter a valid payout email.");
  if (body.agree !== true) return fail(400, "Please accept the program terms.");
  if (code && !CODE_RE.test(code)) return fail(400, "Your code needs 3 to 20 letters and digits, like JANE10.");
  if (code && RESERVED_CODES.has(code)) return fail(409, `${code} is already taken. Try another code.`);

  const client = db();
  if (!client) return fail(503, "Applications are closed for a moment. Email support@preciprocal.com and we will add you.");

  const { data: existing, error: readError } = await client
    .from(TABLE).select("id").eq("email", email).neq("status", "rejected").limit(1);
  if (readError) {
    console.error("[creators/apply] read failed", readError.message || readError.code);
    return fail(503, "Applications are closed for a moment. Email support@preciprocal.com and we will add you.");
  }
  if (existing && existing.length > 0) return NextResponse.json({ ok: true });

  // affiliates.code is unique across every row, rejected ones included.
  if (code) {
    const { data: taken, error: codeError } = await client.from(TABLE).select("id").eq("code", code).limit(1);
    if (codeError) {
      console.error("[creators/apply] code check failed", codeError.message || codeError.code);
      return fail(503, "Applications are closed for a moment. Email support@preciprocal.com and we will add you.");
    }
    if (taken && taken.length > 0) return fail(409, `${code} is already taken. Try another code.`);
  }

  const { error } = await client.from(TABLE).insert({
    status: "pending",
    name,
    email,
    platform,
    handle: handle || null,
    audience_url: audienceUrl,
    audience_size: audienceSize,
    pitch,
    payout_method: payoutMethod,
    payout_email: payoutEmail,
    code: code || null,
  });
  if (error) {
    // 23505: a unique index caught a race with another submission.
    if (error.code === "23505") {
      if (code && /code/i.test(`${error.message} ${error.details ?? ""}`)) return fail(409, `${code} is already taken. Try another code.`);
      return NextResponse.json({ ok: true });
    }
    console.error("[creators/apply] insert failed", error.message || error.code);
    return fail(503, "Applications are closed for a moment. Email support@preciprocal.com and we will add you.");
  }
  return NextResponse.json({ ok: true });
}
