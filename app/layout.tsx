import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { OrganizationJsonLd } from "@/components/JsonLd";
import CookieBanner from "@/components/CookieBanner";
import GoogleOneTap from "@/components/GoogleOneTap";
import Script from "next/script";
import ConsentedAnalytics from "@/components/ConsentedAnalytics";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import ReferralCapture from "@/components/ReferralCapture";
import StickyBanner from "@/components/StickyBanner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://preciprocal.com"),

  title: {
    default: "Preciprocal: AI Job Search for International Students on OPT",
    template: "%s | Preciprocal",
  },

  description:
    "AI job search for F-1 students on OPT: resumes tailored to each job, AI mock interviews, H-1B sponsor and E-Verify checks, and a job application tracker. Free plan.",

  keywords: [
    // Core product
    "AI mock interview",
    "mock interview practice for students",
    "ATS resume checker",
    "resume ATS score",
    "interview preparation for new grads",
    "AI interview practice",
    "cover letter generator",
    "career prep platform for students",
    "career preparation",
    "job tracker",
    "interview simulator",
    "entry level job search",
    "FAANG interview prep",
    "behavioral interview practice",
    "resume analyzer",
    "new grad job search",
    // Alternative signals
    "Jobscan alternative",
    "Resume Worded alternative",
    "Final Round AI alternative",
    "free ATS checker",
    "mock interview tool free",
    "AI cover letter generator",
    "cover letter generator free",
    "cover letter generator for students",
    // International student signals, now supported by blog content
    "F1 student job search",
    "OPT job search",
    "international student career",
    "H1B sponsorship jobs",
    "visa sponsorship job search",
    "EAD card OPT",
    "STEM OPT extension",
    "job search for international graduates",
  ],

  authors: [{ name: "Preciprocal", url: "https://preciprocal.com" }],
  creator: "Preciprocal",
  publisher: "Preciprocal",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://preciprocal.com",
    siteName: "Preciprocal",
    title: "Preciprocal: AI Career Prep Platform for Students and New Grads",
    description:
      "AI mock interviews, ATS resume scoring, cover letters, study plans and job tracking. Built for students and new grads. From $9.99/mo.",
    images: [
      {
        url: "https://preciprocal.com/og-image-v3.png",
        width: 1200,
        height: 630,
        alt: "Preciprocal: Your OPT clock is running. Land the job before it runs out.",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    site: "@preciprocal",
    creator: "@preciprocal",
    title: "Preciprocal: AI Career Prep Platform for Students and New Grads",
    description:
      "AI mock interviews, ATS resume scoring, cover letters, study plans and job tracking. $9.99/mo.",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", alt: "Preciprocal: Your OPT clock is running. Land the job before it runs out." }],
  },

  alternates: {
    canonical: "https://preciprocal.com",
  },

  applicationName: "Preciprocal",
  referrer: "origin-when-cross-origin",
  category: "business",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/*
          No manual favicon link here. app/favicon.ico is a Next.js metadata
          file convention and the framework injects the <link> itself. The
          file previously sat at the repo root, which Next does not serve, so
          /favicon.ico returned 404 and Search Console reported it.
        */}
        <link rel="icon" href="/logo.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="theme-color" content="#050810" />
        <meta name="color-scheme" content="dark" />
        {/*
          NO ANALYTICS ARE LOADED HERE, deliberately.

          Google Analytics and Microsoft Clarity are both injected by
          components/ConsentedAnalytics.tsx, and only after the user opts in via
          CookieBanner. Previously both loaded unconditionally from this head,
          which contradicted the privacy policy's statement that analytics
          cookies can be declined.

          A Consent Mode v2 snippet was tried here first, but Next.js hoists
          external <script async src> tags to the top of the document, so
          gtag.js was being placed above the inline consent-default block and
          could execute before consent was configured. Gating both scripts
          entirely removes that ordering dependency: before consent there are no
          analytics network requests at all.
        */}
        <OrganizationJsonLd />
      </head>
      <body className="font-sans">
        {/* Rendered here rather than per page so it survives navigation and
            shows on every route until dismissed. It was previously mounted only
            in app/page.tsx and the blog post template, which meant every other
            route inherited the --banner-h offset it had already written to
            <html> without rendering a banner to fill the space. */}
        <StickyBanner />
        {children}
        {/* Consent gate. CookieBanner records the decision; ConsentedAnalytics
            acts on it by granting GA storage and loading Clarity. */}
        <CookieBanner />
        <ConsentedAnalytics />
        <GoogleOneTap />
        {/* First-party analytics. Runs for every visitor, but sends no
            persistent identifier until the banner is accepted, so declining
            still leaves the site able to count its own traffic. Separate from
            ConsentedAnalytics on purpose: that one loads third-party scripts
            which must stay fully gated. */}
        <AnalyticsTracker />
        <ReferralCapture />
        {/* Sectira web analytics, for every visitor rather than behind the
            consent gate: Sectira says it sets no cookies and stores nothing
            in the browser by default, and its install check looks for this
            tag in the page. Placed in <body> with afterInteractive, as
            Sectira's Next.js instructions give it; route changes are tracked
            by the script itself. Served from t.preciprocal.com, a CNAME to
            Sectira. The privacy policy (Section 2, the provider list and
            Section 11) describes it as running without consent; keep the
            two in step if this ever moves. */}
        <Script
          src="https://t.preciprocal.com/t.js"
          data-site="pw_jkWaJfrL7xck"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}