/**
 * app/interview-questions/page.tsx
 *
 * Hub page for all role-based interview question guides.
 * ALL_ROLES, ROLE_DISPLAY, and ALL_ROLE_CATEGORIES come from lib/constants.ts.
 *
 * Layout: hero with a jump list of industries, then one full-width band per
 * industry (heading row, role cards beneath), the two cross-links as compact
 * rows, and the practice CTA panel. Built on components/page.
 */

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Directory, DirectoryJump, type DirectoryGroup } from "@/components/page/Directory";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { ALL_ROLES, ROLE_DISPLAY, ALL_ROLE_CATEGORIES, APP_URL } from "@/lib/constants";
import Chevron from "@/components/Chevron";
import { PAD, BTN_PRIMARY, PageHero, CtaPanel } from "@/components/page/Layout";
import { Reveal } from "@/components/page/Reveal";

export const metadata: Metadata = {
  title: "Interview Questions by Role: 40+ Careers",
  description: "Free interview question guides for 40+ roles: software engineer, product manager, data scientist, financial analyst, marketing manager, and more. Real Q&As with detailed answers, salary benchmarks, and prep tips for 2026.",
  alternates: { canonical: "https://preciprocal.com/interview-questions" },
  openGraph: {
    title: "Interview Questions by Role 2026: Preciprocal",
    description: "Free Q&A guides for 40+ roles. Real questions, detailed answers, salary ranges, and preparation tips updated for 2026.",
    url: "https://preciprocal.com/interview-questions",
    type: "website",
  },
};

/** In-page anchor for an industry band, e.g. "Data & Analytics" to "data-analytics". */

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050810]";

export default function InterviewQuestionsIndexPage() {
  const grouped = ALL_ROLE_CATEGORIES.map((cat) => ({
    category: cat,
    roles: ALL_ROLES.filter((r) => ROLE_DISPLAY[r]?.category === cat),
  })).filter((g) => g.roles.length > 0);
  const groups: DirectoryGroup[] = grouped.map(({ category, roles }) => ({
    label: category,
    items: roles.filter((r) => ROLE_DISPLAY[r]).map((r) => ({ href: `/interview-questions/${r}`, name: ROLE_DISPLAY[r].name, icon: ROLE_DISPLAY[r].icon })),
  }));

  return (
    <div data-accent="sky" className="min-h-screen bg-[#050810]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://preciprocal.com" },
          { name: "Interview Questions", url: "https://preciprocal.com/interview-questions" },
        ]}
      />
      <Navbar />

      <main>
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Interview Questions" }]}
          title={<>Interview questions{" "}</>}
          accent="by role"
          subhead={
            <>
              <p>
                Common questions with detailed answers and prep tips for every major career path.
              </p>
              <p className="mt-3 font-mono text-[13px] uppercase tracking-[0.16em] text-slate-500">
                {ALL_ROLES.length} roles across {ALL_ROLE_CATEGORIES.length} industries
              </p>
            </>
          }
        >
          <DirectoryJump groups={groups} />
        </PageHero>

        <Directory groups={groups} cta="Interview questions" />

        {/* Practice CTA */}
        <section className={`${PAD} pb-24`}>
          <Reveal>
            <CtaPanel
              title="Reading questions is step one. Answering them out loud is the prep."
              action={
                <a href={`${APP_URL}/sign-up`} className={`${BTN_PRIMARY} w-full sm:w-auto ${FOCUS}`}>
                  Practice with AI mock interviews, free <Chevron />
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
