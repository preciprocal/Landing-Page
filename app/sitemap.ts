import type { MetadataRoute } from "next";
import { ALL_ROLES, ALL_COMPANIES, BLOG_POSTS, SITE_URL } from "@/lib/constants";
import { CONTENT_SNAPSHOTS } from "@/lib/contentFreshness";
import { OPT_GUIDES } from "@/lib/optGuides";
import { H1B_SPONSORS } from "@/lib/h1bSponsors";

/**
 * sitemap.ts
 *
 * Changes in this version:
 *  - Added /about, /roadmap, /faq, /privacy, /terms static pages
 *  - Added /contact page
 *  - Sharpened lastModified dates for all static pages
 *  - Updated blog priority to 0.7 (from 0.65), new high-quality posts added
 *  - Visa/immigration posts boosted to 0.82 (high commercial intent)
 *  - RESTORED /salary-guide, /cover-letter-examples, /resume-tips programmatic
 *    sections. These were dropped when the pages did not exist, but all three
 *    have since been rebuilt and prerender 41 role pages each. Leaving them out
 *    left 126 real pages with no sitemap entry and no inbound internal link,
 *    which is what GSC reported as "Crawled - currently not indexed".
 *  - Fixed /alternatives/resume-worded-alternative -> resumeworded-alternative.
 *    The hyphenated URL has never existed; it was a sitemap-only 404.
 *  - Kept /alternatives comparison pages at high priority (buying-intent traffic)
 *  - Switched blog section from ALL_BLOG_SLUGS to BLOG_POSTS so each post
 *    uses its own updatedAt date rather than "now"
 *
 * DEPLOY NOTE: After deploying, go to Search Console -> Sitemaps and
 * re-submit https://preciprocal.com/sitemap.xml to trigger re-crawl.
 */

const VISA_SLUGS = new Set([
  "ead-card-f1-visa-opt-complete-guide-2026",
  "how-to-stop-the-clock-f1-students-opt-2026",
  "h1b-visa-complete-guide-2026",
  "l1-visa-complete-guide-2026",
  "o1-visa-extraordinary-ability-guide-2026",
  "tn-visa-canada-mexico-professionals-2026",
  "green-card-employment-based-pathways-2026",
  "how-to-get-job-with-visa-sponsorship-2026",
  "us-visa-policy-updates-2026",
  "ead-renewal-2026-automatic-extension-ended",
  "how-to-check-your-visa-status-2026",
]);

/**
 * One flat sitemap at /sitemap.xml.
 *
 * This used to emit four tiered sitemaps via generateSitemaps(), which put the
 * real URLs at /sitemap/0.xml..3.xml and left /sitemap.xml, the address named in
 * robots.txt, serving an empty <urlset>. A single file is also well inside the
 * 50,000 URL limit at ~291 URLs, so the tiering bought crawl-budget nuance at
 * the cost of the sitemap actually working.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  /**
   * Stable content dates.
   *
   * These used to be `now`, which meant every deploy stamped 224 of the 290
   * URLs (77%) with the build timestamp, telling Google that three quarters of
   * the site changed every time we pushed. Google only uses lastmod to
   * prioritise crawling when it judges the values reliable, and a sitemap that
   * always claims "just changed" is the textbook unreliable case, so the signal
   * gets discounted for the whole file. With 141 URLs sitting in "Discovered,
   * currently not indexed", that signal is exactly what we want working.
   *
   * BUMP THESE BY HAND when the underlying content actually changes, not on
   * every deploy. The date should answer "when did the text on these pages
   * last genuinely change?"
   */
  const CONTENT_UPDATED = {
    /** getRoleInterviewQuestions in lib/roleContent.ts; titles moved to 2027 on 2026-12-06 */
    interviewQuestions: new Date("2026-12-06"),
    /** COMPANY_META expansion to 56 employers; titles moved to 2027 on 2026-12-06 */
    companies: new Date("2026-12-06"),
    /** ROLE_KEYWORDS, ROLE_NOTES and CATEGORY_PROFILES rewrite; titles moved to 2027 on 2026-12-06 */
    resumeTips: new Date("2026-12-06"),
    coverLetterExamples: new Date("2026-12-06"),
    /** CATEGORY_NEGOTIATION and the added prose sections */
    salaryGuide: new Date("2026-09-10"),
    /** Hub pages change whenever their section does */
    hubs: new Date("2026-09-10"),
  } as const;

  const staticPages: MetadataRoute.Sitemap = [
    // ── Core ────────────────────────────────────────────────────────────────
    {
      url: SITE_URL,
      lastModified: new Date("2026-10-14"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      // Hub linking to every tool page, so it carries internal link equity down
      // to them and targets category-level queries they do not.
      url: `${SITE_URL}/features`,
      lastModified: new Date("2026-09-19"),
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/ai-mock-interview`,
      lastModified: new Date("2026-05-08"),
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/cover-letter-generator`,
      lastModified: new Date("2026-05-08"),
      changeFrequency: "monthly",
      priority: 0.92,
    },
    {
      url: `${SITE_URL}/free-ats-checker`,
      lastModified: new Date("2026-12-03"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      // Self-canonical page that was missing from the sitemap entirely.
      url: `${SITE_URL}/pricing`,
      lastModified: new Date("2026-06-05"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/how-it-works`,
      lastModified: new Date("2026-11-09"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // ── Tool landing pages ───────────────────────────────────────────────────
    // One page per product surface. Previously 8 of the 11 tools had no page at
    // all, so there was nothing for Google to rank against those keywords.
    ...[
      "linkedin-profile-optimizer",
      "resume-tailoring",
      "auto-apply",
      "job-application-tracker",
      "interview-study-planner",
      "cold-email-generator",
      "recruiter-contact-finder",
      "interview-debrief",
      "chrome-extension",
    ].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: new Date("2026-08-30"),
      changeFrequency: "monthly" as const,
      priority: 0.88,
    })),
    // ── Audience pages and free tools ───────────────────────────────────────
    // Added October 2026. The audience pages give the blog clusters (visa
    // guides especially) a commercial page to link to; the thank-you email
    // tool works without an account, which is what earns links.
    ...[
      "for/international-students",
      "for/new-grads",
      "for/career-changers",
      "for/laid-off",
      "thank-you-email-after-interview",
      "interview-question-predictor",
    ].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: new Date("2026-10-13"),
      changeFrequency: "monthly" as const,
      priority: 0.88,
    })),
    // ── Visa rule trackers ───────────────────────────────────────────────────
    // lastModified follows the date the rules were last re-verified, which is
    // also the date the page displays, so the two cannot disagree.
    ...["new-h1b-rules", "new-opt-rules"].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: new Date(CONTENT_SNAPSHOTS["visa-rule-trackers"].checkedAt),
      changeFrequency: "weekly" as const,
      priority: 0.88,
    })),
    // ── OPT guide cluster ────────────────────────────────────────────────────
    // The hub plus every guide in lib/optGuides.ts (minus the rule tracker,
    // listed above). Dated by the "opt-guides" re-verification.
    // Guides checked on their own date use it instead.
    // The hub lists every guide, so it changes when the newest one does.
    ...[{ href: "/opt", checked: OPT_GUIDES.reduce<string | undefined>((a, g) => (g.checked && (!a || g.checked > a) ? g.checked : a), undefined) }, ...OPT_GUIDES.filter((g) => g.href.startsWith("/opt/"))].map((g) => ({
      url: `${SITE_URL}${g.href}`,
      lastModified: new Date(g.checked ?? CONTENT_SNAPSHOTS["opt-guides"].checkedAt),
      changeFrequency: "monthly" as const,
      priority: g.href === "/opt" ? 0.88 : 0.85,
    })),
    // ── Interview prep hubs ──────────────────────────────────────────────────
    {
      url: `${SITE_URL}/interview-questions`,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 0.88,
    },
    {
      url: `${SITE_URL}/interview-prep`,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    // ── Content ──────────────────────────────────────────────────────────────
    {
      url: `${SITE_URL}/blog`,
      lastModified: new Date(BLOG_POSTS.reduce((a, b) => (a > (b.updatedAt ?? b.publishedAt) ? a : (b.updatedAt ?? b.publishedAt)), "2026-01-01")),
      changeFrequency: "weekly",
      priority: 0.82,
    },
    // ── Programmatic hubs ────────────────────────────────────────────────────
    {
      url: `${SITE_URL}/resume-tips`,
      lastModified: CONTENT_UPDATED.resumeTips,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/salary-guide`,
      lastModified: CONTENT_UPDATED.salaryGuide,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/cover-letter-examples`,
      lastModified: CONTENT_UPDATED.coverLetterExamples,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: new Date("2026-10-14"),
      changeFrequency: "monthly",
      priority: 0.72,
    },
    // ── Company pages ────────────────────────────────────────────────────────
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date("2026-06-05"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/roadmap`,
      lastModified: new Date("2026-06-05"),
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date("2026-11-09"),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/support`,
      lastModified: new Date("2026-11-09"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/creators`,
      lastModified: new Date("2026-12-07"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    // ── Alternatives / Comparison pages ─────────────────────────────────────
    // High commercial intent, searchers are in buying mode.
    {
      url: `${SITE_URL}/alternatives/final-round-ai-alternative`,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 0.82,
    },
    {
      url: `${SITE_URL}/alternatives/jobscan-alternative`,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 0.78,
    },
    {
      url: `${SITE_URL}/alternatives/resumeworded-alternative`,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 0.78,
    },
    {
      // Hub for the comparison pages. Every comparison page's breadcrumb schema
      // already pointed here before this route existed.
      url: `${SITE_URL}/alternatives`,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Comparison pages added September 2026. Pricing in these pages was checked
    // against public sources at that date and needs periodic re-verification.
    ...[
      "jobright-alternative",
      "teal-alternative",
      "careerflow-alternative",
      "kickresume-alternative",
      "enhancv-alternative",
      "rezi-alternative",
      "huntr-alternative",
      "big-interview-alternative",
      "interviewing-io-alternative",
      "simplify-alternative",
    ].map((slug) => ({
      url: `${SITE_URL}/alternatives/${slug}`,
      // Every comparison's title moved from 2026 to 2027 on 2026-12-06.
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly" as const,
      priority: 0.78,
    })),
    // ── Legal ────────────────────────────────────────────────────────────────
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date("2026-12-07"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: new Date("2026-11-18"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  // Dynamic role pages, 40+ roles, high keyword value
  const rolePages: MetadataRoute.Sitemap = ALL_ROLES.map((role) => ({
    url: `${SITE_URL}/interview-questions/${role}`,
    lastModified: CONTENT_UPDATED.interviewQuestions,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  // Dynamic company prep pages, 20 companies
  const companyPages: MetadataRoute.Sitemap = ALL_COMPANIES.map((company) => ({
    url: `${SITE_URL}/interview-prep/${company}`,
    lastModified: CONTENT_UPDATED.companies,
    changeFrequency: "monthly" as const,
    priority: 0.78,
  }));

  // "Does <company> sponsor H-1B?" pages, rebuilt daily from USCIS data.
  const sponsorPages: MetadataRoute.Sitemap = H1B_SPONSORS.map((s) => ({
    url: `${SITE_URL}/opt/h1b-sponsors/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Programmatic role pages for the three rebuilt sections, 41 roles each.
  // Each hub links to all of its children, so these are crawlable once the
  // hub itself is reachable from the sitemap and the footer.
  const programmaticPages: MetadataRoute.Sitemap = (
    ["resume-tips", "salary-guide", "cover-letter-examples"] as const
  ).flatMap((section) =>
    ALL_ROLES.map((role) => ({
      url: `${SITE_URL}/${section}/${role}`,
      lastModified:
        section === "salary-guide"
          ? CONTENT_UPDATED.salaryGuide
          : section === "resume-tips"
          ? CONTENT_UPDATED.resumeTips
          : CONTENT_UPDATED.coverLetterExamples,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }))
  );

  // Blog posts, each post uses its own updatedAt for accurate lastModified.
  // Visa / immigration posts boosted to 0.82 (high-intent audience).
  const blogPages: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: VISA_SLUGS.has(post.slug) ? 0.82 : 0.7,
  }));

  // ── Split into crawl tiers ────────────────────────────────────────────────
  //
  // 141 URLs were sitting in "Discovered, currently not indexed", meaning
  // Google had queued them and not yet fetched them. That is crawl budget
  // rationing on a domain it does not rate highly yet, and a single flat list
  // of 290 URLs gives it no way to tell which ones matter.
  //
  // Splitting by value does two things. Google gets an ordering signal, and
  // Search Console reports indexed counts per sitemap, so you can actually see
  // which tier is being picked up rather than watching one aggregate number.
  //
  // Submit them in order in Search Console: tier 0 first, then 1, and leave 3
  // until the earlier tiers are landing.
  const commercial = new Set([
    "/", "/pricing", "/how-it-works", "/features",
    "/ai-mock-interview", "/cover-letter-generator", "/free-ats-checker",
    "/linkedin-profile-optimizer", "/resume-tailoring", "/auto-apply", "/job-application-tracker",
    "/interview-study-planner", "/cold-email-generator", "/recruiter-contact-finder",
    "/interview-debrief", "/chrome-extension",
    "/for/international-students", "/for/new-grads", "/for/career-changers",
    "/for/laid-off", "/thank-you-email-after-interview", "/interview-question-predictor",
  ].map((p) => (p === "/" ? SITE_URL : `${SITE_URL}${p}`)));

  const isAlternative = (u: string) => u.startsWith(`${SITE_URL}/alternatives`);
  const isLegalOrCorp = (u: string) =>
    ["/privacy", "/terms", "/about", "/contact", "/support", "/roadmap", "/faq"].some(
      (p) => u === `${SITE_URL}${p}`
    );

  // Tier 0: pages that convert, plus the comparison pages, which carry the
  // highest commercial intent of anything on the site.
  const tier0 = [
    ...staticPages.filter((p) => commercial.has(String(p.url)) || isAlternative(String(p.url))),
  ];

  // Tier 1: blog. The visa guides are the most linkable thing here, and links
  // are what eventually lifts crawl priority for everything else.
  const tier1 = [
    ...staticPages.filter(
      (p) =>
        [`${SITE_URL}/new-h1b-rules`, `${SITE_URL}/new-opt-rules`].includes(String(p.url)) ||
        String(p.url) === `${SITE_URL}/opt` ||
        String(p.url).startsWith(`${SITE_URL}/opt/`)
    ),
    ...blogPages,
    ...staticPages.filter((p) => String(p.url) === `${SITE_URL}/blog`),
  ];

  // Tier 2: company and role interview pages. Real hand-written depth.
  const tier2 = [
    ...companyPages,
    ...sponsorPages,
    ...rolePages,
    ...staticPages.filter((p) =>
      [`${SITE_URL}/interview-prep`, `${SITE_URL}/interview-questions`].includes(String(p.url))
    ),
  ];

  // Tier 3: the programmatic long tail, plus low-value legal and corporate
  // pages. These are the weakest pages on the site and the ones whose
  // same-category near-duplication is still unresolved, so they should be the
  // last thing competing for crawl budget.
  const claimed = new Set(
    [...tier0, ...tier1, ...tier2].map((p) => String(p.url))
  );
  const tier3 = [
    ...programmaticPages,
    ...staticPages.filter((p) => !claimed.has(String(p.url)) && (isLegalOrCorp(String(p.url)) || true)),
  ];

  // The tier order is preserved as the ordering of the single file: most
  // commercially important first. Ordering is not a ranking signal, but it
  // keeps the file readable when diffing what changed.
  return [...tier0, ...tier1, ...tier2, ...tier3];
}