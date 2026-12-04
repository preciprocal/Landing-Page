/**
 * lib/alerts/server.ts
 *
 * Email alerts from the free tools (no account): storage, sending, signed
 * unsubscribe links and the job feed the employer alerts read.
 * Table: public.tool_alerts (supabase/tool_alerts.sql). Server-only.
 *
 * Needs, besides the Supabase pair the site already has:
 *   RESEND_API_KEY   the same Resend key the app sends with
 *   CRON_SECRET      signs unsubscribe links and guards /api/cron/alerts
 *                    (Vercel sends it to the cron by itself)
 *   ALERTS_EMAIL_FROM optional; defaults to Preciprocal <alerts@preciprocal.com>
 * Without them alertsReady() is false and the tools show no alert form.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { SITE_URL } from "@/lib/site";

export const TABLE = "tool_alerts";
export type AlertKind = "opt-day" | "employer-jobs" | "ats-report";

let cached: SupabaseClient | null | undefined;

export function db(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  cached = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return cached;
}

const secret = () => process.env.CRON_SECRET ?? "";

/** Everything needed to store, send and unsubscribe is configured. */
export function alertsReady(): boolean {
  return !!db() && !!process.env.RESEND_API_KEY && secret().length >= 16;
}

let tableOk: { ok: boolean; at: number } | null = null;

/** alertsReady() and the table exists (supabase/tool_alerts.sql has been run). Cached 10 minutes. */
export async function alertsLive(): Promise<boolean> {
  if (!alertsReady()) return false;
  if (tableOk && Date.now() - tableOk.at < 10 * 60 * 1000) return tableOk.ok;
  const { error } = await db()!.from(TABLE).select("id", { head: true, count: "exact" }).limit(1);
  if (error) console.error("[alerts] table check failed", error.message || error.code);
  tableOk = { ok: !error, at: Date.now() };
  return tableOk.ok;
}

export const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
export const normEmail = (e: string) => e.trim().toLowerCase();

export function ipHash(req: Request): string {
  const h = req.headers;
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`tool-alert|${ip}|${process.env.ANALYTICS_SALT ?? "unsalted-dev"}`).digest("hex");
}

// ── Unsubscribe links ────────────────────────────────────────────────────────
// The email is inside the signed message, so a link cannot be edited to
// unsubscribe someone else. No login, no confirmation step.

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const sig = (email: string) => createHmac("sha256", secret()).update(`unsub|${email}`).digest("base64url").slice(0, 22);

export function unsubscribeToken(email: string): string {
  return `${b64(email)}.${sig(email)}`;
}

export function unsubscribeUrl(email: string): string {
  return `${SITE_URL}/api/alerts/unsubscribe?t=${unsubscribeToken(email)}`;
}

/** The email a token was made for, or null if it was not made by us. */
export function readUnsubscribeToken(t: string | null): string | null {
  if (!t || !secret()) return null;
  const [a, s] = t.split(".");
  if (!a || !s) return null;
  let email: string;
  try { email = Buffer.from(a, "base64url").toString("utf8"); } catch { return null; }
  const want = Buffer.from(sig(email));
  const got = Buffer.from(s);
  return want.length === got.length && timingSafeEqual(want, got) ? email : null;
}

/** Stops every alert for the address and takes it off the newsletter list. */
export async function unsubscribe(email: string): Promise<boolean> {
  const client = db();
  if (!client) return false;
  const now = new Date().toISOString();
  const a = await client.from(TABLE).update({ unsubscribed_at: now }).eq("email", email).is("unsubscribed_at", null);
  const b = await client.from("newsletter_subscribers").update({ subscribed: false }).eq("email", email);
  if (a.error) console.error("[alerts] unsubscribe failed", a.error.message);
  if (b.error) console.error("[alerts] newsletter unsubscribe failed", b.error.message);
  return !a.error;
}

// ── Sending ──────────────────────────────────────────────────────────────────

export interface Email { subject: string; html: string; text: string }

/** Sends through Resend's HTTP API. Never throws. */
export async function sendEmail(to: string, email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const unsub = unsubscribeUrl(to);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.ALERTS_EMAIL_FROM || "Preciprocal <alerts@preciprocal.com>",
        to,
        reply_to: process.env.ALERTS_REPLY_TO || "support@preciprocal.com",
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: {
          "List-Unsubscribe": `<${unsub}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) console.error("[alerts] resend", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) {
    console.error("[alerts] resend failed", (e as Error).message);
    return false;
  }
}

// ── The job feed (written by the app's jobs-sync, Storage bucket "jobs") ─────

export interface FeedJob {
  t: string; // title
  c: string; // employer display name
  k: string; // employer key, normalizeCompany()
  l: string; // location
  u: string; // the employer's own posting URL
  p: string; // first published, YYYY-MM-DD
}
interface Feed { jobs: FeedJob[]; boards: Set<string>; at: number }

let feed: Feed | null = null;
const FEED_TTL = 60 * 60 * 1000;

/** Live postings and the set of employers whose boards are read. Cached an hour. */
export async function loadFeed(): Promise<Feed | null> {
  if (feed && Date.now() - feed.at < FEED_TTL) return feed;
  const client = db();
  if (!client) return null;
  try {
    const read = async (path: string) => {
      const { data, error } = await client.storage.from("jobs").download(path);
      if (error || !data) throw new Error(`${path}: ${error?.message ?? "missing"}`);
      return Buffer.from(await data.arrayBuffer());
    };
    const pointer = JSON.parse((await read("current.json")).toString("utf8")) as { version: string };
    const body = JSON.parse(gunzipSync(await read(`v/${pointer.version}/jobs.json.gz`)).toString("utf8")) as { jobs: FeedJob[] };
    const boardsFile = JSON.parse((await read("boards.json")).toString("utf8")) as { boards?: { key?: string }[] };
    const boards = new Set<string>((boardsFile.boards ?? []).map((b) => b.key).filter((k): k is string => !!k));
    for (const j of body.jobs) boards.add(j.k);
    feed = { jobs: body.jobs, boards, at: Date.now() };
    return feed;
  } catch (e) {
    console.error("[alerts] job feed unavailable", (e as Error).message);
    return feed; // a stale copy beats none
  }
}

/** Postings at one employer, newest first, optionally only those on or after `since`. */
export function jobsAt(f: Feed, key: string, since?: string): FeedJob[] {
  return f.jobs.filter((j) => j.k === key && (!since || j.p >= since)).sort((a, b) => b.p.localeCompare(a.p));
}
