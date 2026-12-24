/**
 * app/interview-prep/[company]/page.tsx
 *
 * All data (COMPANY_META, getCompanyMeta, getCompanyQuestions, ALL_COMPANIES)
 * lives in lib/constants.ts. This file is pure rendering logic only.
 *
 * Next.js 15 fix: params must be typed as Promise<{company: string}> in both
 * generateMetadata and the default export.
 *
 * Layout, one centred flow: hero with quick stats, the rounds as connected
 * stages (overview as the lead-in), how to stand out, FAQ, top roles and
 * related companies as a compact list, CTA panel.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CompanyPageJsonLd } from "@/components/JsonLd";
import { ALL_COMPANIES, getCompanyMeta, getCompanyQuestions, COMPANY_META, APP_URL } from "@/lib/constants";
import { fitTitle, stripBrand } from "@/lib/seoTitle";
import Chevron from "@/components/Chevron";
import { PAD, INNER, BTN_PRIMARY, BTN_SECONDARY, ACCENT_TEXT, Breadcrumbs, HeroBackdrop, SectionHead, CtaPanel, FaqSection, H1, H3, SMALL, LABEL, CARD } from "@/components/page/Layout";
import { Reveal, RevealGroup, RevealItem } from "@/components/page/Reveal";
import { getH1bSponsor, companyPageHref, H1B_SPONSORS } from "@/lib/h1bSponsors";
import { getEmployerProfile } from "@/lib/everify";
import { EVERIFY_LABEL, everifyState, fmt, fy, yearTotals } from "@/components/opt/H1bSponsorData";

// The H-1B record is read at build time and refreshed daily, as on the
// /opt/h1b-sponsors pages.
export const revalidate = 86400;

/**
 * The company's own USCIS H-1B and E-Verify record, for the employers whose
 * filing names were checked by hand (lib/h1bSponsors.ts). Null for the rest,
 * or if the data store is unreachable, so the page still renders.
 */
async function loadSponsorRecord(slug: string) {
  const sponsor = getH1bSponsor(slug);
  if (!sponsor) return null;
  try {
    const profile = await getEmployerProfile(sponsor.h1b, sponsor.everify);
    if (!profile || !profile.years.length) return null;
    const [t0, t1] = yearTotals(profile);
    return { t0, t1, ev: everifyState(profile) };
  } catch {
    return null;
  }
}

// Companies with a sponsor page are served there (next.config.ts redirects).
export async function generateStaticParams() {
  return ALL_COMPANIES.filter((c) => !H1B_SPONSORS.some((s) => s.slug === c)).map((company) => ({ company }));
}

export async function generateMetadata({ params }: { params: Promise<{ company: string }> }): Promise<Metadata> {
  const { company } = await params;
  const meta = getCompanyMeta(company);
  if (!meta) return {};
  const canonical = `https://preciprocal.com/interview-prep/${company}`;
  // COMPANY_META.title already ends with "| Preciprocal" and the layout
  // template appends it again, so a short title is built here instead. The
  // long stored title is still used for the OG and Twitter cards, which have
  // a much larger display budget.
  const title = fitTitle(`${meta.displayName} Interview Prep`, " (2027)");
  return {
    title,
    description: meta.description,
    alternates: { canonical },
    openGraph: { title: stripBrand(meta.title), description: meta.description, url: canonical, type: "article", images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: stripBrand(meta.title), description: meta.description },
  };
}

/** Stage columns on wide screens, one per stage (the data has 4 to 6). */
const STAGE_COLS: Record<number, string> = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
  7: "lg:grid-cols-7",
};

const DIFFICULTY_COLOR: Record<string, { color: string; bg: string; border: string }> = {
  "Medium":          { color: "#34d399", bg: "rgba(52,211,153,0.08)",  border: "rgba(52,211,153,0.2)" },
  "Hard":            { color: "#fbbf24", bg: "rgba(251,191,36,0.08)",  border: "rgba(251,191,36,0.2)" },
  "Very Hard":       { color: "#fb923c", bg: "rgba(251,146,60,0.08)",  border: "rgba(251,146,60,0.2)" },
  "Extremely Hard":  { color: "#f87171", bg: "rgba(248,113,113,0.08)", border: "rgba(248,113,113,0.2)" },
};

export default async function CompanyPrepPage({ params }: { params: Promise<{ company: string }> }) {
  const { company } = await params;
  const meta = getCompanyMeta(company);
  if (!meta) notFound();

  const record = await loadSponsorRecord(company);
  const name = meta.displayName;
  const sponsorQa = record
    ? {
        question: `Does ${name} sponsor H-1B visas?`,
        answer:
          record.t0.approvals > 0
            ? `USCIS records show ${fmt(record.t0.approvals)} H-1B workers approved for ${name} in ${fy(record.t0.year)}, ${fmt(record.t0.newEmployment)} of them for new employment. That is a past record, not a promise for any role, so ask the recruiter early.`
            : `USCIS records show no H-1B approvals for ${name} under the filing names we checked in ${fy(record.t0.year)}. It may file under another legal name, so ask the recruiter.`,
      }
    : null;
  const questions = [...getCompanyQuestions(company), ...(sponsorQa ? [sponsorQa] : [])];

  // Curated relations first, then fill from a rotation over every company so no
  // page is left with only its hub link. See the Related companies section.
  const relatedCompanySlugs: string[] = (() => {
    const picked = [...meta.relatedCompanies];
    const i = ALL_COMPANIES.findIndex((c) => c === company);
    const start = i === -1 ? 0 : i + 1;
    const rotated = [...ALL_COMPANIES.slice(start), ...ALL_COMPANIES.slice(0, start)];
    for (const slug of rotated) {
      if (picked.length >= 6) break;
      if (slug !== company && !picked.includes(slug)) picked.push(slug);
    }
    return picked;
  })();
  const diffStyle = DIFFICULTY_COLOR[meta.difficulty] ?? DIFFICULTY_COLOR["Hard"];

  // Group the process into stages: a "->" line is a part of the stage above it.
  const stages: { text: string; parts: string[] }[] = [];
  for (const step of meta.interviewProcess) {
    const text = step.replace(/^\s*->\s*/, "");
    if (/^\s*->/.test(step) && stages.length > 0) stages[stages.length - 1].parts.push(text);
    else stages.push({ text, parts: [] });
  }
  const mockUrl = `${APP_URL}/sign-up?tool=mock-interview`;

  return (
    <div data-accent="violet" className="min-h-screen bg-[#050810]">
      <CompanyPageJsonLd
        company={meta.displayName}
        slug={company}
        description={meta.description}
        questions={questions.map((q) => ({ question: q.question, answer: q.answer }))}
      />
      <Navbar />

      <main>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Interview Prep", href: "/interview-prep" }, { label: meta.displayName }]}
        />

        {/* Hero: tier and difficulty, H1, quick stats */}
        <section className={`relative overflow-hidden pb-14 pt-14 sm:pt-16 ${PAD}`}>
          <HeroBackdrop />
          <div className={`relative ${INNER}`}>
            <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-20">
              <div className="max-w-4xl animate-fade-up opacity-0">
                <div className="mb-7 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-deep/[0.08] px-3 py-1 text-[12px] font-medium text-accent-soft">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {meta.tier}
                  </span>
                  <span
                    className="rounded-full border px-3 py-1 text-[12px] font-medium"
                    style={{ color: diffStyle.color, background: diffStyle.bg, borderColor: diffStyle.border }}
                  >
                    {meta.difficulty}
                  </span>
                </div>

                <h1 className={H1}>
                  {"How to Get a Job at "}
                  <span className="block bg-gradient-to-r from-accent-soft via-accent to-accent-2 bg-clip-text text-transparent">
                    {meta.displayName} (2027)
                  </span>
                </h1>

                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
                  {meta.description}
                </p>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <a href={mockUrl} className={BTN_PRIMARY}>
                    Practice a {meta.displayName} mock interview <Chevron />
                  </a>
                  <a href="#process" className={BTN_SECONDARY}>
                    See the rounds
                  </a>
                </div>
              </div>

              {/* Quick stats */}
              <dl
                className="grid animate-fade-up gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] opacity-0 sm:grid-cols-3 lg:grid-cols-1 fill-sm-3 fill-lg-1"
                style={{ animationDelay: "120ms" }}
              >
                {[
                  { label: "Interview Rounds", value: `${meta.avgRounds} rounds` },
                  { label: "Timeline", value: meta.avgDuration },
                  { label: "Difficulty", value: meta.difficulty },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-baseline justify-between gap-4 bg-[#070b16] px-5 py-4 sm:block lg:flex">
                    <dt className="text-[13px] text-slate-500">{stat.label}</dt>
                    <dd className="text-[15px] font-semibold text-slate-100 sm:mt-1 lg:mt-0">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* The rounds: what the interview looks like, as a flow of stages.
            The overview sits under the heading as the lead-in. */}
        <section id="process" className={`scroll-mt-24 border-t border-white/[0.05] py-20 sm:py-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead
                align="center"
                className="mb-14"
                eyebrow="The process"
                title={<>Inside the {meta.displayName} interview,</>}
                accent="round by round"
                subtitle={meta.overview}
              />
            </Reveal>

            {/* The data marks the parts of a round with a leading "->" ("  -> 2
                coding rounds" under the onsite). Those attach to the stage
                above them, and only the stages are numbered. */}
            <RevealGroup as="ol" className={`relative grid gap-8 ${STAGE_COLS[stages.length] ?? "lg:grid-cols-4"} lg:gap-8`}>
              {/* The connecting line: down the numbers on phones, across them on wide screens. */}
              <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-px bg-gradient-to-b from-accent/50 via-white/[0.12] to-accent/50 lg:hidden" />
              <span
                aria-hidden="true"
                className="absolute top-6 hidden h-px bg-gradient-to-r from-accent/50 via-white/[0.12] to-accent/50 lg:block"
                style={{ left: `${50 / stages.length}%`, right: `${50 / stages.length}%` }}
              />
              {stages.map((stage, i) => (
                <RevealItem as="li" key={i} className="relative flex gap-5 lg:block lg:text-center">
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-accent/40 bg-[#050810] text-[15px] font-semibold text-accent-soft lg:mx-auto">
                    {i + 1}
                  </span>
                  <div className="min-w-0 pt-2.5 lg:pt-0">
                    <p className="text-[16px] font-semibold leading-snug text-white lg:mt-6">{stage.text}</p>
                    {stage.parts.length > 0 && (
                      <ul className="mt-3 space-y-2 lg:mx-auto lg:max-w-[16rem]">
                        {stage.parts.map((part) => (
                          <li key={part} className="rounded-lg border border-white/[0.07] surface-card px-3 py-2 text-[13px] leading-snug text-slate-400">
                            {part}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* What the company looks for, in its own words from the data. */}
        <section className={`border-t border-white/[0.05] py-20 sm:py-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead align="center" className="mb-8" eyebrow="Culture" title={`What ${name} looks for`} accent="in candidates" />
              <p className="mx-auto max-w-2xl text-center text-[17px] leading-relaxed text-slate-300">{meta.culture}</p>
              <p className={`mx-auto mt-6 max-w-2xl text-center ${SMALL}`}>
                Most hired for: {meta.topRoles.join(", ")}.
              </p>
            </Reveal>
          </div>
        </section>

        {/* How to stand out: an open list, one line each */}
        <section className={`border-t border-white/[0.05] py-20 sm:py-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead align="center" className="mb-14" eyebrow="Tips" title="How to stand out" accent={`at ${meta.displayName}`} />
            </Reveal>
            <RevealGroup as="ul" className="grid gap-x-12 gap-y-8 md:grid-cols-2">
              {meta.tips.map((tip, i) => (
                <RevealItem as="li" key={i} className="flex gap-4">
                  <span aria-hidden="true" className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/[0.12] text-accent-soft">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                      <path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <p className="text-[15px] leading-relaxed text-slate-300">{tip}</p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* FAQ as closed dropdowns. Answers stay in the HTML, so the FAQ structured data still matches the page. */}
        <FaqSection title={`${meta.displayName} interview questions, answered`} items={questions.map((qa) => ({ q: qa.question, a: qa.answer }))} />

        {/* Related companies, as a compact list.

            The curated relatedCompanies list is used first, then topped up by
            rotating through ALL_COMPANIES from this company's own position.
            Purely curated, four companies (DoorDash, Figma, Palantir, Tesla)
            appeared in nobody else's list and so had a single inbound link from
            the hub. The rotation guarantees every company page is reachable from
            several others, and being index-based it stays deterministic for SSR. */}
        <section className={`border-t border-white/[0.05] py-16 ${PAD}`}>
          <div className={INNER}>
            {relatedCompanySlugs.length > 0 && (
              <nav aria-labelledby="related-companies">
                <h2 id="related-companies" className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Also preparing for</h2>
                <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedCompanySlugs.map((slug) => {
                    const relMeta = COMPANY_META[slug];
                    const name = relMeta?.displayName ?? slug.charAt(0).toUpperCase() + slug.slice(1);
                    return (
                      <li key={slug} className="border-b border-white/[0.05]">
                        <Link
                          href={companyPageHref(slug)}
                          className="group flex items-center justify-between gap-3 py-3 text-[15px] text-slate-400 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none"
                        >
                          {name} Interview Prep
                          <Chevron className="text-slate-600 group-hover:text-slate-300" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>
        </section>

        {/* For F-1 students: the company's own public sponsorship record, with
            the figures shown here (USCIS H-1B Employer Data Hub and E-Verify, for
            the hand-checked filing names) and the full history one click away. */}
        <section aria-label={`${name} E-Verify and H-1B record`} className={`pb-12 ${PAD}`}>
          <div className={INNER}>
            <div className={`${CARD} p-6`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  <span className={`block ${LABEL} text-emerald-300`}>On OPT or STEM OPT?</span>
                  <span className={`mt-2 block ${H3}`}>Can {name} hire you? Its E-Verify and H-1B record</span>
                  <span className={`mt-1 block ${SMALL}`}>
                    {record
                      ? "From USCIS and E-Verify records. A past record, not a promise to sponsor any role."
                      : "E-Verify enrollment for STEM OPT and H-1B approvals by year, from USCIS records."}
                  </span>
                </span>
                <Link
                  href={getH1bSponsor(company) ? `/opt/h1b-sponsors/${company}` : `/opt/employer-lookup?q=${encodeURIComponent(name)}`}
                  className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-accent-soft hover:text-white"
                >
                  {getH1bSponsor(company) ? `Every year of ${name}'s record` : "Open employer lookup"} <Chevron />
                </Link>
              </div>
              {record && (
                <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3">
                  {[
                    { label: `H-1B approvals, ${fy(record.t0.year)}`, value: fmt(record.t0.approvals) },
                    { label: `For new employment, ${fy(record.t0.year)}`, value: fmt(record.t0.newEmployment) },
                    { label: "E-Verify, needed for STEM OPT", value: EVERIFY_LABEL[record.ev.state] },
                  ].map((st) => (
                    <div key={st.label} className="bg-[#070b16] px-5 py-4">
                      <dt className="text-[13px] text-slate-500">{st.label}</dt>
                      <dd className="mt-1 text-[18px] font-semibold text-slate-100">{st.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className={`pb-24 ${PAD}`}>
          <Reveal>
            <CtaPanel
              title={<>Walk into your {meta.displayName} interview <span className={ACCENT_TEXT}>already having done it.</span></>}
              body={
                <p>
                  Tailor your resume to the role, rehearse each round out loud, and track every application in one
                  place, for less than a coffee a week.
                </p>
              }
              action={
                <a href={mockUrl} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                  Start preparing free <Chevron />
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
