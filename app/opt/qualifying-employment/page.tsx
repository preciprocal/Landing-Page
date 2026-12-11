/**
 * app/opt/qualifying-employment/page.tsx
 *
 * Targets: "what counts as employment on OPT", "OPT job related to major",
 * "directly related to major OPT", "unpaid internship on OPT", "OPT 20 hours
 * per week", "volunteer on OPT", "part time OPT", "STEM OPT unpaid".
 *
 * Sources (read 2026-12-10): USCIS OPT page (directly related, 20 hours);
 * USCIS Policy Manual Vol. 2 Part F Ch. 5 (start date, STEM 20 hours per
 * employer, unpaid work); SEVP Policy Guidance 1004-03 sections on the types
 * of employment and the evidence to keep (post-completion OPT only: its STEM
 * text predates the 2016 rule); USCIS STEM OPT page (bona fide relationship,
 * no volunteer basis, agencies); Study in the States STEM overview (20 hours
 * per employer, commensurate pay) and OPT hub (start date on the EAD).
 */

import type { Metadata } from "next";
import Link from "next/link";
import OptGuidePage from "@/components/OptGuidePage";
import CompareTable from "@/components/opt/CompareTable";
import { getOptGuide } from "@/lib/optGuides";
import { SRC } from "@/lib/optSources";

const PATH = "/opt/qualifying-employment";
const GUIDE = getOptGuide(PATH)!;
const TITLE = "What Counts as Employment on OPT? Major, Hours, Unpaid";
const DESCRIPTION =
  "Which jobs count on OPT and STEM OPT: the directly related to your major rule, the 20 hours a week minimum, unpaid internships and volunteering, contract and agency work, several employers, and the records to keep.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "what counts as employment on opt",
    "opt job related to major",
    "directly related to major opt",
    "unpaid internship on opt",
    "volunteer on opt",
    "opt 20 hours per week",
    "part time opt",
    "stem opt unpaid",
    "opt 1099 contract",
  ],
  alternates: { canonical: `https://preciprocal.com${PATH}` },
  openGraph: {
    title: "What Counts as Employment on OPT",
    description: DESCRIPTION,
    url: `https://preciprocal.com${PATH}`,
    type: "article",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
};

const FAQS = [
  {
    q: "Does my OPT job have to be related to my major?",
    a: "Yes. All OPT must be directly related to your major area of study. If the job title does not make it obvious, SEVP suggests a signed letter from your manager explaining how the work uses your degree.",
  },
  {
    q: "How many hours do I need to work on OPT?",
    a: "At least 20 hours a week on post-completion OPT, part time or full time. With a variable schedule, SEVP says it should average at least 20 hours a week over a month. On STEM OPT it is at least 20 hours a week with each employer.",
  },
  {
    q: "Can I do an unpaid internship or volunteer on OPT?",
    a: "On post-completion OPT, yes, if it is related to your degree, at least 20 hours a week, and does not violate labor laws. On STEM OPT, no: you cannot work for the employer on a volunteer basis.",
  },
  {
    q: "Can I do 1099 contract or freelance work on OPT?",
    a: "On post-completion OPT, yes, in your field. Keep proof of each contract's dates and the contracting company's name and address. STEM OPT needs a real employer-employee relationship instead.",
  },
  {
    q: "Does a job outside my field count?",
    a: "No. Each day without qualifying employment counts as a day of unemployment, and qualifying means related to your degree and at least 20 hours a week.",
  },
  {
    q: "Can I start work before my EAD arrives?",
    a: "No. You cannot start before the start date on your EAD, and USCIS must have approved your Form I-765.",
  },
];

export default function QualifyingEmploymentPage() {
  return (
    <OptGuidePage
      breadcrumbName="What counts as employment"
      canonicalPath={PATH}
      headline={TITLE}
      description={DESCRIPTION}
      h1="What counts as"
      h1Accent="employment on OPT"
      intro="A job only stops your unemployment clock if it is related to your major and at least 20 hours a week. Here is what qualifies."
      published={GUIDE.published}
      checked={GUIDE.checked}
      keyFacts={[
        { value: "Directly related", label: "To your major, for every OPT job" },
        { value: "20+ hours", label: "A week, or 20 per employer on STEM OPT" },
        { value: "Unpaid OK", label: "On post-completion OPT, not on STEM OPT" },
        { value: "EAD date", label: "The earliest day you can start" },
      ]}
      ctaTool="resume-tailoring"
      bottomTitle="Find roles that fit your degree."
      bottomBody="Tailor your resume to each job description so the link to your major is clear from the first line. Free to start."
      faqs={FAQS}
      sources={[SRC.uscisOpt, SRC.policyManual, SRC.sevpGuidance, SRC.uscisStem, SRC.stemOverview, SRC.sitsOptHub]}
      body={
        <>
          <h2>The two tests</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Directly related to your major.</strong> USCIS says all OPT must be directly related to your major area of
              study. This applies to every job, paid or unpaid, on OPT and STEM OPT.
            </li>
            <li>
              <strong>At least 20 hours a week.</strong> On post-completion OPT you must work part time (at least 20 hours a
              week) or full time. On STEM OPT it is at least 20 hours a week for each employer.
            </li>
          </ul>
          <p>
            A job that fails either test does not count, so those days count toward your unemployment limit. Track them with
            the <Link href="/opt/unemployment-calculator">OPT unemployment calculator</Link>.
          </p>

          <h2>Types of work, OPT and STEM OPT</h2>
          <CompareTable
            caption="Types of employment allowed on post-completion OPT compared with STEM OPT"
            columns={["Post-completion OPT", "STEM OPT"]}
            rows={[
              ["Full-time or part-time job", "Yes, 20+ hours a week", "Yes, 20+ hours a week per employer"],
              ["Several employers at once", "Yes, all related to your degree", "Yes, each enrolled in E-Verify with its own Form I-983"],
              ["Unpaid internship or volunteering", "Yes, 20+ hours a week, within labor laws", "No"],
              ["1099 contract work", "Yes, with proof of each contract", "Generally no: needs an employer-employee relationship"],
              ["Your own business", "Yes, with business licenses", "Generally no"],
              ["Through a staffing agency", "Yes, averaging 20+ hours a week", "Only if the agency itself provides the training"],
              ["Short gigs (performing artists)", "Yes, keep a list of every gig", "No"],
            ]}
          />
          <p>
            Self-employment has its own rules, set out in{" "}
            <Link href="/opt/self-employment">self-employment on OPT, STEM OPT and H-1B</Link>.
          </p>

          <h2>Unpaid work and volunteering</h2>
          <p>
            On post-completion OPT, you may work as a volunteer or unpaid intern, as long as the work is related to your degree,
            at least 20 hours a week, and does not violate labor laws. That counts as employment and stops the unemployment
            clock.
          </p>
          <p>
            STEM OPT is different. The employer must have a real employer-employee relationship with you, and you may not work
            for it on a volunteer basis. DHS also says the employer pays you in line with similar US workers.
          </p>

          <h2>Showing the job relates to your degree</h2>
          <p>SEVP recommends keeping, for each job:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Your job title and a description of the work.</li>
            <li>Proof of how long you held the position.</li>
            <li>Your supervisor&apos;s or manager&apos;s contact details.</li>
            <li>
              If the description does not make the link clear, a signed letter from your hiring official, supervisor or manager
              explaining how your degree relates to the work.
            </li>
          </ul>
          <p>
            When you report the job in the SEVP Portal, you also explain how it relates to the degree that qualified you for
            OPT. See <Link href="/opt/reporting">OPT reporting requirements</Link>.
          </p>

          <h2>Hours and variable schedules</h2>
          <p>
            You must work at least 20 hours a week to count as employed. If your schedule varies, SEVP says it should average
            at least 20 hours a week over a month. Agency work must also average at least 20 hours a week while you are with the
            agency.
          </p>

          <h2>When you can start</h2>
          <p>
            Not before the start date on your EAD. USCIS must approve your Form I-765 first. The timeline is in{" "}
            <Link href="/opt/how-to-apply">how to apply for OPT</Link>.
          </p>

          <h2>Related guides</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><Link href="/opt/changing-jobs">Changing jobs on OPT and STEM OPT</Link></li>
            <li><Link href="/opt/stem-opt-extension">STEM OPT extension</Link>: E-Verify, Form I-983 and the 24 months.</li>
            <li><Link href="/opt/employer-lookup">Employer lookup</Link>: check E-Verify and H-1B history for any employer.</li>
          </ul>
        </>
      }
    />
  );
}
