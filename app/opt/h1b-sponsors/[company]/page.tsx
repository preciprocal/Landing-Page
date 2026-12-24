/**
 * app/opt/h1b-sponsors/[company]/page.tsx
 *
 * "Does <company> sponsor H-1B?": one page per employer in lib/h1bSponsors.ts,
 * with its H-1B approvals by fiscal year (USCIS H-1B Employer Data Hub) and its
 * E-Verify enrolment (needed for STEM OPT). Every sentence about the employer
 * is built from those figures; nothing is written by hand per company.
 *
 * Where the employer also has interview data in COMPANY_META, the page adds
 * its interview process, what it looks for, tips and interview questions.
 * Those used to be a separate /interview-prep/[company] page; the two were
 * merged on 2026-12-23 and the old URL redirects here (next.config.ts).
 *
 * Static at build, refreshed daily. If the datasets cannot be read the page
 * throws: a failed build or a kept stale page is better than a page that says
 * an employer has no record when it does.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OptGuidePage from "@/components/OptGuidePage";
import { EVERIFY_LABEL, EmployerYearTable, everifyState, fmt, fy, longDate, yearTotals } from "@/components/opt/H1bSponsorData";
import { getEmployerProfile } from "@/lib/everify";
import { H1B_SPONSORS, getH1bSponsor } from "@/lib/h1bSponsors";
import { getCompanyMeta, getCompanyQuestions } from "@/lib/constants";
import { SRC } from "@/lib/optSources";

export const revalidate = 86400;
export const dynamicParams = false;

interface Props {
  params: Promise<{ company: string }>;
}

export function generateStaticParams() {
  return H1B_SPONSORS.map((s) => ({ company: s.slug }));
}

async function load(slug: string) {
  const sponsor = getH1bSponsor(slug);
  if (!sponsor) return null;
  const profile = await getEmployerProfile(sponsor.h1b, sponsor.everify);
  if (!profile || !profile.years.length) throw new Error(`H-1B and E-Verify data unavailable for ${slug}`);
  return { sponsor, profile, totals: yearTotals(profile), ev: everifyState(profile) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { company } = await params;
  const data = await load(company);
  if (!data) return {};
  const { sponsor, totals, ev } = data;
  const [t0, t1] = totals;
  const name = sponsor.name;
  // Search Console shows these pages ranking for both "does X sponsor h1b"
  // and "does X use e verify", so the title asks both. The fiscal year is
  // added only when the title still fits in ~60 characters.
  const question = `Does ${name} Sponsor H-1B and Use E-Verify?`;
  const withYear = `${question} ${fy(t0.year)} Data`;
  const title = withYear.length <= 62 ? withYear : question;
  const sponsors = t0.approvals > 0 || (t1?.approvals ?? 0) > 0;
  const h1bPart = sponsors
    ? `Yes. ${name}: ${fmt(t0.approvals)} H-1B approvals in ${fy(t0.year)} per USCIS, ${fmt(t0.newEmployment)} for new employment.`
    : `USCIS shows no H-1B approvals for ${name} in ${fy(t0.year)} under the names checked.`;
  const evPart =
    ev.state === "enrolled" || ev.state === "ending"
      ? "Enrolled in E-Verify, as STEM OPT requires."
      : ev.state === "ended"
        ? "Its E-Verify account has ended; confirm before STEM OPT."
        : "No E-Verify account found under the names checked.";
  const description = `${h1bPart} ${evPart} Every year, free.`;
  const url = `https://preciprocal.com/opt/h1b-sponsors/${sponsor.slug}`;
  return {
    // Absolute: with " | Preciprocal" most of these ran past the ~60
    // characters Google shows. The company and the question come first.
    title: { absolute: title },
    description,
    keywords: [
      `does ${sponsor.name} sponsor h1b`,
      `${sponsor.name} h1b`,
      `${sponsor.name} h1b sponsorship`,
      `${sponsor.name} visa sponsorship`,
      `does ${sponsor.name} use e-verify`,
      `${sponsor.name} e-verify`,
      `${sponsor.name} stem opt`,
      `${sponsor.name} opt`,
    ],
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }] },
  };
}

export default async function SponsorPage({ params }: Props) {
  const { company } = await params;
  const data = await load(company);
  if (!data) notFound();
  const { sponsor, profile, totals, ev } = data;
  const name = sponsor.name;
  const [t0, t1] = totals;
  const span = totals.length > 1 ? `${fy(totals[totals.length - 1].year)} to ${fy(t0.year)}` : fy(t0.year);
  const spanTotal = totals.reduce((s, t) => s + t.approvals, 0);
  const sponsors = t0.approvals > 0 || (t1?.approvals ?? 0) > 0;
  const prep = getCompanyMeta(sponsor.slug);
  // Group the process into stages: a "->" line is a part of the stage above it.
  const stages: { text: string; parts: string[] }[] = [];
  for (const step of prep?.interviewProcess ?? []) {
    const text = step.replace(/^\s*->\s*/, "");
    if (/^\s*->/.test(step) && stages.length > 0) stages[stages.length - 1].parts.push(text);
    else stages.push({ text, parts: [] });
  }
  const evDate = longDate(profile.everifySourceUpdated);
  const h1bDate = longDate(profile.h1bDataThrough);

  // The record in one sentence: the hero lead, and the start of the answer.
  const lead = sponsors
    ? `USCIS records show ${fmt(t0.approvals)} H-1B workers approved for ${name} in ${fy(t0.year)}${t1 ? ` and ${fmt(t1.approvals)} in ${fy(t1.year)}` : ""}.`
    : `USCIS records show no H-1B approvals for ${name} under the filing names on this page in ${fy(t0.year)}${t1 ? ` or ${fy(t1.year)}` : ""}.`;
  const answer = sponsors
    ? `Yes. ${lead} Whether it sponsors a particular role is the employer's decision, so ask the recruiter early.`
    : `${lead} It may file under another legal name, so check with the employer lookup and ask the recruiter.`;

  const stemAnswer =
    ev.state === "enrolled" || ev.state === "ending"
      ? `${name} is enrolled in E-Verify (as ${ev.name}), which STEM OPT requires. The employer must also stay in good standing and sign your Form I-983. Confirm that the entity hiring you is the one enrolled.`
      : ev.state === "ended"
        ? `The E-Verify account found for ${name} (${ev.name}) has ended. STEM OPT needs an employer enrolled in E-Verify, so confirm the hiring entity's enrolment with the recruiter.`
        : `No E-Verify account was found under the names checked for ${name}. Large employers often enrol under a different legal name, so search the employer lookup and confirm with the recruiter before relying on STEM OPT.`;

  const everifyAnswer =
    ev.state === "enrolled"
      ? `Yes. ${name} is enrolled in E-Verify as ${ev.name}${evDate ? `, per E-Verify records current to ${evDate}` : ""}.`
      : ev.state === "ending"
        ? `${name} has an open E-Verify account (${ev.name}) with a termination date set${evDate ? `, per E-Verify records current to ${evDate}` : ""}. Check its status with the recruiter.`
        : ev.state === "ended"
          ? `The E-Verify account found for ${name} (${ev.name}) has ended${evDate ? `, per E-Verify records current to ${evDate}` : ""}. It may use another account under a different legal name.`
          : `No E-Verify account was found under the names checked for ${name}. It may be enrolled under a different legal name, so search the employer lookup.`;

  const faqs = [
    { q: `Does ${name} sponsor H-1B visas?`, a: answer },
    {
      q: `How many new H-1B workers did ${name} sponsor in ${fy(t0.year)}?`,
      a: `${fmt(t0.newEmployment)} of its ${fmt(t0.approvals)} approvals were for new employment, the closest measure of new hires sponsored. The rest cover continuations, changes of employer, concurrent and amended petitions.`,
    },
    { q: `Does ${name} use E-Verify?`, a: everifyAnswer },
    { q: `Can ${name} hire me on STEM OPT?`, a: stemAnswer },
    {
      q: `Can I work at ${name} on OPT?`,
      a: `Yes, ${name} does not need to sponsor you for OPT. OPT is authorised through your own Employment Authorization Document, not an employer petition, so it can hire you as long as the role is directly related to your major and at least 20 hours a week. If you are switching from another OPT job, report the new employer within 10 days.`,
    },
    ...(prep ? getCompanyQuestions(sponsor.slug).map((qa) => ({ q: qa.question, a: qa.answer })) : []),
    {
      q: "How current is this data?",
      a: `H-1B figures run through ${h1bDate ?? "the latest USCIS release"}${evDate ? `, and E-Verify records are current to ${evDate}` : ""}. This page refreshes daily. Preciprocal is not affiliated with USCIS.`,
    },
  ];

  return (
    <OptGuidePage
      breadcrumbName={name}
      breadcrumbParent={{ name: "H-1B sponsors", path: "/opt/h1b-sponsors" }}
      canonicalPath={`/opt/h1b-sponsors/${sponsor.slug}`}
      headline={`Does ${name} sponsor H-1B?`}
      description={faqs[0].a}
      h1={`Does ${name}`}
      h1Accent="sponsor H-⁠1B?"
      intro={lead}
      badge={<span>USCIS records{h1bDate ? `, through ${h1bDate}` : ""}</span>}
      disclaimer="Independent reference, not affiliated with USCIS or the Department of Homeland Security. For general information, not legal advice."
      sourcesTitle="Data and references"
      hideCheckedDate
      keyFacts={[
        { value: fmt(t0.approvals), label: `H-1B approvals, ${fy(t0.year)}` },
        { value: fmt(t0.newEmployment), label: `For new employment, ${fy(t0.year)}` },
        { value: fmt(spanTotal), label: `Approvals, ${span}` },
        { value: EVERIFY_LABEL[ev.state], label: "E-Verify, needed for STEM OPT" },
      ]}
      tool={<EmployerYearTable profile={profile} name={name} note={sponsor.note} />}
      ctaTool="job-tracker"
      bottomTitle={`Applying to ${name}?`}
      bottomBody="Preciprocal tailors your resume to each posting, preps you for the interview, and shows E-Verify and H-1B history on every application in your tracker. Free to start."
      faqs={faqs}
      sources={[SRC.h1bHub, SRC.h1bHubGuide, SRC.everifySearch, SRC.uscisOpt, SRC.iceTraining, SRC.stemOverview]}
      body={
        <>
          <h2>What {name} can hire you on</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>OPT:</strong> no sponsorship needed. Your EAD authorises the work, and the role must relate to your major.
            </li>
            <li>
              <strong>STEM OPT:</strong> {stemAnswer} See the <Link href="/opt/stem-opt-extension">STEM OPT guide</Link>.
            </li>
            <li>
              <strong>H-1B:</strong> {sponsors ? `${name} files H-1B petitions every year on record above.` : "no approvals on record under these names."}{" "}
              If you are on OPT when the petition is filed, the <Link href="/opt/cap-gap">cap-gap extension</Link> can bridge you to the
              October 1 start.
            </li>
          </ul>

          <h2>Reading the numbers</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Approved</strong> counts workers across every petition type: new employment, continuation, change of employer,
              concurrent and amended.
            </li>
            <li>
              <strong>New employment</strong> is the closest measure of new hires sponsored.
            </li>
            <li>Figures are USCIS&apos;s first decision on each petition, under the legal names {name} files with.</li>
            <li>Fiscal years run October to September.</li>
          </ul>

          {prep && (
            <>
              <h2 id="interview">How {name} interviews</h2>
              <p>{prep.overview}</p>
              <p>
                <strong>Rounds:</strong> {prep.avgRounds}. <strong>Timeline:</strong> {prep.avgDuration}.{" "}
                <strong>Most hired for:</strong> {prep.topRoles.join(", ")}.
              </p>
              <ol className="list-decimal pl-5 space-y-2">
                {stages.map((st) => (
                  <li key={st.text}>
                    {st.text}
                    {st.parts.length > 0 && (
                      <ul className="list-disc pl-5 mt-1 space-y-1">
                        {st.parts.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>

              <h2>What {name} looks for</h2>
              <p>{prep.culture}</p>

              <h2>How to stand out at {name}</h2>
              <ul className="list-disc pl-5 space-y-2">
                {prep.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p>The interview questions {name} asks, with answers, are in the questions below.</p>
            </>
          )}

          <h2>Next steps</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <Link href={`/opt/employer-lookup?q=${encodeURIComponent(name)}`}>Check another {name} entity</Link> or any other employer
              in the free lookup.
            </li>
            <li>
              <Link href="/opt/h1b-sponsors">Compare H-1B sponsors</Link> across {H1B_SPONSORS.length} large employers.
            </li>
            <li>
              <Link href="/opt/unemployment-calculator">Count your OPT unemployment days</Link> while you apply.
            </li>
          </ul>
        </>
      }
    />
  );
}
