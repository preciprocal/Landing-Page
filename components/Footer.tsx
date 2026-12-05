"use client";

/**
 * Footer.tsx, Social links show "Coming Soon" tooltip above on hover/click.
 */

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import PreferredSourceBadge from "@/components/PreferredSourceBadge";
import { useState } from "react";
import { resetConsent } from "@/lib/consent";
import { LABEL } from "@/components/page/Layout";

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "All Features",       href: "/features" },
      { label: "Free ATS Checker",   href: "/free-ats-checker" },
      { label: "Resume Tailoring",   href: "/resume-tailoring" },
      { label: "Auto-apply",         href: "/auto-apply" },
      { label: "LinkedIn Optimizer", href: "/linkedin-profile-optimizer" },
      { label: "Cover Letters",      href: "/cover-letter-generator" },
      { label: "Pricing",            href: "/pricing" },
      { label: "Roadmap",            href: "/roadmap" },
    ],
  },
  {
    title: "Job Search",
    links: [
      { label: "Job Tracker",       href: "/job-application-tracker" },
      { label: "Contact Finder",    href: "/recruiter-contact-finder" },
      { label: "Cold Email Writer", href: "/cold-email-generator" },
      { label: "Chrome Extension",  href: "/chrome-extension" },
      { label: "International Students", href: "/for/international-students" },
      { label: "New Grads",         href: "/for/new-grads" },
      { label: "Career Changers",   href: "/for/career-changers" },
      { label: "After a Layoff",    href: "/for/laid-off" },
    ],
  },
  {
    title: "Interview Prep",
    links: [
      { label: "AI Mock Interview", href: "/ai-mock-interview" },
      { label: "Question Predictor", href: "/interview-question-predictor" },
      { label: "Study Planner",     href: "/interview-study-planner" },
      { label: "Interview Debrief", href: "/interview-debrief" },
      { label: "Thank You Email",   href: "/thank-you-email-after-interview" },
      { label: "All Roles",         href: "/interview-questions" },
      { label: "All Companies",     href: "/interview-prep" },
    ],
  },
  {
    // These three hubs each fan out to 41 role pages. Keep them linked here:
    // without an inbound internal link they are orphan pages, and Google
    // reported them as "Crawled - currently not indexed".
    title: "Resources",
    links: [
      { label: "Blog",                  href: "/blog" },
      { label: "New H-1B Rules",        href: "/new-h1b-rules" },
      { label: "New OPT Rules",         href: "/new-opt-rules" },
      { label: "OPT Guides",            href: "/opt" },
      { label: "Employer Lookup",       href: "/opt/employer-lookup" },
      { label: "Resume Tips",           href: "/resume-tips" },
      { label: "Salary Guide",          href: "/salary-guide" },
      { label: "Cover Letter Examples", href: "/cover-letter-examples" },
      { label: "Tool Comparisons",      href: "/alternatives" },
      { label: "FAQ",                   href: "/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About",   href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Support", href: "/support" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms",   href: "/terms" },
    ],
  },
];

// A profile with an href links out; one without shows the "Coming soon"
// tooltip. Keep these in step with sameAs in components/JsonLd.tsx.
const socials: { label: string; href?: string }[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/preciprocal-ai" },
  { label: "GitHub", href: "https://github.com/preciprocal" },
];

function SocialLink({ label, href }: { label: string; href?: string }) {
  const [show, setShow] = useState(false);

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[13px] text-slate-600 hover:text-slate-300 transition-colors"
      >
        {label}
      </a>
    );
  }

  return (
    <div
      className="relative inline-flex items-center"
      style={{ overflow: "visible" }}
    >
      {/* Tooltip rendered above, pure CSS transition, no framer interference */}
      <span
        style={{
          position: "absolute",
          bottom: "calc(100% + 8px)",
          left: "50%",
          transform: "translateX(-50%)",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          opacity: show ? 1 : 0,
          translate: show ? "0 0" : "0 4px",
          transition: "opacity 0.15s ease, translate 0.15s ease",
          zIndex: 50,
        }}
        className="rounded-md bg-slate-800 border border-white/10 px-2 py-0.5 text-[11px] text-slate-300 shadow-lg"
      >
        Coming soon
      </span>

      <button
        type="button"
        onClick={() => {
          setShow(true);
          setTimeout(() => setShow(false), 1800);
        }}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="text-[13px] text-slate-600 hover:text-slate-300 transition-colors cursor-pointer select-none"
      >
        {label}
      </button>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      {/* Full-bleed: no max-width cap, so the footer spans the viewport and the
          columns spread to the edges on wide screens. Padding scales up with the
          breakpoint so the content still clears the edge on large displays. */}
      <div className="w-full px-6 sm:px-10 lg:px-16 pt-16 pb-10">
        {/* Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-12 mb-12"
        >
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <Image src="/logo.png" alt="Preciprocal" width={32} height={32} className="w-8 h-8 rounded-lg" />
              <span className="text-lg font-semibold tracking-[-0.02em] text-white">Preciprocal</span>
            </Link>
            <p className="text-[13px] text-slate-500 leading-relaxed max-w-[260px]">
              Career prep for F-1 students on OPT. Make every application
              count before the clock runs out.
            </p>
            <p className="text-[13px] text-slate-600 mt-4">
              Built by students, for students.
            </p>
          </div>

          {/* Link columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className={`${LABEL} text-slate-400 mb-4`}>
                {col.title}
              </p>
              <div className="flex flex-col gap-3">
                {col.links.map((link) =>
                  link.href.startsWith("mailto") ? (
                    <a
                      key={link.label}
                      href={link.href}
                      className="text-[13px] text-slate-500 hover:text-slate-200 transition-colors"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.label}
                      href={link.href}
                      className="text-[13px] text-slate-500 hover:text-slate-200 transition-colors"
                    >
                      {link.label}
                    </Link>
                  )
                )}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Bottom bar, overflow visible so tooltips aren't clipped */}
        <div
          className="pt-6 border-t border-white/[0.04] flex flex-col lg:flex-row justify-between items-center gap-4"
          style={{ overflow: "visible" }}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 justify-center sm:justify-start">
            <p className="text-[13px] text-slate-600">
              &copy; {new Date().getFullYear()} Preciprocal. All rights reserved.
            </p>
            {/*
              GDPR requires withdrawing consent to be as easy as giving it, so
              the banner has to be reachable after the first visit. This clears
              the stored decision, which brings it back.
            */}
            <button
              type="button"
              onClick={resetConsent}
              className="text-[13px] text-slate-600 hover:text-slate-300 transition-colors underline underline-offset-2"
            >
              Cookie preferences
            </button>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-5" style={{ overflow: "visible" }}>
            {/* In the bottom bar rather than the brand column: the column is
                too narrow for the badge to sit on one line. */}
            <PreferredSourceBadge />
            <div className="flex gap-5" style={{ overflow: "visible" }}>
              {socials.map((s) => (
                <SocialLink key={s.label} label={s.label} href={s.href} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}