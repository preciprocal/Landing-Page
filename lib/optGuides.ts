/**
 * lib/optGuides.ts
 *
 * The /opt topic cluster. One list drives the in-page guide nav, the /opt hub,
 * the footer and the sitemap, so a new guide only needs adding here to be
 * linked from every page in the cluster.
 *
 * Guides checked on their own date (rather than with the whole cluster, the
 * "opt-guides" snapshot in lib/contentFreshness.ts) carry `checked`, which the
 * page shows and the sitemap uses as lastmod. Bump it when you re-check.
 */

export interface OptGuideLink {
  href: string;
  label: string;
  blurb: string;
  /** YYYY-MM-DD the page was last checked against its sources. */
  checked?: string;
  /** YYYY-MM-DD the page was first published. */
  published?: string;
}

export const OPT_GUIDES: readonly OptGuideLink[] = [
  { href: "/opt/fees", label: "OPT and STEM OPT fees", blurb: "What you pay today, and the proposed $70,000 and $30,000 fees." },
  { href: "/opt/how-to-apply", label: "How to apply for OPT", blurb: "Filing windows, the I-765, and a deadline calculator." },
  { href: "/opt/unemployment-calculator", label: "OPT unemployment calculator", blurb: "Count your 90 or 150 days, and what stops the clock." },
  { href: "/opt/stem-opt-extension", label: "STEM OPT extension", blurb: "Eligibility, E-Verify, the I-983, and reporting." },
  { href: "/opt/h1b-sponsors", label: "Companies that sponsor H-1B", blurb: "Large employers ranked by USCIS H-1B approvals." },
  { href: "/opt/employer-lookup", label: "Employer lookup: E-Verify and H-1B", blurb: "Can a company hire you on OPT, STEM OPT and H-1B?" },
  { href: "/opt/qualifying-employment", label: "What counts as employment on OPT", blurb: "Related to your major, 20 hours a week, unpaid work.", published: "2026-12-10", checked: "2026-12-10" },
  { href: "/opt/changing-jobs", label: "Changing jobs on OPT and STEM OPT", blurb: "What to report, the I-983 deadlines, and gaps.", published: "2026-12-10", checked: "2026-12-10" },
  { href: "/opt/reporting", label: "OPT reporting requirements", blurb: "Every 10-day rule, validation report and evaluation.", published: "2026-12-10", checked: "2026-12-10" },
  { href: "/opt/travel", label: "Travel on OPT", blurb: "Documents to re-enter, and when not to leave.", published: "2026-12-10", checked: "2026-12-10" },
  { href: "/opt/h1b-wage-rule", label: "New H-1B wage rule", blurb: "Higher wage levels from February 9, 2027, and the lottery.", published: "2026-12-13", checked: "2026-12-13" },
  { href: "/opt/self-employment", label: "Self-employment on OPT, STEM OPT and H-1B", blurb: "When you can work for your own company." },
  { href: "/opt/cap-gap", label: "Cap-gap extension", blurb: "Staying in status from OPT to H-1B, now to April 1." },
  { href: "/new-opt-rules", label: "New OPT rules tracker", blurb: "Every pending and blocked rule change, with dates." },
];

export const getOptGuide = (href: string) => OPT_GUIDES.find((g) => g.href === href);
