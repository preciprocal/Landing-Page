/**
 * app/roles/[role]/page.tsx
 *
 * One page per role: official US pay data, then resume keywords, interview
 * questions and offer negotiation for that role.
 *
 * WHY ONE PAGE (2026-12-23)
 * Each role used to have four thin pages (/salary-guide, /resume-tips,
 * /interview-questions and /cover-letter-examples). Google crawled them and
 * left nearly all of them out of its index: across 123 salary, resume and
 * interview pages, 90 days brought about 1,000 impressions and no clicks. The
 * salary tables were also not real data: most were a formula applied to a
 * single range per role, labelled as aggregated market data. Those three
 * sections are merged here, and the old URLs redirect (next.config.ts). Cover
 * letter examples stay separate because each one is a complete, different
 * letter.
 *
 * What makes each page its own: the wage figures are the Bureau of Labor
 * Statistics numbers for the role's occupation, nationally and for the ten
 * metro areas with the most jobs in it, so no two occupations share a table.
 * The rest is the role's own keyword set, questions and category guidance
 * from lib/roleContent.ts.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chevron from "@/components/Chevron";
import { ALL_ROLES, ROLE_DISPLAY, APP_URL } from "@/lib/constants";
import { getRoleContent, getRoleInterviewQuestions } from "@/lib/roleContent";
import { getRoleWages, wage, jobs, BLS_YEAR, BLS_SOURCE_URL } from "@/lib/blsWages";
import { fitTitle } from "@/lib/seoTitle";
import { PAD, INNER, SECTION, BTN_PRIMARY, Breadcrumbs, HeroBackdrop, SectionHead, CtaPanel, Fold, H1 } from "@/components/page/Layout";
import { Reveal } from "@/components/page/Reveal";

const SITE = "https://preciprocal.com";
const FLAG_WAGE_SEARCH = "https://flag.dol.gov/wage-data/wage-search";

export function generateStaticParams() {
  return ALL_ROLES.map((role) => ({ role }));
}

export async function generateMetadata({ params }: { params: Promise<{ role: string }> }): Promise<Metadata> {
  const { role } = await params;
  const display = ROLE_DISPLAY[role];
  const w = getRoleWages(role);
  if (!display || !w) return { title: "Role guide" };
  const median = wage(w.occupation.national, "p50");
  const url = `${SITE}/roles/${role}`;
  const description = `${display.name} pay in the US: ${median} median (BLS, May ${BLS_YEAR}), pay in the 10 largest metro areas, what it means for H-1B, plus resume keywords and interview questions.`;
  return {
    title: fitTitle(`${display.name} Salary, Interview Questions and Resume Keywords`, ""),
    description,
    alternates: { canonical: url },
    openGraph: { title: `${display.name} salary and career guide`, description, url, type: "article" },
  };
}

const TH = "px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:px-5";
const TD = "px-4 py-3 font-mono text-[14px] tabular-nums sm:px-5";
const PROSE = "mx-auto max-w-3xl space-y-5 text-[16px] leading-[1.75] text-slate-400";

export default async function RolePage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const display = ROLE_DISPLAY[role];
  const content = getRoleContent(role);
  const w = getRoleWages(role);
  if (!display || !content || !w) notFound();

  const { occupation } = w;
  const nat = occupation.national;
  const lower = display.name.toLowerCase();
  const plural = `${lower}s`;
  const topMetro = occupation.metros[0];
  const signUp = `${APP_URL}/sign-up`;

  // The generic salary answer quoted a single unsourced range. Answer it from
  // the BLS figures on this page instead.
  const questions = getRoleInterviewQuestions(role).map((qa) =>
    /what salary should i expect/i.test(qa.question)
      ? {
          question: qa.question,
          answer: `Across the US, the BLS median for ${occupation.title.toLowerCase()} was ${wage(nat, "p50")} in May ${BLS_YEAR}, with the middle half of workers between ${wage(nat, "p25")} and ${wage(nat, "p75")}. Pay varies a lot by metro area, so check the table for your city before the conversation. ${content.note.payNote}`,
        }
      : qa,
  );

  const occupationNote = w.exact
    ? `BLS counts ${plural} as ${occupation.title} (SOC ${w.soc}).`
    : `BLS does not publish ${lower} pay on its own. The figures below are for ${occupation.title} (SOC ${w.soc}), the occupation BLS counts this role under, so they cover a wider group than the title alone.`;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE}/roles/${role}#faq`,
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Roles", item: `${SITE}/roles` },
      { "@type": "ListItem", position: 3, name: display.name, item: `${SITE}/roles/${role}` },
    ],
  };

  const related = content.relatedRoles.filter((r) => ROLE_DISPLAY[r] && r !== role).slice(0, 4);

  return (
    <div data-accent="amber" className="min-h-screen bg-[#050810]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />

      <main>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Roles", href: "/roles" }, { label: display.name }]} />

        {/* Hero: the three national figures */}
        <section className={`relative overflow-hidden pb-14 pt-14 sm:pt-16 ${PAD}`}>
          <HeroBackdrop />
          <div className={`relative ${INNER}`}>
            <div className="max-w-4xl">
              <h1 className={H1}>{display.name} salary, interview questions and resume keywords</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
                What {plural} are paid in the US, by metro area, from the Bureau of Labor Statistics. Then the keywords,
                questions and offer advice for landing the job, including on OPT.
              </p>
            </div>

            <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3">
              {[
                { k: "US median pay", v: wage(nat, "p50") },
                { k: "Middle half earns", v: `${wage(nat, "p25")} to ${wage(nat, "p75")}` },
                { k: "Jobs in the US", v: jobs(nat.employment) },
              ].map((s) => (
                <div key={s.k} className="bg-[#070b16] p-6 sm:p-8">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-soft">{s.k}</dt>
                  <dd className="mt-3 font-mono text-2xl font-semibold tabular-nums text-white sm:text-3xl">{s.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 max-w-4xl text-[13px] leading-relaxed text-slate-500">
              Annual wages, May {BLS_YEAR}.{" "}
              <a href={w.occupationUrl} className="underline decoration-slate-600 underline-offset-2 hover:text-slate-300" rel="noopener">
                BLS Occupational Employment and Wage Statistics
              </a>
              . {occupationNote}
            </p>
          </div>
        </section>

        {/* Pay by metro area */}
        <section id="pay-by-city" className={`${SECTION} scroll-mt-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead
                align="center"
                eyebrow="Pay by city"
                title={`${display.name} pay in the 10 metro areas with the most jobs`}
                subtitle={
                  topMetro ? (
                    <>
                      {topMetro.area} has the most, with {jobs(topMetro.employment)} jobs and a median of {wage(topMetro, "p50")}.
                    </>
                  ) : undefined
                }
              />
            </Reveal>
            <div className="mx-auto max-w-5xl overflow-x-auto rounded-2xl border border-white/[0.07] surface-panel">
              <table className="w-full text-[15px]">
                <caption className="sr-only">
                  {occupation.title} employment and annual wages by metro area, May {BLS_YEAR}
                </caption>
                <thead>
                  <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                    <th scope="col" className={TH}>Metro area</th>
                    <th scope="col" className={`${TH} hidden sm:table-cell`}>Jobs</th>
                    <th scope="col" className={`${TH} hidden md:table-cell`}>25th pct.</th>
                    <th scope="col" className={TH}>Median</th>
                    <th scope="col" className={`${TH} hidden md:table-cell`}>75th pct.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {occupation.metros.map((m) => (
                    <tr key={m.area}>
                      <th scope="row" className="px-4 py-3 text-left text-[14px] font-medium text-slate-200 sm:px-5">{m.area}</th>
                      <td className={`${TD} hidden text-slate-400 sm:table-cell`}>{jobs(m.employment)}</td>
                      <td className={`${TD} hidden text-slate-400 md:table-cell`}>{wage(m, "p25")}</td>
                      <td className={`${TD} text-emerald-300`}>{wage(m, "p50")}</td>
                      <td className={`${TD} hidden text-slate-400 md:table-cell`}>{wage(m, "p75")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {occupation.states.length > 0 && (
              <div className="mx-auto mt-10 max-w-5xl">
                <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">States with the most {lower} jobs</h3>
                <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                  {occupation.states.map((s) => (
                    <li key={s.area} className="flex items-baseline justify-between gap-4 border-b border-white/[0.05] py-2.5 text-[14px]">
                      <span className="text-slate-300">{s.area}</span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {wage(s, "p50")} <span className="text-slate-600">· {jobs(s.employment)} jobs</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mx-auto mt-6 max-w-5xl text-[13px] leading-relaxed text-slate-500">
              Source:{" "}
              <a href={BLS_SOURCE_URL} className="underline decoration-slate-600 underline-offset-2 hover:text-slate-300" rel="noopener">
                BLS OEWS tables, May {BLS_YEAR}
              </a>
              . These are wages for everyone in the occupation in each area, across all employers and experience levels,
              not offers from a particular company. A + means BLS reports the wage as at least that amount.
            </p>
          </div>
        </section>

        {/* What it means on OPT and H-1B */}
        <section id="h1b-wages" className={`${SECTION} scroll-mt-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead align="center" eyebrow="On OPT" title={`What these numbers mean if you need H-1B sponsorship`} />
            </Reveal>
            <div className={PROSE}>
              <p>
                Every H-1B job has a prevailing wage: the minimum the employer must pay, set by the occupation and the area
                of employment. The Department of Labor sets four wage levels from the same kind of local wage data shown
                above, so a {lower} job in {topMetro?.area ?? "a high-wage metro"} carries a different floor from the same
                job elsewhere.
              </p>
              <p>
                Under DOL&apos;s final rule, from February 9, 2027 the entry level (Level I) moves from the 17th to the 34th
                percentile of local wages, between the 25th percentile and the median in the table above. An offer near
                the bottom of your metro&apos;s range may meet a lower wage level than before, which matters for the
                H-1B lottery. Our{" "}
                <Link href="/opt/h1b-wage-rule" className="text-accent-soft underline-offset-2 hover:underline">
                  H-1B wage rule guide
                </Link>{" "}
                explains the change, and DOL&apos;s{" "}
                <a href={FLAG_WAGE_SEARCH} className="text-accent-soft underline-offset-2 hover:underline" rel="noopener">
                  FLAG wage search
                </a>{" "}
                gives the exact figure for a job title and county.
              </p>
              <p>
                To see whether a particular employer has sponsored before, use the{" "}
                <Link href="/opt/employer-lookup" className="text-accent-soft underline-offset-2 hover:underline">
                  employer lookup
                </Link>
                : it shows an employer&apos;s past H-1B filings and E-Verify enrollment, which STEM OPT also requires.
              </p>
            </div>
          </div>
        </section>

        {/* Resume */}
        <section id="resume" className={`${SECTION} scroll-mt-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead
                align="center"
                eyebrow="Resume"
                title={`Resume keywords for ${display.name} roles`}
                subtitle={`Terms that recur in ${lower} job descriptions. Use the ones you can back with a real result, inside your bullets rather than in a list.`}
              />
            </Reveal>
            <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-2.5">
              {content.keywords.map((k) => (
                <li key={k} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[13px] text-slate-200">{k}</li>
              ))}
            </ul>
            <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-white/[0.07] surface-panel p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-soft">Bullet formula</p>
              <p className="mt-3 text-[16px] leading-relaxed text-slate-200">{content.profile.bulletFormula}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-slate-500">
                Reviewers for this role look for {content.note.screened}.
              </p>
            </div>
            <div className="mx-auto mt-6 max-w-5xl space-y-4">
              <Fold eyebrow="Resume" title={`How to write a ${lower} resume`} as="h3">
                <div className={PROSE}>
                  {content.profile.resumeSections.map((s) => (
                    <div key={s.title}>
                      <h4 className="mb-2 text-[16px] font-semibold text-slate-100">{s.title}</h4>
                      <p>{s.body}</p>
                    </div>
                  ))}
                </div>
              </Fold>
              <Fold eyebrow="Avoid" title={`Common ${lower} resume mistakes`} as="h3">
                <ul className="mx-auto max-w-3xl list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-slate-400">
                  {content.profile.commonMistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </Fold>
            </div>
          </div>
        </section>

        {/* Interview questions */}
        <section id="interview-questions" className={`${SECTION} scroll-mt-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead
                align="center"
                eyebrow="Interview"
                title={`${display.name} interview questions and answers`}
                subtitle="Open a question to read the answer."
              />
            </Reveal>
            <div className="mx-auto max-w-4xl divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] surface-panel">
              {questions.map((qa, i) => (
                <details key={qa.question} className="group">
                  <summary className="flex cursor-pointer list-none items-start gap-4 p-5 hover:bg-white/[0.02] sm:p-6 [&::-webkit-details-marker]:hidden">
                    <span className="mt-0.5 font-mono text-[13px] tabular-nums text-accent-soft">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="flex-1 text-[16px] font-medium leading-snug text-slate-100">{qa.question}</h3>
                    <span aria-hidden="true" className="text-slate-500 transition-transform group-open:rotate-180">⌄</span>
                  </summary>
                  <p className="px-5 pb-6 pl-14 text-[15px] leading-relaxed text-slate-400 sm:px-6 sm:pl-[3.75rem]">{qa.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Negotiation */}
        <section id="negotiation" className={`${SECTION} scroll-mt-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead align="center" eyebrow="The offer" title={`Negotiating a ${lower} offer`} />
            </Reveal>
            <div className={PROSE}>
              <p>
                A {lower} package is typically {content.offerShape}. Compare offers on the whole package, at the same level,
                rather than by title or base salary alone.
              </p>
              <p>
                Use the metro table above as your anchor. If an offer sits below the median for your area, the 75th
                percentile is a defensible number to ask for when you can point to a strength the role values:{" "}
                {content.keywords.slice(0, 3).join(", ")}, or {content.note.screened}.
              </p>
            </div>
            <div className="mx-auto mt-8 max-w-5xl">
              <Fold eyebrow="Avoid" title={`Negotiation mistakes in ${content.category.toLowerCase()} roles`} as="h3">
                <ul className="mx-auto max-w-3xl list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-slate-400">
                  {content.negotiationMistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </Fold>
            </div>
          </div>
        </section>

        {/* More for this role */}
        <section className={`${SECTION} ${PAD}`}>
          <nav aria-label={`More for ${display.name}`} className={INNER}>
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">More for {plural}</h2>
            <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { href: `/cover-letter-examples/${role}`, label: `${display.name} cover letter example` },
                { href: "/free-ats-checker", label: "Check your resume's ATS score, free" },
                { href: "/interview-question-predictor", label: "Predict questions from a job description" },
                ...related.map((r) => ({ href: `/roles/${r}`, label: `${ROLE_DISPLAY[r].name} salary and guide` })),
              ].map((l) => (
                <li key={l.href} className="border-b border-white/[0.05]">
                  <Link href={l.href} className="group flex items-center justify-between gap-3 py-3 text-[15px] text-slate-400 transition-colors hover:text-white">
                    {l.label}
                    <Chevron className="text-slate-600 group-hover:text-slate-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section className={`${PAD} pb-24 pt-4`}>
          <Reveal>
            <CtaPanel
              title={`Get the ${lower} interview first`}
              body={<p>Preciprocal tailors your resume to each {lower} job and runs AI mock interviews for the role. Free plan, no card.</p>}
              action={
                <a href={signUp} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                  Start free <Chevron />
                </a>
              }
            />
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
