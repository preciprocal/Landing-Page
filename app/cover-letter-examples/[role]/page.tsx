/**
 * app/cover-letter-examples/[role]/page.tsx
 *
 * Dynamic route for role-specific cover letter example pages.
 * Targets: "cover letter example for [role]", "cover letter template [role]",
 *          "how to write a cover letter for [role]", "[role] cover letter 2026"
 *
 * Data source: lib/constants.ts (ROLE_META, ROLE_DISPLAY, ALL_ROLES)
 * Pattern: mirrors app/interview-questions/[role]/page.tsx
 * Layout: one centred column that reads as a flow. Hero with a meta stat
 * strip, then the example letter itself on one paper card with how each
 * paragraph works beneath it, the FAQ (collapsed answers), the related guides and examples as
 * compact links lists, and a CTA panel.
 *
 * File path: app/cover-letter-examples/[role]/page.tsx
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { ALL_ROLES, ROLE_DISPLAY, getRoleMeta, APP_URL } from "@/lib/constants";
import { fitTitle, titleField } from "@/lib/seoTitle";
import { getRoleContent } from "@/lib/roleContent";
import { getRoleWages, wage, BLS_YEAR } from "@/lib/blsWages";
import { EXAMPLE_LETTERS } from "@/lib/coverLetterLetters";
import Chevron from "@/components/Chevron";
import { PAD, INNER, SECTION, BTN_PRIMARY, BTN_SECONDARY, SectionHead, PageHero, CtaPanel, pad2, FaqSection } from "@/components/page/Layout";
import { Reveal, RevealGroup, RevealItem } from "@/components/page/Reveal";

// ── Static params ─────────────────────────────────────────────────────────────
export async function generateStaticParams() {
  return ALL_ROLES.map((role) => ({ role }));
}

// ── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ role: string }>;
}): Promise<Metadata> {
  const { role } = await params;
  if (!(ALL_ROLES as readonly string[]).includes(role)) return {};

  const meta = getRoleMeta(role);
  const display = ROLE_DISPLAY[role];
  const roleName = display?.name ?? role.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const canonical = `https://preciprocal.com/cover-letter-examples/${role}`;

  const title = titleField(fitTitle(`${roleName} Cover Letter Example`, " (2027)"));
  const description = `Free ${roleName} cover letter example and writing guide for 2027. What to include, what to avoid, and a full annotated template that gets past ATS and makes hiring managers keep reading.`;

  return {
    title,
    description,
    keywords: [
      `${roleName.toLowerCase()} cover letter`,
      `${roleName.toLowerCase()} cover letter example`,
      `${roleName.toLowerCase()} cover letter template`,
      `how to write a cover letter for ${roleName.toLowerCase()}`,
      `${roleName.toLowerCase()} cover letter 2027`,
      `cover letter example ${roleName.toLowerCase()}`,
      `${roleName.toLowerCase()} cover letter no experience`,
      `${roleName.toLowerCase()} cover letter new grad`,
    ],
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function getCoverLetterFAQs(roleName: string, content: ReturnType<typeof getRoleContent>) {
  const kws = content?.keywords ?? [];
  const angle = content?.profile.coverLetterAngle ?? "a concrete result you delivered";
  const proves = content?.profile.provesValue ?? "measurable outcomes";
  const screens = content?.profile.screeningFocus ?? "relevant experience";
  const mistake = content?.profile.commonMistakes[0] ?? "writing responsibilities instead of achievements";
  const positioning = content?.note.positioning ?? "";
  const roleScreened = content?.note.screened ?? screens;
  // BLS median for the role's occupation (lib/blsWages.ts), not an estimate.
  const wages = getRoleWages(content?.slug ?? "");
  const median = wages ? wage(wages.occupation.national, "p50") : null;
  const kwLead = kws.slice(0, 3).join(", ");
  const kwMore = kws.slice(3, 7).join(", ");

  return [
    {
      q: `What should a ${roleName} cover letter include?`,
      a: `Four components. An opening built around ${angle}. A second paragraph connecting your experience to the posting's top requirement in its own language, for ${roleName} roles that usually means terms like ${kwLead}. A third showing you understand what makes this company different. Then a short, direct close. Total length 250 to 350 words. ${positioning} Because reviewers are specifically looking for ${roleScreened}, the letter's job is to establish that in the first two sentences rather than build to it.`,
    },
    {
      q: `How long should a ${roleName} cover letter be?`,
      a: `One page, 250 to 350 words. Hiring managers reviewing ${roleName} applications spend well under a minute on the letter before deciding whether to open the resume. In this field the letter also serves as a writing sample, so brevity is read as a signal about how you would communicate on the job. If your argument does not fit in 350 words it is not focused enough yet.`,
    },
    {
      q: `How do I write a ${roleName} cover letter with no experience?`,
      a: `Lead with what you have built rather than what you lack. For ${roleName} work, projects and coursework count when they carry a real result, pick the one closest to ${proves} and describe it the way you would describe professional work. Use the vocabulary the field actually uses (${kwMore || kwLead}) so the letter reads as someone inside the discipline. Name the gap once, in a single confident sentence, then move on.`,
    },
    {
      q: `How do I make my ${roleName} cover letter stand out?`,
      a: `Three things almost nobody does. Name a specific detail about the company that is not on their homepage. Open with ${angle} rather than your name and the role title. And mirror the posting's exact phrasing for its top requirements instead of paraphrasing, ${roleName} postings repeat a recognisable vocabulary (${kwLead}), and matching it precisely is both an ATS signal and a credibility one.`,
    },
    {
      q: `What is the biggest mistake in ${roleName} cover letters?`,
      a: `Opening with "I am writing to express my interest in the ${roleName} position." Every letter says it, so it conveys nothing. The field-specific version of the same error is ${mistake}, it is the pattern that most often gets a ${roleName} application set aside, and it is entirely avoidable by leading with a result instead of a description of duties.`,
    },
    {
      q: `Should I mention salary expectations in a ${roleName} cover letter?`,
      a: `No, unless the posting explicitly asks. Raising compensation before the employer has decided they want you weakens your position. ${median ? `For context, the US median for ${wages!.occupation.title.toLowerCase()} was ${median} in May ${BLS_YEAR} (Bureau of Labor Statistics), and it varies a lot by city: useful for deciding whether to apply, but not something to put in the letter.` : "Pay varies a lot by city: useful to know before you apply, but not something to put in the letter."} If a form requires a number, give a range anchored to your research and note it is negotiable.`,
    },
  ];
}

// ── Layout helpers ────────────────────────────────────────────────────────────
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60";
const LIST_LABEL = "mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500";

function LinkList({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
      {links.map((link) => (
        <li key={link.href} className="border-b border-white/[0.05]">
          <Link href={link.href} className={`group flex items-center justify-between gap-3 py-3 text-[15px] text-slate-400 transition-colors hover:text-white ${FOCUS}`}>
            {link.label}
            <Chevron className="text-slate-600 group-hover:text-slate-300" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ── Page component ────────────────────────────────────────────────────────────
export default async function CoverLetterExampleRolePage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (!(ALL_ROLES as readonly string[]).includes(role)) notFound();

  const meta = getRoleMeta(role);
  const pageWages = getRoleWages(role);
  const median = pageWages ? wage(pageWages.occupation.national, "p50") : null;
  const display = ROLE_DISPLAY[role];
  const roleName = display?.name ?? role.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  const content = getRoleContent(role);
  // A complete letter written for this role (lib/coverLetterLetters.ts). It
  // replaced one shared template with the role's keywords swapped in, which
  // left these pages about 74% identical and kept many out of Google's index.
  const letter = EXAMPLE_LETTERS[role];
  if (!letter) notFound();
  // The four answers built from the role's own data. "How long" and "How do
  // I stand out" read the same on every role and were dropped with the tips.
  const faqs = getCoverLetterFAQs(roleName, content).filter((_, i) => [0, 2, 4, 5].includes(i));

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${roleName} Cover Letter Example (2027)`,
    description: `Free ${roleName} cover letter example and writing guide for 2027.`,
    url: `https://preciprocal.com/cover-letter-examples/${role}`,
    image: "https://preciprocal.com/og-image-v3.png",
    datePublished: "2027-05-01",
    dateModified: "2027-05-14",
    author: {
      "@type": "Organization",
      name: "Preciprocal",
      url: "https://preciprocal.com",
    },
    publisher: { "@id": "https://preciprocal.com/#organization" },
  };

  // The role's sibling guides and the free tools, as a compact links list.
  const moreLinks = [
    { href: `/roles/${role}`, label: `${roleName} salary, interview questions and resume keywords` },
    { href: "/interview-question-predictor", label: "Predict your interview questions" },
    { href: "/free-ats-checker", label: "Free ATS resume checker" },
  ];
  const relatedLinks = meta.relatedRoles.map((r) => ({
    href: `/cover-letter-examples/${r}`,
    label: `${r
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")} Cover Letter`,
  }));

  return (
    <div data-accent="blue" className="min-h-screen bg-[#050810]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://preciprocal.com" },
          { name: "Cover Letter Examples", url: "https://preciprocal.com/cover-letter-examples" },
          {
            name: `${roleName} Cover Letter`,
            url: `https://preciprocal.com/cover-letter-examples/${role}`,
          },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <Navbar />

      <main>
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Cover Letter Examples", href: "/cover-letter-examples" }, { label: roleName }]}
          title={<>{roleName} Cover Letter Example (2027)</>}
          subhead={
            <p>
              A free {roleName} cover letter example, annotated with what to include, what to avoid and how to
              structure it for ATS.
            </p>
          }
          aside={
            <div className="flex flex-col gap-3 lg:items-end">
              <a href={`${APP_URL}/sign-up`} className={`${BTN_PRIMARY} w-full sm:w-auto ${FOCUS}`}>
                Write mine free <Chevron />
              </a>
            </div>
          }
        >
          {/* Meta strip */}
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3 fill-sm-3">
            {[
              ...(median ? [{ label: `US median (BLS ${BLS_YEAR})`, value: median, mono: true }] : []),
              { label: "Top Employers", value: meta.topCompanies.slice(0, 3).join(", "), mono: false },
              { label: "Ideal Length", value: "250-350 words", mono: true },
            ].map((item) => (
              <div key={item.label} className="relative bg-[#070b16] p-6">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-accent-2/50 to-transparent" />
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.label}</dt>
                <dd className={`mt-2 font-semibold text-accent-soft text-[17px] ${item.mono ? "font-mono tabular-nums" : ""}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </PageHero>

        {/* 1. The letter itself, as one document, then how each paragraph works */}
        <section id="structure" aria-label={`${roleName} cover letter structure and example`} className={`${SECTION} scroll-mt-24 ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead
                align="center"
                eyebrow="Full example"
                title={`${roleName} cover letter example`}
                subtitle={`${letter.candidate}. ${letter.scenario}.`}
              />
            </Reveal>

            <Reveal>
              <article
                aria-label={`Example ${roleName} cover letter`}
                className="mx-auto max-w-[860px] rounded-2xl bg-[#f6f4ef] px-6 py-8 font-serif text-[16px] leading-[1.8] text-slate-800 sm:px-14 sm:py-14 sm:text-[17px]"
              >
                <p>Dear Hiring Manager,</p>
                {letter.paragraphs.map((para, i) => (
                  <p key={i} className="mt-5">{para}</p>
                ))}
                <p className="mt-7">Sincerely,</p>
                <p>[Your name]</p>
              </article>
            </Reveal>

            <div className="mx-auto mt-14 max-w-[860px]">
              <Reveal>
                <h3 className="text-center text-[17px] font-semibold text-white">Why this {roleName} letter works</h3>
              </Reveal>
              <RevealGroup as="ul" className="mt-6 grid gap-6 sm:grid-cols-3">
                {letter.whyItWorks.map((note, i) => (
                  <RevealItem as="li" key={i} className="flex gap-3">
                    <span aria-hidden="true" className="font-mono text-[12px] text-accent-soft/70">{pad2(i + 1)}</span>
                    <p className="text-[15px] leading-relaxed text-slate-400">{note}</p>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        </section>

        {/* 2. FAQ, collapsed */}
        <FaqSection className="scroll-mt-24" items={faqs} sectionProps={{ "id": "faq", "aria-label": `${roleName} cover letter FAQ` }} />

        {/* 3. Related links */}
        <section className={`${SECTION}  ${PAD}`}>
          <div className={INNER}>
            <div className="space-y-10">
              <nav id="more-guides" aria-label={`More ${roleName} guides`} className="scroll-mt-24">
                <h2 className={LIST_LABEL}>More {roleName} guides</h2>
                <LinkList links={moreLinks} />
              </nav>

              {relatedLinks.length > 0 && (
                <nav id="related" aria-label="Related cover letter examples" className="scroll-mt-24">
                  <h2 className={LIST_LABEL}>Related cover letter examples</h2>
                  <LinkList links={relatedLinks} />
                </nav>
              )}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section aria-label="Generate cover letter free" className={`${PAD} pb-24 pt-4`}>
          <Reveal>
            <CtaPanel
              title={<>Generate your {roleName} cover letter free</>}
              body={
                <p className="max-w-lg text-[15px]">
                  Paste the job description and get a personalised letter that matches your resume to the role.
                </p>
              }
              action={
                <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                  <a href={`${APP_URL}/sign-up`} className={BTN_PRIMARY}>
                    Generate free <Chevron />
                  </a>
                  <Link href="/cover-letter-examples" className={`${BTN_SECONDARY}  ${FOCUS}`}>
                    Browse all examples
                  </Link>
                </div>
              }
            />
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
