/**
 * app/api/creators/click/route.ts
 *
 * POST { slug, sid, path } -> logs one visit that arrived on a creator's link
 * (preciprocal.com/...?ref=<slug>) in public.affiliate_clicks, so creators and
 * the ERP can see clicks next to sign-ups and paying users.
 *
 * Only approved creators are counted, and each analytics session counts once
 * per creator. Always answers 204 so the beacon never shows an error.
 */

import { type NextRequest } from "next/server";
import { rateLimit } from "@/lib/interviewTools/server";
import { db } from "@/lib/alerts/server";
import { SLUG_RE } from "@/lib/creators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const done = () => new Response(null, { status: 204 });

export async function POST(req: NextRequest) {
  if (!rateLimit(req, "creators-click", 30, 10 * 60 * 1000)) return done();

  let body: Record<string, unknown>;
  try { body = JSON.parse(await req.text()); } catch { return done(); }

  const slug = String(body.slug ?? "").toLowerCase();
  const sid = String(body.sid ?? "").slice(0, 64) || null;
  const path = String(body.path ?? "/").slice(0, 300);
  if (!SLUG_RE.test(slug)) return done();

  const client = db();
  if (!client) return done();

  try {
    const { data: aff } = await client.from("affiliates").select("id").eq("slug", slug).eq("status", "approved").maybeSingle();
    if (!aff) return done();
    if (sid) {
      const { data: seen } = await client.from("affiliate_clicks").select("id").eq("affiliate_id", aff.id).eq("sid", sid).limit(1);
      if (seen && seen.length > 0) return done();
    }
    await client.from("affiliate_clicks").insert({ affiliate_id: aff.id, sid, path });
  } catch (e) {
    console.error("[creators/click]", e instanceof Error ? e.message : e);
  }
  return done();
}
