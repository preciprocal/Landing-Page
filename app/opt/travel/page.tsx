/**
 * app/opt/travel/page.tsx
 *
 * Targets: "travel on OPT", "traveling on OPT", "re-entry on OPT", "OPT
 * travel documents", "travel while OPT pending", "travel signature I-20 OPT",
 * "expired F-1 visa OPT travel", "automatic visa revalidation F-1".
 *
 * Sources (read 2026-12-10): 8 CFR 214.2(f)(13)(ii) on eCFR (EAD plus an I-20
 * endorsed within six months); ICE SEVP travel FAQ (documents on OPT, pending
 * OPT, grace period, unemployment abroad, expired visas, automatic
 * revalidation); Study in the States travel page (pending applications not
 * recommended, passport six months); ICE practical training (180 days of work
 * on a pending STEM OPT application; the November 16, 2026 vacatur of the
 * fixed-admission rule).
 *
 * The regulation (six months, for post-completion OPT re-entry) is stricter
 * than Study in the States' general advice (signed within the last year), so
 * the page states the regulation's six months.
 */

import type { Metadata } from "next";
import Link from "next/link";
import OptGuidePage from "@/components/OptGuidePage";
import CompareTable from "@/components/opt/CompareTable";
import { getOptGuide } from "@/lib/optGuides";
import { SRC } from "@/lib/optSources";

const PATH = "/opt/travel";
const GUIDE = getOptGuide(PATH)!;
const TITLE = "Travel on OPT: Re-Entry Documents and When Not to Travel";
const DESCRIPTION =
  "Can you leave the US on OPT and come back? The documents you need (EAD, an I-20 signed for travel in the last six months, passport, visa), the risks of travelling while OPT or STEM OPT is pending, expired visas, and unemployment abroad.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "travel on opt",
    "traveling on opt",
    "re-entry on opt",
    "opt travel documents",
    "travel while opt pending",
    "i-20 travel signature opt",
    "expired f1 visa opt travel",
    "automatic visa revalidation f1",
    "travel on stem opt",
  ],
  alternates: { canonical: `https://preciprocal.com${PATH}` },
  openGraph: {
    title: "Travel on OPT: Documents to Re-Enter the US",
    description: DESCRIPTION,
    url: `https://preciprocal.com${PATH}`,
    type: "article",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
};

const FAQS = [
  {
    q: "Can I travel outside the US on OPT?",
    a: "Yes, once your OPT is approved. To come back you need your EAD, an I-20 endorsed for travel by your DSO within the last six months, a valid passport and a valid F-1 visa. ICE also mentions a letter of employment if you have one.",
  },
  {
    q: "Can I travel while my OPT application is pending?",
    a: "DHS does not recommend it. USCIS sends requests for evidence and the EAD only to your US address, and if your OPT is approved while you are away you are expected to have the EAD in hand to re-enter.",
  },
  {
    q: "How recent does my I-20 travel signature need to be on OPT?",
    a: "Within the last six months, under the regulation for re-entry on post-completion OPT. General student guidance says within a year, so ask your DSO for a fresh signature before an OPT trip.",
  },
  {
    q: "Can I travel if I am unemployed on OPT?",
    a: "It is risky. ICE says that if you go over your unemployment limit while outside the US, you will not be able to re-enter in F-1 status. Count your days first.",
  },
  {
    q: "Can I re-enter on OPT with an expired F-1 visa?",
    a: "Usually only with a new visa. The exception is automatic visa revalidation: a trip of under 30 days to Canada, Mexico or an adjacent island, with a valid I-20 and I-94. It does not apply if you apply for a new visa during the trip.",
  },
  {
    q: "Can I travel during the cap-gap extension?",
    a: "SEVP recommends not travelling during cap-gap, because USCIS treats a pending change of status as abandoned if you leave the US. See the cap-gap guide.",
  },
];

export default function OptTravelPage() {
  return (
    <OptGuidePage
      breadcrumbName="Travel on OPT"
      canonicalPath={PATH}
      headline={TITLE}
      description={DESCRIPTION}
      h1="Travel on OPT:"
      h1Accent="what to carry"
      intro="You can travel on approved OPT, but you need the right documents to come back, and some moments are too risky to leave."
      published={GUIDE.published}
      checked={GUIDE.checked}
      keyFacts={[
        { value: "6 months", label: "Age limit for the I-20 travel signature on OPT" },
        { value: "EAD in hand", label: "To re-enter once OPT is approved" },
        { value: "Under 30 days", label: "Trips to Canada or Mexico on an expired visa" },
        { value: "Not advised", label: "Travel while OPT or STEM OPT is pending" },
      ]}
      ctaTool="mock-interview"
      bottomTitle="Interviews don't wait for you to land."
      bottomBody="Practise with AI interviewers that ask follow-up questions, wherever you are, so you are ready when the call comes. Free to start."
      faqs={FAQS}
      sources={[SRC.ecfr214f, SRC.iceTravel, SRC.sitsTravel, SRC.sitsOptReporting, SRC.iceTraining, SRC.sevpGuidance]}
      body={
        <>
          <h2>Documents to re-enter on OPT</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Your EAD card,</strong> unexpired. If your OPT is approved, you are expected to have it in hand to
              re-enter.
            </li>
            <li>
              <strong>Your Form I-20, endorsed for travel</strong> by your DSO within the last six months. That is the
              regulation for returning on post-completion OPT, and it is stricter than the &quot;within the last year&quot; in
              DHS&apos;s general travel advice for students.
            </li>
            <li>
              <strong>A valid passport,</strong> valid for at least six months after the date you re-enter.
            </li>
            <li>
              <strong>A valid F-1 visa,</strong> unless automatic revalidation applies (see below).
            </li>
            <li>
              <strong>A letter of employment,</strong> if you have one.
            </li>
          </ul>
          <p>
            DHS lists travel outside the US among the changes to work through with your DSO before you go, so check in with
            them first.
          </p>

          <h2>When it is risky to travel</h2>
          <CompareTable
            caption="Travel risk at each stage of OPT"
            columns={["Advice", "Why"]}
            rows={[
              ["OPT application pending", "Not recommended", "Requests for evidence and the EAD only go to your US address, and you need the EAD to re-enter"],
              ["STEM OPT application pending", "Not recommended", "The same advice covers any pending practical training application"],
              ["Unemployed on OPT", "Count your days first", "Going over your unemployment limit while abroad means you cannot re-enter in F-1 status"],
              ["After your program or OPT ends", "No re-entry", "The grace period is only to prepare to leave the US"],
              ["Cap-gap extension", "Not recommended", "Leaving abandons the pending change of status to H-1B"],
            ]}
          />

          <h2>Travelling while OPT is pending</h2>
          <p>
            You can leave, but DHS does not recommend it. USCIS may send a request for evidence while you are away, and it
            sends requests and the EAD only to your US address. If your OPT is approved while you are abroad, you are expected
            to have the EAD in hand to come back. If you must travel, make sure your DSO and your application have a correct US
            address and someone can forward mail quickly.
          </p>
          <p>
            For STEM OPT, a timely filed extension lets you keep working for up to 180 days on your expired OPT EAD while it is
            pending. The same advice against travelling with a pending application applies. Filing dates are in{" "}
            <Link href="/opt/how-to-apply">how to apply for OPT</Link> and the <Link href="/opt/stem-opt-extension">STEM OPT guide</Link>.
          </p>

          <h2>Travelling while unemployed</h2>
          <p>
            Your status on post-completion OPT depends on employment. ICE says that if you go over your unemployment limit (90
            days, or 150 with STEM OPT) while outside the US, you will not be able to re-enter in F-1 status. Check your count
            with the <Link href="/opt/unemployment-calculator">OPT unemployment calculator</Link> before you book.
          </p>

          <h2>Expired visa and automatic revalidation</h2>
          <p>
            You can stay in the US on an expired F-1 visa while you keep your status, but you need a valid visa to come back
            from most trips. The exception is automatic visa revalidation: a trip of under 30 days to Canada, Mexico or an
            adjacent island, with a valid I-20 and an unexpired I-94. It does not apply if you apply for a new visa during the
            trip, and if that visa is refused you cannot return as a student.
          </p>

          <h2>The duration of status rule</h2>
          <p>
            A 2026 rule would have replaced &quot;duration of status&quot; with fixed admission periods, which changed how
            students are admitted after travel. ICE reports that a federal court vacated it on November 16, 2026, so it is not
            in effect. The <Link href="/new-opt-rules">OPT rules tracker</Link> follows what happens next.
          </p>

          <h2>Related guides</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><Link href="/opt/cap-gap">Cap-gap extension</Link>: why not to travel while your H-1B change of status is pending.</li>
            <li><Link href="/opt/reporting">OPT reporting requirements</Link>: keep your address and employer current.</li>
            <li><Link href="/opt/changing-jobs">Changing jobs on OPT</Link>: if you travel between two jobs.</li>
          </ul>
        </>
      }
    />
  );
}
