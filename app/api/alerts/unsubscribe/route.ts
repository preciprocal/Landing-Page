/**
 * app/api/alerts/unsubscribe/route.ts
 *
 * GET  ?t=<signed token> -> unsubscribes, then shows /alerts/unsubscribed.
 * POST ?t=<signed token> -> the one-click unsubscribe mail apps send
 *                           (List-Unsubscribe-Post, RFC 8058).
 * Stops every free-tool alert for the address and takes it off the
 * newsletter list. The token is signed (lib/alerts/server.ts).
 */

import { NextResponse } from "next/server";
import { readUnsubscribeToken, unsubscribe } from "@/lib/alerts/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function run(req: Request): Promise<boolean> {
  const email = readUnsubscribeToken(new URL(req.url).searchParams.get("t"));
  return email ? unsubscribe(email) : false;
}

export async function GET(req: Request) {
  const ok = await run(req);
  return NextResponse.redirect(new URL(`/alerts/unsubscribed${ok ? "" : "?error=1"}`, req.url), 303);
}

export async function POST(req: Request) {
  const ok = await run(req);
  return new NextResponse(null, { status: ok ? 200 : 400 });
}
