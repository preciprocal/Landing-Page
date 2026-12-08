/**
 * lib/creators.ts
 *
 * The creator affiliate program, in one place. The /creators page, its terms
 * and the referral capture all read these numbers, and they must match what
 * the app (Dashboard: Stripe webhook commissions) and the ERP (approval,
 * Stripe promotion codes, payouts) actually do. Owner decisions, 2026-12-07.
 *
 * Client-safe: no server imports.
 */

import { TIERS } from "@/lib/pricing";

export const CREATOR_PROGRAM = {
  /** Share of each paid Pro or Premium subscription invoice. */
  commissionRate: 0.3,
  /** Paid invoices per referred user that earn commission. */
  commissionMonths: 12,
  /** Discount the creator's code gives a viewer on their first paid month. */
  viewerDiscountPercent: 10,
  /** Days a commission is held before it can be paid (refund windows are 30). */
  holdDays: 60,
  /** Smallest payout. */
  minPayoutUsd: 25,
  /** How long a referral link is remembered in the visitor's browser. */
  referralWindowDays: 60,
  payoutMethods: ["PayPal", "Wise"] as const,
} as const;

const price = (id: "pro" | "premium") => TIERS.find((t) => t.id === id)!.priceUsd;

/** What a creator earns a month for one referred user on each plan, in USD. */
export const MONTHLY_EARNING = {
  pro: Math.round(price("pro") * CREATOR_PROGRAM.commissionRate * 100) / 100,
  premium: Math.round(price("premium") * CREATOR_PROGRAM.commissionRate * 100) / 100,
  proPrice: price("pro"),
  premiumPrice: price("premium"),
};

/** A referral slug as it appears in ?ref=<slug>. */
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

/** Key in localStorage that holds the remembered referral. */
export const REF_STORAGE_KEY = "pr_ref";

/** A creator code: what viewers type at checkout. Matches the ERP (lib/creators-shared.ts). */
export const CODE_RE = /^[A-Z0-9]{3,20}$/;

/**
 * Codes the app already uses (the Dashboard's validate-promo list) plus the
 * shared creator coupon. A creator code must not shadow one. Keep in step with
 * RESERVED_CODES in the ERP.
 */
export const RESERVED_CODES = new Set([
  "NEU15", "BU15", "BC15", "MIT15", "HARVARD15", "UMASS15", "TUFTS15", "WENTWORTH15", "YALE15", "UCONN15",
  "WESLEYAN15", "FAIRFIELD15", "QUINNIPIAC15", "NYU15", "COLUMBIA15", "CORNELL15", "SYRACUSE15", "FORDHAM15",
  "RIT15", "SUNY15", "CUNY15", "RUTGERS15", "PRINCETON15", "NJIT15", "STEVENS15", "SETON15", "UNH15",
  "DARTMOUTH15", "STUDENT20", "WELCOME10", "LAUNCH50", "CREATOR10",
]);

/** Upper-cases and strips a typed code to letters and digits. */
export const normCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "");
