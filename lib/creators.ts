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
