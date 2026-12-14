/**
 * app/opt/h1b-wage-rule/page.tsx
 *
 * Targets: "new H-1B wage rule", "H-1B prevailing wage rule 2027", "DOL final
 * rule prevailing wage", "H-1B wage levels 2027", "H-1B level 1 wage increase",
 * "H-1B wage rule OPT students".
 *
 * Source (read 2026-12-13): the DOL final rule itself, FR Doc. 2026-25225,
 * public inspection copy. Quoted from it: the effective date (60 days after
 * publication on December 11, 2026, so February 9, 2027), the Implementation
 * section (which filings it covers, nothing approved is reopened,
 * redeterminations keep the old method), the amended 20 CFR 656.40(b)(2)-(3)
 * (Level I at the 34th percentile, Level IV at the 88th, II and III a third
 * of the way between; acceptable employer surveys still allowed), the ACWIA
 * passage (separate wage universe kept, new percentiles apply inside it), the
 * F-1/OPT passage ("does not alter F-1 or OPT eligibility") and the passages
 * on the DHS weighted-selection rule.
 *
 * Statements marked "our reading" are inferences, not quotes. Lottery details
 * (entries per level, FY2028 timing) come from /new-h1b-rules and its sources.
 */

import type { Metadata } from "next";
import Link from "next/link";
import OptGuidePage from "@/components/OptGuidePage";
import CompareTable from "@/components/opt/CompareTable";
import { getOptGuide } from "@/lib/optGuides";
import { SRC } from "@/lib/optSources";

const PATH = "/opt/h1b-wage-rule";
const GUIDE = getOptGuide(PATH)!;
const TITLE = "New H-1B Wage Rule 2027: What It Means for OPT Students";
const DESCRIPTION =
  "DOL's final rule raises H-1B wage levels from February 9, 2027, Level I from the 17th to the 34th percentile. What it means for OPT students and the lottery.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "new h1b wage rule",
    "h1b prevailing wage rule 2027",
    "dol final rule prevailing wage",
    "h1b wage levels 2027",
    "h1b level 1 wage increase",
    "h1b wage rule opt students",
    "h1b minimum salary 2027",
    "prevailing wage final rule february 9 2027",
  ],
  alternates: { canonical: `https://preciprocal.com${PATH}` },
  openGraph: {
    title: "The New H-1B Wage Rule: What Changes on February 9, 2027",
    description: DESCRIPTION,
    url: `https://preciprocal.com${PATH}`,
    type: "article",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
};

const FAQS = [
  {
    q: "When does the new H-1B wage rule take effect?",
    a: "February 9, 2027. The Department of Labor published the final rule on December 11, 2026, effective 60 days later. It covers prevailing wage requests submitted, and labor condition applications filed, on or after that date.",
  },
  {
    q: "How much do the H-1B wage levels go up?",
    a: "Level I moves from the 17th to the 34th percentile of local wages for the occupation, and Level IV from the 67th to the 88th. Levels II and III sit a third and two thirds of the way between, around the 52nd and 70th percentiles (from the 34th and 50th).",
  },
  {
    q: "Does the new wage rule change OPT or STEM OPT?",
    a: "No. DOL says the rule does not alter F-1 or OPT eligibility or prohibit sponsorship of recent graduates. It does accept that some employers may sponsor fewer entry-level graduates because the minimum H-1B wage is higher.",
  },
  {
    q: "Does the wage rule affect the FY2028 H-1B lottery?",
    a: "Likely. The FY2028 registration is expected in March 2027, after the rule takes effect, and lottery entries follow wage levels. Our reading is that a salary that met Level II before may meet only Level I under the new levels, so the same pay earns fewer entries. Ask your employer's immigration counsel which levels they will use.",
  },
  {
    q: "I already have an H-1B. Does my salary have to go up?",
    a: "Not for anything already approved: DOL will not reopen approved prevailing wage determinations, labor condition applications or PERM applications. A new labor condition application filed on or after February 9, 2027, for example for an extension, amendment or new employer, follows the new levels.",
  },
  {
    q: "Are universities exempt from the new H-1B wage levels?",
    a: "No, but they keep their separate comparison. Universities, affiliated nonprofits and research organisations still compare against wages at similar institutions; the new percentiles apply within that group rather than against all employers.",
  },
];

export default function H1bWageRulePage() {
  return (
    <OptGuidePage
      breadcrumbName="New H-1B wage rule"
      canonicalPath={PATH}
      headline={TITLE}
      description={DESCRIPTION}
      h1="The new H-1B wage rule:"
      h1Accent="what changes in 2027"
      intro="The Department of Labor has finalised higher prevailing wage levels for H-1B jobs. Here is what changes on February 9, 2027, and what it means if you are on OPT and hoping to be sponsored."
      published={GUIDE.published}
      checked={GUIDE.checked}
      badge={<span>Checked Dec 13, 2026 against the Federal Register</span>}
      disclaimer="General information from the published rule, not legal advice. Your employer's immigration counsel can tell you how it applies to your offer."
      keyFacts={[
        { value: "Feb 9, 2027", label: "When the new wage levels take effect" },
        { value: "34th", label: "Percentile for Level I, up from the 17th" },
        { value: "88th", label: "Percentile for Level IV, up from the 67th" },
        { value: "No change", label: "To F-1 or OPT eligibility, per DOL" },
      ]}
      ctaTool="job-tracker"
      bottomTitle="Find the employers still sponsoring."
      bottomBody="Track every application in one place and see each employer's H-1B approvals and E-Verify status before you apply. Free to start."
      faqs={FAQS}
      sources={[SRC.dolWageRule]}
      body={
        <>
          <h2>What changed</h2>
          <p>
            Every H-1B job has a prevailing wage: the minimum the employer must pay, set by the occupation and the area of
            work. The Department of Labor sets it at one of four levels based on the job&apos;s requirements for education,
            experience and supervision. On December 11, 2026, DOL published a final rule that raises all four levels. It was
            adopted exactly as proposed in March 2026, without changes to the regulatory text.
          </p>
          <CompareTable
            caption="H-1B prevailing wage levels before and after the DOL final rule"
            columns={["Until February 8, 2027", "From February 9, 2027"]}
            rows={[
              ["Level I (entry)", "17th percentile", "34th percentile"],
              ["Level II", "About the 34th", "About the 52nd"],
              ["Level III", "About the 50th", "About the 70th"],
              ["Level IV", "67th percentile", "88th percentile"],
            ]}
          />
          <p>
            Percentiles are of the local wage distribution for the occupation, from the Bureau of Labor Statistics OEWS
            survey. Levels II and III are set at equal steps between Levels I and IV. The same levels apply to H-1B1, E-3
            and PERM green card cases.
          </p>

          <h2>Which filings it covers</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>New prevailing wage requests</strong> submitted to DOL on or after February 9, 2027.
            </li>
            <li>
              <strong>New labor condition applications</strong> filed on or after February 9, 2027, where the OEWS survey is
              the wage source or the employer did not get a prevailing wage determination before that date.
            </li>
            <li>
              <strong>Not anything already approved.</strong> DOL will not reopen approved prevailing wage determinations,
              labor condition applications or PERM applications. A request for redetermination keeps the method in force when
              the original request was filed.
            </li>
            <li>
              <strong>Employer wage surveys still count.</strong> An employer can still use an acceptable wage survey instead
              of the OEWS levels.
            </li>
          </ul>

          <h2>What it means if you are on OPT</h2>
          <p>
            DOL is direct about this: the rule does not alter F-1 or OPT eligibility or prohibit sponsorship of recent
            graduates. Level I still exists for genuinely entry-level jobs, but its minimum wage is now the 34th percentile of
            local pay instead of the 17th. DOL accepts that some employers may sponsor fewer entry-level graduates as a
            result.
          </p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Ask about sponsorship early.</strong> Entry-level sponsored roles now cost more, so confirm a company
              still sponsors your kind of role before you invest in the process. The{" "}
              <Link href="/opt/h1b-sponsors">H-1B sponsor list</Link> shows each large employer&apos;s recent approvals.
            </li>
            <li>
              <strong>Ask which wage level your offer is at.</strong> The occupation code, the work location and the
              job&apos;s requirements set the level. It matters for both the minimum salary and your lottery odds.
            </li>
            <li>
              <strong>Use your OPT time well.</strong> OPT itself does not change. Count your unemployment days with the{" "}
              <Link href="/opt/unemployment-calculator">OPT unemployment calculator</Link>, and check whether you qualify for
              the <Link href="/opt/stem-opt-extension">STEM OPT extension</Link>, which gives you more time on OPT, and more lottery seasons.
            </li>
          </ol>

          <h2>How it interacts with the H-1B lottery</h2>
          <p>
            Since March 2026 the H-1B lottery has been weighted by wage level: a Level IV registration gets four entries and
            a Level I registration gets one (details in the <Link href="/new-h1b-rules">H-1B rules tracker</Link>). DOL&apos;s
            rule mentions the DHS weighted-selection rule and says the two together may increase the share of Level III and
            Level IV positions over time.
          </p>
          <p>
            <strong>Our reading:</strong> because the thresholds move up, a salary that met Level II under the old levels may
            meet only Level I under the new ones, which means fewer lottery entries for the same pay. The FY2028 registration
            is expected in March 2027, after the rule takes effect, and the labor condition application for any selected
            petition will be filed under the new levels. Ask your employer&apos;s immigration counsel which levels they will
            use for your registration.
          </p>

          <h2>If you already have an H-1B</h2>
          <p>
            Your approved case is not reopened. But a new labor condition application filed on or after February 9, 2027
            follows the new levels, and an extension, an amendment or a move to a new employer usually needs one. If you are
            planning a job change, ask the new employer how the new levels affect the offer. If your green card case is
            moving, ask whether your prevailing wage determination was issued before the effective date.
          </p>

          <h2>Universities and research employers</h2>
          <p>
            There is no exemption. Universities, affiliated nonprofits and nonprofit or government research organisations
            keep their separate comparison under the American Competitiveness and Workforce Improvement Act: their prevailing
            wage is still based on pay at comparable institutions, and the new percentiles apply within that group. These
            employers are also exempt from the H-1B cap, so they can sponsor without the lottery.
          </p>

          <h2>Related guides</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><Link href="/new-h1b-rules">New H-1B rules tracker</Link>: the fee, the lottery and every other change, with status.</li>
            <li><Link href="/opt/cap-gap">Cap-gap extension</Link>: staying in status between OPT and an H-1B start date.</li>
            <li><Link href="/opt/employer-lookup">Employer lookup</Link>: a company&apos;s E-Verify and H-1B record.</li>
            <li><Link href="/opt/changing-jobs">Changing jobs on OPT</Link>: what to report when you switch employers.</li>
          </ul>
        </>
      }
    />
  );
}
