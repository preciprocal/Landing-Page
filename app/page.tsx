/**
 * app/page.tsx - Landing page (root route)
 *
 * SEO changes from original:
 *   - Added WebSiteJsonLd (enables Google Sitelinks Search Box)
 *   - Added FAQJsonLd here (moved from layout.tsx - it belongs on homepage only)
 *   - Richer keywords in metadata
 *   - Stronger description (includes price + guarantee for CTR)
 *   - All section-level aria-labels added for accessibility + crawlability
 *
 * NOTE: The Hero component already renders a <h1>. Every other section should
 * use <h2> for its heading - see each component's internal markup.
 */

import type { Metadata } from "next";
import { WebSiteJsonLd, FAQJsonLd } from "@/components/JsonLd";
import { LANDING_FAQS } from "@/lib/faqs";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProblemSection from "@/components/ProblemSection";
import BentoFeatures from "@/components/BentoFeatures";
import Pricing from "@/components/Pricing";
import FAQSection from "@/components/FAQSection";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import ScrollToast from "@/components/ScrollToast";
import ProductFilm from "@/components/film/ProductFilm";
import FreeToolsStrip from "@/components/FreeToolsStrip";

export const metadata: Metadata = {
  // Page-level overrides (layout.tsx handles the base/template)
  // Matched to real searches (Google suggestions, 2026-12-01): "ai job search",
  // "jobs for international students in usa", "opt job search",
  // "h1b sponsorship companies", "ai mock interview".
  title: { absolute: "AI Job Search for International Students on OPT | Preciprocal" },
  description:
    "AI job search for F-1 students on OPT: your resume tailored to each job, AI mock interviews, and H-1B sponsor and E-Verify checks before you apply. Free plan.",

  keywords: [
    "AI job search",
    "jobs for international students in USA",
    "OPT jobs for international students",
    "H-1B sponsorship jobs",
    "H-1B sponsor checker",
    "OPT job search",
    "F-1 OPT jobs",
    "international student job search",
    "OPT unemployment days",
    "STEM OPT jobs",
    "AI mock interview",
    "resume ATS scorer",
    "cover letter generator",
    "career prep tool for students",
    "interview prep platform",
    "career prep AI",
    "ATS resume checker free",
    "mock interview practice",
    "job application tracker",
    "FAANG interview prep",
    "preciprocal",
  ],

  openGraph: {
    title: "Preciprocal: AI Job Search for F-1 Students on OPT",
    description:
      "Resumes tailored to each job, AI mock interviews, and H-1B sponsor and E-Verify checks on every employer. Get hired on OPT before time runs out. Free plan.",
    url: "https://preciprocal.com",
    siteName: "Preciprocal",
    images: [
      {
        url: "https://preciprocal.com/og-image-v3.png",
        width: 1200,
        height: 630,
        alt: "Preciprocal: Your OPT clock is running. Land the job before it runs out.",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Preciprocal: AI Job Search for F-1 Students on OPT",
    description:
      "Tailored resumes, AI mock interviews, and H-1B sponsor and E-Verify checks. Get hired on OPT before time runs out.",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", alt: "Preciprocal" }],
  },

  alternates: {
    canonical: "https://preciprocal.com",
  },
};

export default function Home() {
  return (
    <>
      {/* WebSiteJsonLd enables Sitelinks Search Box in Google */}
      <WebSiteJsonLd />

      {/* FAQJsonLd belongs on the homepage only - moved from layout.tsx    */}
      {/* Having it in layout was injecting homepage FAQ schema into every  */}
      {/* page on the site, causing Search Console schema validation errors */}
      <FAQJsonLd items={LANDING_FAQS} />

      <Navbar />

      <main>
        {/* 1. Hero - contains the single <h1> for this page */}
        <div data-section="hero" data-section-name="Hero">
          <Hero />
        </div>

        {/* 1b. Product demo - visually part of hero */}
        <div id="demo" data-section="product-demo" data-section-name="Product demo" className="scroll-mt-20">
          <ProductFilm />
        </div>

        {/* 4. Problem - pain point */}
        <section data-section="problem" data-section-name="Problem" aria-label="The job search problem">
          <ProblemSection />
        </section>

        {/* 5. Solution - bento feature grid */}
        <section id="features" data-section="features" data-section-name="Features" aria-label="Product features">
          <BentoFeatures />
        </section>

        {/* 6b. Free tools and guide hubs - a no-account way in, and the
            homepage's only contextual internal links. */}
        <section data-section="free-tools" data-section-name="Free tools" aria-label="Free tools and guides">
          <FreeToolsStrip />
        </section>

        {/* 9. Pricing */}
        <section id="pricing" data-section="pricing" data-section-name="Pricing" aria-label="Pricing plans">
          <Pricing />
        </section>

        {/* 10. FAQ */}
        <div data-section="faq" data-section-name="FAQ">
          <FAQSection />
        </div>

        {/* 11. Final CTA */}
        <section data-section="final-cta" data-section-name="Final CTA" aria-label="Get started">
          <FinalCTA />
        </section>
      </main>

      <Footer />

      {/* Scroll-triggered toast for .edu users - fires after 20s */}
      <ScrollToast />
    </>
  );
}