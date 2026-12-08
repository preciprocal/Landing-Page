"use client";

/**
 * components/ReferralCapture.tsx
 *
 * Creator affiliate links: preciprocal.com/<any page>?ref=<slug>.
 *
 * On arrival with a valid ?ref, the slug is remembered in localStorage for
 * CREATOR_PROGRAM.referralWindowDays (the newest link wins) and one click is
 * logged for that creator (/api/creators/click). From then on, every link into
 * app.preciprocal.com gets pr_ref=<slug> added at the moment it is used, next
 * to the pr_sid/pr_vid the analytics client adds, so the app can credit the
 * creator when the account is created (Dashboard: signup_attribution.ref and
 * profiles.referred_by_affiliate).
 *
 * This storage exists only to credit the creator whose link the visitor
 * followed, so it is not behind the cookie banner (see the Privacy Policy,
 * "Creator referral links"). Mounted once from app/layout.tsx.
 */

import { useEffect } from "react";
import { currentSessionId } from "@/lib/analytics/client";
import { CREATOR_PROGRAM, REF_STORAGE_KEY, SLUG_RE } from "@/lib/creators";

const WINDOW_MS = CREATOR_PROGRAM.referralWindowDays * 86_400_000;

function readRef(): string | null {
  try {
    const raw = localStorage.getItem(REF_STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { slug?: string; at?: number };
    if (!v.slug || !SLUG_RE.test(v.slug) || !v.at || Date.now() - v.at > WINDOW_MS) {
      localStorage.removeItem(REF_STORAGE_KEY);
      return null;
    }
    return v.slug;
  } catch {
    return null;
  }
}

function tagAppLink(target: EventTarget | null) {
  const a = (target as Element | null)?.closest?.('a[href*="app.preciprocal.com"]') as HTMLAnchorElement | null;
  if (!a) return;
  const slug = readRef();
  if (!slug) return;
  try {
    const url = new URL(a.href);
    if (url.searchParams.get("pr_ref") === slug) return;
    url.searchParams.set("pr_ref", slug);
    a.setAttribute("href", url.toString());
  } catch {
    /* leave the link as authored */
  }
}

export default function ReferralCapture() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = (params.get("ref") ?? "").trim().toLowerCase();
    if (SLUG_RE.test(slug)) {
      try {
        localStorage.setItem(REF_STORAGE_KEY, JSON.stringify({ slug, at: Date.now() }));
      } catch {
        /* storage blocked: the code at checkout still credits the creator */
      }
      // Give the analytics client a moment to open its session, so the click
      // carries the session id and counts once per visit.
      const t = window.setTimeout(() => {
        const body = JSON.stringify({ slug, sid: currentSessionId(), path: window.location.pathname });
        if (!navigator.sendBeacon?.("/api/creators/click", body)) {
          fetch("/api/creators/click", { method: "POST", body, keepalive: true }).catch(() => {});
        }
      }, 800);
      return () => window.clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    // Tag app links just before they are followed: pointer, keyboard focus and
    // the click itself, so links rendered after load are covered too.
    const onEvent = (e: Event) => tagAppLink(e.target);
    document.addEventListener("pointerdown", onEvent, true);
    document.addEventListener("focusin", onEvent, true);
    document.addEventListener("click", onEvent, true);
    return () => {
      document.removeEventListener("pointerdown", onEvent, true);
      document.removeEventListener("focusin", onEvent, true);
      document.removeEventListener("click", onEvent, true);
    };
  }, []);

  return null;
}
