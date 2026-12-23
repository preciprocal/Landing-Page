import type { MetadataRoute } from "next";

/**
 * robots.ts
 *
 * Everyone may crawl the public pages; only /api/ and /admin/ are off limits.
 * /_next/ stays open because Google renders pages with those CSS, JS and image
 * files.
 *
 * AI crawlers are allowed on purpose (owner decision, 2026-12-23): the goal is
 * for ChatGPT, Claude, Gemini, Perplexity and Copilot to know about and cite
 * Preciprocal. They are named below so the choice is explicit; each also falls
 * under the "*" rule. Their crawlers, by purpose:
 *   training:   GPTBot (OpenAI), ClaudeBot (Anthropic), Google-Extended
 *               (Gemini), Applebot-Extended, CCBot (Common Crawl)
 *   AI search:  OAI-SearchBot, Claude-SearchBot, PerplexityBot
 *   user fetch: ChatGPT-User, Claude-User, Perplexity-User
 * To stop one, give it its own rule with disallow: "/".
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // Default: allow all public pages
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",     // Next.js API routes - not meant for indexing
          "/admin/",   // Any admin routes
        ],
      },
      {
        userAgent: [
          "GPTBot", "OAI-SearchBot", "ChatGPT-User",
          "ClaudeBot", "Claude-SearchBot", "Claude-User",
          "Google-Extended", "PerplexityBot", "Perplexity-User",
          "Applebot-Extended", "CCBot",
        ],
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
    ],
    sitemap: "https://preciprocal.com/sitemap.xml",
    host: "https://preciprocal.com",
  };
}