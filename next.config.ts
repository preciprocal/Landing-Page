import type { NextConfig } from "next";
import { H1B_SPONSORS } from "./lib/h1bSponsors";

/**
 * next.config.ts
 *
 * SEO redirects, all permanent (308/301) so link equity passes through.
 * Add new redirects here whenever a route is renamed or removed.
 *
 * WWW: the previous note here said www -> non-www was handled at the Vercel
 * domain level and deliberately not configured in this file. Search Console
 * showed otherwise: www.preciprocal.com/terms, /cover-letter and
 * /forgot-password were all reported as 404s while their non-www equivalents
 * resolved fine. The host-based rule below is a safety net that works whether
 * or not the Vercel domain redirect is in place. It cannot loop, because the
 * destination host is non-www and the rule only matches the www host.
 */
const nextConfig: NextConfig = {
  async redirects() {
    return [
      // ------------------------------------------------------------------
      // www -> non-www (host-based, covers every path)
      // ------------------------------------------------------------------
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.preciprocal.com" }],
        destination: "https://preciprocal.com/:path*",
        permanent: true,
      },
      // ------------------------------------------------------------------
      // Short share link for the Chrome extension (LinkedIn posts etc.).
      // Temporary (307) so the target can change without browsers caching it.
      // The on-site page about the extension stays at /chrome-extension.
      // ------------------------------------------------------------------
      {
        source: "/extension",
        destination: "https://chromewebstore.google.com/detail/preciprocal/iiomkjnpkaefapdajnabiljngkjddmoi",
        permanent: false,
      },
      // ------------------------------------------------------------------
      // The public /jobs page was removed on 2026-11-15: the job feed lives
      // in the app only for now. Temporary (307), so the URL can come back.
      // ------------------------------------------------------------------
      {
        source: "/jobs",
        destination: "/",
        permanent: false,
      },
      // ------------------------------------------------------------------
      // Role pages merged (2026-12-23): each role's salary, resume tips and
      // interview questions pages became one page at /roles/[role], built on
      // BLS wage data. See app/roles/[role]/page.tsx.
      // ------------------------------------------------------------------
      { source: "/salary-guide", destination: "/roles", permanent: true },
      { source: "/resume-tips", destination: "/roles", permanent: true },
      { source: "/interview-questions", destination: "/roles", permanent: true },
      { source: "/salary-guide/:role", destination: "/roles/:role", permanent: true },
      { source: "/resume-tips/:role", destination: "/roles/:role", permanent: true },
      { source: "/interview-questions/:role", destination: "/roles/:role", permanent: true },
      // Company pages merged (2026-12-23): employers with an H-1B sponsor page
      // have one page there, with the interview guide folded in.
      ...H1B_SPONSORS.map((sp) => ({
        source: `/interview-prep/${sp.slug}`,
        destination: `/opt/h1b-sponsors/${sp.slug}`,
        permanent: true,
      })),
      // ------------------------------------------------------------------
      // Employer lookup: was the E-Verify-only search, renamed when H-1B
      // history was added (2026-11-12).
      // ------------------------------------------------------------------
      {
        source: "/opt/e-verify-employer-search",
        destination: "/opt/employer-lookup",
        permanent: true,
      },
      // ------------------------------------------------------------------
      // Cover letter routes
      // ------------------------------------------------------------------
      // Old /cover-letter slug (Google found a 404 here).
      // This route genuinely does not exist, so the redirect stays.
      {
        source: "/cover-letter",
        destination: "/cover-letter-generator",
        permanent: true,
      },

      // ------------------------------------------------------------------
      // Dead blog slugs Google still crawls
      // ------------------------------------------------------------------
      // These three were reported as 404s in Search Console. They were never
      // published under these slugs, so they are most likely from old internal
      // links or external references. Each points at the closest live post.
      {
        source: "/blog/how-to-prepare-for-behavioral-interview",
        destination: "/blog/star-method-behavioral-interviews",
        permanent: true,
      },
      {
        source: "/blog/how-to-write-a-resume-with-no-experience",
        destination: "/blog/ats-resume-tips-new-grads",
        permanent: true,
      },
      {
        source: "/blog/resume-summary-examples-2026",
        destination: "/blog/resume-keywords-that-get-past-ats",
        permanent: true,
      },

      // ------------------------------------------------------------------
      // App routes crawled on the marketing domain
      // ------------------------------------------------------------------
      // /forgot-password lives on the app subdomain, not here. Google found it
      // on preciprocal.com and got a 404, so send it to the real page.
      {
        source: "/forgot-password",
        destination: "https://app.preciprocal.com/forgot-password",
        permanent: true,
      },

      // NOTE: /cover-letter-examples and /cover-letter-examples/:slug used to
      // be redirected here, from a period when that section had been removed.
      // The section was later rebuilt: app/cover-letter-examples/page.tsx and
      // app/cover-letter-examples/[role]/page.tsx now prerender 42 real pages
      // with their own canonicals and metadata. The redirects survived the
      // rebuild and were intercepting every one of them, which is what GSC
      // reported as "Page with redirect" (validation: Failed).
      //
      // Do not re-add a redirect for a path that has a page.tsx behind it.
    ];
  },
};

export default nextConfig;