/**
 * app/opt/changing-jobs/page.tsx
 *
 * Targets: "changing jobs on OPT", "change employer on OPT", "switch jobs on
 * STEM OPT", "STEM OPT change employer I-983", "gap between jobs on OPT",
 * "report new employer OPT".
 *
 * Sources (read 2026-12-10): ICE SEVP practical training (10-day reporting),
 * USCIS OPT page (directly related, 20 hours), Study in the States OPT hub
 * (record without an employer counts as unemployed; SEVP may terminate at 90
 * days), the SEVP Portal update-employer help (add, never replace; STEM
 * students cannot add employers), the STEM OPT student and employer reporting
 * pages (E-Verify before work, the two 10-day I-983 deadlines, the gap rule,
 * the employer's 5 business days, material changes), SEVP Policy Guidance
 * 1004-03 (several employers, documents to keep).
 */

import type { Metadata } from "next";
import Link from "next/link";
import OptGuidePage from "@/components/OptGuidePage";
import CompareTable from "@/components/opt/CompareTable";
import { getOptGuide } from "@/lib/optGuides";
import { SRC } from "@/lib/optSources";

const PATH = "/opt/changing-jobs";
const GUIDE = getOptGuide(PATH)!;
const TITLE = "Changing Jobs on OPT and STEM OPT: What to Report, When";
const DESCRIPTION =
  "You can change employers on OPT and STEM OPT. What to report within 10 days, the two Form I-983 deadlines on STEM OPT, how gaps between jobs count toward your 90 or 150 unemployment days, and a step-by-step checklist.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "changing jobs on opt",
    "change employer on opt",
    "switch jobs on stem opt",
    "stem opt change employer",
    "stem opt new employer i-983",
    "gap between jobs on opt",
    "report new employer opt",
    "opt multiple employers",
  ],
  alternates: { canonical: `https://preciprocal.com${PATH}` },
  openGraph: {
    title: "Changing Jobs on OPT and STEM OPT",
    description: DESCRIPTION,
    url: `https://preciprocal.com${PATH}`,
    type: "article",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
};

const FAQS = [
  {
    q: "Can I change jobs while on OPT?",
    a: "Yes. The new job must be directly related to your major and at least 20 hours a week. Report the change of employer to your DSO, or in the SEVP Portal, within 10 days.",
  },
  {
    q: "Do the days between two jobs count as unemployment?",
    a: "Yes. A record without a current employer counts as unemployed, and every day without qualifying work counts, weekends included. The total limit is 90 days on OPT and 150 across OPT and STEM OPT.",
  },
  {
    q: "What do I submit when I change employers on STEM OPT?",
    a: "Two Form I-983s: a final self-evaluation for the old employer within 10 days of leaving, and a new training plan signed by the new employer within 10 days of starting. The new employer must be enrolled in E-Verify before you start work.",
  },
  {
    q: "Can I add my new STEM OPT employer in the SEVP Portal?",
    a: "No. STEM OPT students cannot add employers in the portal. You send the new Form I-983 to your DSO, who enters the employer in SEVIS.",
  },
  {
    q: "Can I work for two employers at once on OPT?",
    a: "Yes, on post-completion OPT, as long as every job is related to your degree. On STEM OPT each employer must be enrolled in E-Verify, sign its own Form I-983 and give you at least 20 hours a week.",
  },
  {
    q: "My role changed but my employer did not. Do I report it?",
    a: "On STEM OPT, material changes need a new Form I-983, for example a significant cut in hours, a pay cut not tied to fewer hours, or a new Employer Identification Number. On OPT, keep a record of the new duties.",
  },
];

export default function ChangingJobsPage() {
  return (
    <OptGuidePage
      breadcrumbName="Changing jobs"
      canonicalPath={PATH}
      headline={TITLE}
      description={DESCRIPTION}
      h1="Changing jobs on"
      h1Accent="OPT and STEM OPT"
      intro="You can switch employers on OPT and STEM OPT. What matters is what you report, by when, and how many unemployment days the gap uses."
      published={GUIDE.published}
      checked={GUIDE.checked}
      keyFacts={[
        { value: "10 days", label: "To report a new employer or a lost job" },
        { value: "2 forms", label: "Form I-983s due when you change STEM OPT employers" },
        { value: "5 business days", label: "For a STEM OPT employer to report that you left" },
        { value: "90 / 150", label: "Unemployment days, OPT / with STEM OPT" },
      ]}
      ctaTool="job-tracker"
      bottomTitle="Line up the next job before the gap grows."
      bottomBody="Track every application in one place, see each employer's E-Verify and H-1B history, and tailor your resume to each posting. Free to start."
      faqs={FAQS}
      sources={[
        SRC.iceTraining,
        SRC.uscisOpt,
        SRC.sitsOptHub,
        SRC.sitsUpdateEmployer,
        SRC.sitsStemStudentReporting,
        SRC.sitsStemEmployerReporting,
        SRC.stemOverview,
        SRC.sevpGuidance,
      ]}
      body={
        <>
          <h2>The short answer</h2>
          <p>
            Yes, you can change jobs on post-completion OPT and on the STEM OPT extension. Your work authorization does not
            end when a job does. Three things decide whether the switch goes smoothly:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>The new job qualifies.</strong> It is directly related to your major and at least 20 hours a week. See{" "}
              <Link href="/opt/qualifying-employment">what counts as employment on OPT</Link>.
            </li>
            <li>
              <strong>You report it on time.</strong> Within 10 days, to your DSO or in the SEVP Portal.
            </li>
            <li>
              <strong>The gap is short.</strong> Every day between jobs counts toward your unemployment limit.
            </li>
          </ul>

          <h2>OPT and STEM OPT side by side</h2>
          <CompareTable
            caption="Changing employers on post-completion OPT compared with STEM OPT"
            columns={["Post-completion OPT", "STEM OPT"]}
            rows={[
              ["New employer must", "Offer work related to your major, 20+ hours a week", "Be enrolled in E-Verify before you start work, and give you 20+ hours a week"],
              ["Paperwork", "None filed with USCIS", "Final I-983 self-evaluation for the old employer, new I-983 for the new one"],
              ["Report to", "Your DSO, or the SEVP Portal yourself", "Your DSO, who enters the new employer in SEVIS"],
              ["Deadline", "10 days", "10 days after leaving, and 10 days after starting"],
              ["Old employer reports", "Not required", "Within 5 business days of your last day"],
              ["Unemployment limit", "90 days in total", "150 days across OPT and STEM OPT"],
            ]}
          />

          <h2>Changing jobs on post-completion OPT</h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Check the new role.</strong> It must be directly related to your major area of study and at least 20 hours
              a week. If the job title does not make the link obvious, ask your new manager for a short letter explaining how
              the work uses your degree.
            </li>
            <li>
              <strong>Update your record within 10 days.</strong> You must report changes of employer and any loss of employment
              to your DSO within 10 days. You can do it yourself in the SEVP Portal.
            </li>
            <li>
              <strong>Add the new employer, do not overwrite the old one.</strong> In the portal, put an end date on the old
              employer and add the new one. DHS tells students never to replace an existing employer&apos;s details with the new
              employer&apos;s.
            </li>
            <li>
              <strong>Keep records for each job.</strong> SEVP recommends keeping the job title, dates, a description of the work
              and your supervisor&apos;s contact details for every position.
            </li>
          </ol>

          <h2>Changing jobs on STEM OPT</h2>
          <p>STEM OPT has more steps because the extension is tied to an employer&apos;s training plan.</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Confirm the new employer uses E-Verify.</strong> It must be enrolled before you begin work for pay. Search it
              in the free <Link href="/opt/employer-lookup">employer lookup</Link>, or check the{" "}
              <Link href="/opt/h1b-sponsors">H-1B sponsor list</Link> for large employers.
            </li>
            <li>
              <strong>Close out the old job.</strong> Send your DSO the final self-evaluation on your old Form I-983 within 10 days
              of your last day. Your old employer must also tell your DSO you left, within 5 business days.
            </li>
            <li>
              <strong>Start the new training plan.</strong> Your new employer completes a new Form I-983 with you, and you send it
              to your DSO within 10 days of starting.
            </li>
            <li>
              <strong>If there is a gap of more than 10 days,</strong> report the loss of employment to your DSO first, then send
              the new Form I-983 once you start the new job.
            </li>
          </ol>
          <p>
            You cannot add a STEM OPT employer in the SEVP Portal yourself. Your DSO enters it from your Form I-983, and it
            appears in the portal the day after. The full rules are in the <Link href="/opt/stem-opt-extension">STEM OPT guide</Link>.
          </p>

          <h2>Gaps between jobs</h2>
          <p>
            A record without a current employer counts as unemployed, and every day without qualifying work counts, weekends
            included. You have 90 days in total on post-completion OPT, plus 60 more on STEM OPT (150 in all). SEVP can
            terminate a record that reaches 90 days of unemployment on OPT.
          </p>
          <p>
            Report the new employer as soon as you start: until the record shows it, the days keep counting. Check where you
            stand with the <Link href="/opt/unemployment-calculator">OPT unemployment calculator</Link>.
          </p>

          <h2>Same employer, new role</h2>
          <p>
            On STEM OPT, a material change to your training plan needs a new Form I-983, even with the same employer. DHS lists
            examples such as a significant decrease in weekly hours, a pay cut not tied to fewer hours, a new Employer
            Identification Number after a restructuring, or a change to your learning objectives. Your authorization continues
            as long as the updated plan meets the requirements.
          </p>

          <h2>Related guides</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><Link href="/opt/reporting">OPT and STEM OPT reporting requirements</Link>: every deadline in one place.</li>
            <li><Link href="/opt/qualifying-employment">What counts as employment on OPT</Link>: related work, hours and unpaid roles.</li>
            <li><Link href="/opt/travel">Travel on OPT</Link>: what to carry if you travel between jobs.</li>
            <li><Link href="/opt/cap-gap">Cap-gap extension</Link>: if your new employer files an H-1B petition for you.</li>
          </ul>
        </>
      }
    />
  );
}
