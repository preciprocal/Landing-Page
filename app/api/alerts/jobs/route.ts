/**
 * app/api/alerts/jobs/route.ts
 *
 * GET ?n=<name>&n=<name> -> { tracked, name, open } for the first name whose
 * employer's job board the feed reads. The employer lookup asks this before
 * offering "Email me new jobs at ...", so the offer only appears when we can
 * keep it. Exact key match only (normalizeCompany), never a prefix.
 */

import { NextResponse } from "next/server";
import { normalizeCompany } from "@/lib/everify";
import { alertsLive, jobsAt, loadFeed } from "@/lib/alerts/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const none = NextResponse.json({ tracked: false });
  if (!(await alertsLive())) return none;
  const names = new URL(req.url).searchParams.getAll("n").map((n) => n.slice(0, 120)).slice(0, 4);
  const feed = await loadFeed();
  if (!feed) return none;
  for (const n of names) {
    const k = normalizeCompany(n);
    if (k && feed.boards.has(k)) {
      const open = jobsAt(feed, k);
      return NextResponse.json(
        { tracked: true, name: open[0]?.c ?? n, open: open.length },
        { headers: { "Cache-Control": "public, s-maxage=1800" } },
      );
    }
  }
  return none;
}
