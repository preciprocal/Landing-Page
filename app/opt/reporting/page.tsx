/**
 * app/opt/reporting/page.tsx
 *
 * Targets: "OPT reporting requirements", "STEM OPT reporting requirements",
 * "SEVP portal OPT", "STEM OPT validation report", "I-983 self evaluation
 * due", "report employer OPT 10 days".
 *
 * Sources (read 2026-12-10): 8 CFR 214.2(f)(10)(ii)(C), (f)(12) and (f)(17)
 * on eCFR; ICE SEVP practical training (10 days); Study in the States OPT
 * reporting, SEVP Portal, update-employer and STEM OPT student and employer
 * reporting pages.
 */

import type { Metadata } from "next";
import Link from "next/link";
import OptGuidePage from "@/components/OptGuidePage";
import CompareTable from "@/components/opt/CompareTable";
import { getOptGuide } from "@/lib/optGuides";
import { SRC } from "@/lib/optSources";

const PATH = "/opt/reporting";
const GUIDE = getOptGuide(PATH)!;
const TITLE = "OPT and STEM OPT Reporting Requirements: Every Deadline";
const DESCRIPTION =
  "What F-1 students must report on OPT and STEM OPT, to whom, and by when: the 10-day rule, the SEVP Portal, STEM OPT validation reports every six months, the 12-month and final I-983 evaluations, and what happens if you miss one.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "opt reporting requirements",
    "stem opt reporting requirements",
    "sevp portal opt",
    "stem opt validation report",
    "i-983 self evaluation",
    "report employer opt 10 days",
    "opt address change",
    "sevp portal add employer",
  ],
  alternates: { canonical: `https://preciprocal.com${PATH}` },
  openGraph: {
    title: "OPT and STEM OPT Reporting Requirements",
    description: DESCRIPTION,
    url: `https://preciprocal.com${PATH}`,
    type: "article",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
};

const FAQS = [
  {
    q: "What do I have to report on OPT?",
    a: "Changes to your name, address, employer, and any loss of employment. Report them to your DSO, or in the SEVP Portal, within 10 days of the change.",
  },
  {
    q: "When do I get access to the SEVP Portal?",
    a: "SEVIS sends your details to the portal once your OPT is approved and your OPT start date arrives. The account email can take about a day to arrive after the start date.",
  },
  {
    q: "What is the STEM OPT validation report?",
    a: "Every six months on STEM OPT you confirm with your DSO that your name, address, employer and employment status in SEVIS are still correct. It is due within 10 business days of each reporting date.",
  },
  {
    q: "When are the STEM OPT self-evaluations due?",
    a: "An evaluation at 12 months and a final one when the training ends, each on your Form I-983. Your DSO must receive each within 10 days of the end of the period. Leaving a job early triggers the final one.",
  },
  {
    q: "Can STEM OPT students report through the SEVP Portal?",
    a: "Partly. You can update your address, phone and employer details there, but you cannot add a new employer: you send the new Form I-983 to your DSO, who enters it in SEVIS.",
  },
  {
    q: "What happens if I do not report?",
    a: "On STEM OPT, the rules say reporting is required to keep F-1 status. On any OPT, a record without employer details counts as unemployed, so the days count toward your 90 or 150 day limit.",
  },
];

export default function ReportingPage() {
  return (
    <OptGuidePage
      breadcrumbName="Reporting requirements"
      canonicalPath={PATH}
      headline={TITLE}
      description={DESCRIPTION}
      h1="OPT reporting"
      h1Accent="requirements"
      intro="Every change you must report on OPT and STEM OPT, who you report it to, and the deadline for each."
      published={GUIDE.published}
      checked={GUIDE.checked}
      keyFacts={[
        { value: "10 days", label: "To report a change of employer, address or name" },
        { value: "6 months", label: "Between STEM OPT validation reports" },
        { value: "12 + final", label: "STEM OPT self-evaluations on Form I-983" },
        { value: "15 days", label: "Portal stays open after your OPT end date" },
      ]}
      ctaTool="job-tracker"
      bottomTitle="Keep every employer detail in one place."
      bottomBody="The Preciprocal job tracker keeps your applications, offers and employer details together, with E-Verify and H-1B history for each company. Free to start."
      faqs={FAQS}
      sources={[
        SRC.ecfr214f,
        SRC.iceTraining,
        SRC.sitsOptReporting,
        SRC.sitsPortal,
        SRC.sitsUpdateEmployer,
        SRC.sitsStemStudentReporting,
        SRC.sitsStemEmployerReporting,
        SRC.sitsOptHub,
      ]}
      body={
        <>
          <h2>Every deadline at a glance</h2>
          <CompareTable
            caption="Reporting deadlines on post-completion OPT and STEM OPT"
            columns={["Post-completion OPT", "STEM OPT"]}
            rows={[
              ["New employer", "10 days, DSO or SEVP Portal", "New Form I-983 to your DSO within 10 days of starting"],
              ["Lost or left a job", "10 days, DSO or SEVP Portal", "10 days, to your DSO, plus a final I-983 evaluation within 10 days"],
              ["Name or address change", "10 days", "10 days"],
              ["Check your record", "Not required", "Validation report every 6 months, due within 10 business days"],
              ["Training evaluations", "Not required", "At 12 months, and a final one when training ends, each within 10 days"],
              ["Change to your training plan", "Not required", "A modified Form I-983 at the earliest opportunity"],
              ["Your employer reports", "Not required", "Your departure, within 5 business days"],
            ]}
          />

          <h2>On post-completion OPT</h2>
          <p>
            You must report changes in name, address, employer and loss of employment to your DSO within 10 days of the change.
            You can do this yourself in the SEVP Portal, or ask your DSO to update SEVIS for you.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Employer details:</strong> name, address, start date, and how the job relates to your major. If you work for
              more than one employer, add each one.
            </li>
            <li>
              <strong>Changing jobs:</strong> add an end date to the old employer and add the new one. Never overwrite the old
              employer. See <Link href="/opt/changing-jobs">changing jobs on OPT</Link>.
            </li>
            <li>
              <strong>Before you travel:</strong> DHS lists travel outside the US as a change to discuss with your DSO before it
              happens. See <Link href="/opt/travel">travel on OPT</Link>.
            </li>
          </ul>

          <h2>The SEVP Portal</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>When you get access:</strong> SEVIS sends your details to the portal once your OPT is approved and your OPT
              start date arrives. The account email can take a day.
            </li>
            <li>
              <strong>What you can update:</strong> your address, phone number and employer information.
            </li>
            <li>
              <strong>How long it stays open:</strong> you can change your contact and employment details up to 15 days after
              your OPT end date.
            </li>
            <li>
              <strong>Reminders:</strong> STEM OPT students get an email 30 days before each validation report and
              self-evaluation is due.
            </li>
          </ul>

          <h2>On STEM OPT</h2>
          <p>
            The rules for the 24-month extension say these reports are required to keep F-1 status.
          </p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Changes, within 10 days.</strong> Report a change of legal name, residential or mailing address, employer
              name, employer address or loss of employment to your DSO.
            </li>
            <li>
              <strong>Validation report, every 6 months.</strong> Confirm your name, address, employer and employment status in
              SEVIS are still correct. It starts on your STEM OPT start date and is due within 10 business days of each reporting
              date.
            </li>
            <li>
              <strong>Self-evaluations on Form I-983.</strong> One within 12 months of your STEM OPT start date, and a final one
              when the training ends. Your DSO must receive each within 10 days. Your employer signs them too.
            </li>
            <li>
              <strong>A new employer.</strong> A new Form I-983 to your DSO within 10 days of starting. You cannot add a STEM
              employer in the portal yourself.
            </li>
            <li>
              <strong>Material changes.</strong> A significant cut in hours, a pay cut not tied to fewer hours, a new Employer
              Identification Number or a change to your learning objectives needs a modified Form I-983.
            </li>
          </ol>
          <p>
            Your employer has its own duty: it must tell your DSO within 5 business days if you leave or are let go before the
            extension ends. The full extension rules are in the <Link href="/opt/stem-opt-extension">STEM OPT guide</Link>.
          </p>

          <h2>If you miss a report</h2>
          <p>
            A record without employer details counts as unemployed, so a late report can use up your 90 or 150 unemployment
            days, and SEVP can terminate a record that reaches 90 days on OPT. On STEM OPT, a missing final evaluation breaks
            the terms of the Form I-983 and may put your status at risk. If you have missed a deadline, contact your DSO now.
          </p>
          <p>
            Count the days already used with the <Link href="/opt/unemployment-calculator">OPT unemployment calculator</Link>.
          </p>
        </>
      }
    />
  );
}
