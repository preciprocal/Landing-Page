/**
 * app/auto-apply/page.tsx
 *
 * Targets: "auto apply jobs", "auto apply for jobs", "ai auto apply",
 * "auto apply tool", "autofill job applications".
 *
 * Every claim here matches the Dashboard (origin/main, read 2026-12-01):
 * the Jobs page's Apply mode ("Review each step" / "Auto-apply"),
 * components/apply/AutoRun.tsx (the five steps), lib/applications/truthful-tailor.ts
 * (no new numbers, skills or keywords), extension/external-apply.js and
 * sensitive-answers.js (fills the employer's form, never guesses work
 * authorization or sponsorship, never submits), and lib/config/usage-limits.ts
 * (applications: Free 1, Pro 6, Premium 12 a month).
 */

import type { Metadata } from "next";
import ToolPage from "@/components/ToolPage";
import AutoApplyFilm from "@/components/film/features/auto-apply";

export const metadata: Metadata = {
  title: "Auto Apply to Jobs With a Tailored Resume and Cover Letter",
  description:
    "Auto-apply tailors your resume to each job with fact-checked changes, writes the cover letter and fills the employer's form through the Chrome extension. Sponsorship answers are never guessed, and you submit.",
  keywords: [
    "auto apply jobs",
    "auto apply for jobs",
    "ai auto apply",
    "auto apply tool",
    "autofill job applications",
    "auto apply for international students",
    "tailored resume for every application",
  ],
  alternates: { canonical: "https://preciprocal.com/auto-apply" },
  openGraph: {
    title: "Auto-apply: a tailored resume and cover letter for every job",
    description:
      "Fact-checked resume changes, a cover letter, and the employer's form filled by the extension. You check every answer and submit.",
    url: "https://preciprocal.com/auto-apply",
    type: "website",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Auto-apply with a tailored resume and letter",
    description: "Fact-checked resume changes and a cover letter for every job. You submit.",
  },
};

const FAQS = [
  {
    q: "Does Auto-apply submit applications for me?",
    a: "No. Auto-apply prepares everything and the Chrome extension fills in the employer's form, but you review every answer and press submit yourself. Once the employer's confirmation page loads, the job is marked Applied in your tracker.",
  },
  {
    q: "Will it add skills or numbers I don't have?",
    a: "No. Only changes that pass the fact checks go into your resume: a change cannot add a number, skill or keyword that is not already in your resume. Job keywords you are missing are listed for you, not added.",
  },
  {
    q: "How does it answer work authorization and sponsorship questions?",
    a: "Only from the answers you save in your Auto-apply details. If you have not saved an answer, the question is left blank and flagged so you answer it yourself. It never guesses.",
  },
  {
    q: "What do I need to use it?",
    a: "Your Auto-apply details filled in, a default resume, and the Preciprocal Chrome extension, which receives your tailored resume and cover letter and fills the employer's form.",
  },
  {
    q: "Which jobs can I use it on?",
    a: "Jobs in the app's Jobs page, which lists open roles from employers' own job boards. Each posting is checked to be still open before Auto-apply starts, and each shows the employer's E-Verify status and H-1B history.",
  },
  {
    q: "How many applications are included?",
    a: "Each job taken through Apply counts as one application: 1 a month on Free, 6 on Pro and 12 on Premium.",
  },
];

const FEATURES = [
  { label: "A resume per job", description: "Your default resume tailored to the posting, with every change shown word by word." },
  { label: "Fact-checked changes", description: "No new numbers, skills or keywords: only rewording of what your resume already says." },
  { label: "A cover letter", description: "Written from the tailored resume for this role." },
  { label: "The form filled for you", description: "The extension fills the employer's form and attaches your resume and letter." },
  { label: "Sponsorship never guessed", description: "Work authorization and sponsorship come only from your saved answers." },
  { label: "Tracked when you submit", description: "The job is marked Applied in your tracker once the employer confirms." },
];

const STEPS = [
  { step: "1", title: "Turn on Auto-apply", body: "In Jobs, set Apply mode to Auto-apply and pick a role. The posting is checked to be still open." },
  { step: "2", title: "Watch it prepare", body: "Your resume is tailored with fact-checked changes, the cover letter is written, and both go to the extension." },
  { step: "3", title: "Check and submit", body: "The employer's form opens filled in. Check every answer and submit it yourself." },
];

export default function AutoApplyPage() {
  return (
    <ToolPage
      breadcrumbName="Auto-apply"
      accent="violet"
      demo="job-tracker"
      film={<AutoApplyFilm />}
      canonicalPath="/auto-apply"
      badge="Free, 1 a month"
      h1="Auto-apply to jobs"
      h1Accent="with a tailored resume"
      subhead="Each application gets its own fact-checked resume and cover letter, and the employer's form filled in for you to check and submit."
      ctaTool="auto-apply"
      ctaLabel="Try Auto-apply free"
      ctaMicrocopy="1 free application a month · No credit card"
      featuresTitle="What Auto-apply does"
      featuresSubtitle="Everything an application needs, prepared for the job in front of you."
      features={FEATURES}
      steps={STEPS}
      bodyTitle="Why every application needs its own resume"
      faqTitle="Auto-apply FAQ"
      faqs={FAQS}
      relatedLinks={[
        { label: "Resume tailoring", href: "/resume-tailoring" },
        { label: "Cover letter generator", href: "/cover-letter-generator" },
        { label: "Chrome extension", href: "/chrome-extension" },
        { label: "Job application tracker", href: "/job-application-tracker" },
        { label: "H-1B sponsor checker", href: "/opt/employer-lookup" },
      ]}
      bottomTitle="Apply with a resume written for the job."
      bottomBody="Fact-checked changes, a cover letter and the form filled in. You stay in charge of every answer."
      bottomMicrocopy="1 free application a month · No credit card"
      body={
        <>
          <p>
            Sending the same resume to every posting is quick, and it is also why so many applications go unanswered: each
            posting asks for its own mix of skills, and a general resume names only some of them.
          </p>
          <p>
            Auto-apply does the per-job work for you. It rewords your resume around the posting, keeps only the changes that
            pass the fact checks, writes a cover letter from the result, and hands both to the Chrome extension, which fills in
            the employer&apos;s form.
          </p>
          <p>
            <strong className="text-white">You stay in control.</strong> Work authorization and sponsorship questions are
            answered only from what you have saved, and nothing is submitted until you check the form and press submit.
          </p>
        </>
      }
    />
  );
}
