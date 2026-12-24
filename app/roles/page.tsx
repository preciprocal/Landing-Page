/**
 * app/roles/page.tsx
 *
 * Index of the role pages (/roles/[role]): pay from the Bureau of Labor
 * Statistics, resume keywords and interview questions for 41 roles. Replaces
 * the separate /salary-guide, /resume-tips and /interview-questions indexes,
 * which redirect here (next.config.ts).
 */

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Directory, DirectoryJump, type DirectoryGroup } from "@/components/page/Directory";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { ALL_ROLES, ROLE_DISPLAY, ALL_ROLE_CATEGORIES, APP_URL } from "@/lib/constants";
import { BLS_YEAR } from "@/lib/blsWages";
import Chevron from "@/components/Chevron";
import { PAD, BTN_PRIMARY, PageHero, CtaPanel } from "@/components/page/Layout";
import { Reveal } from "@/components/page/Reveal";

const URL = "https://preciprocal.com/roles";

export const metadata: Metadata = {
  title: "Salary, Interview Questions and Resume Keywords by Role",
  description: `US pay for 41 roles from the Bureau of Labor Statistics (May ${BLS_YEAR}), by metro area, with resume keywords, interview questions and what the wages mean for H-1B.`,
  alternates: { canonical: URL },
  openGraph: {
    title: "Salary, interview questions and resume keywords by role",
    description: `Official US pay data by metro area for 41 roles, plus resume keywords and interview questions.`,
    url: URL,
    type: "website",
  },
};

export default function RolesIndexPage() {
  const groups: DirectoryGroup[] = ALL_ROLE_CATEGORIES.map((category) => ({
    label: category,
    items: ALL_ROLES.filter((r) => ROLE_DISPLAY[r]?.category === category).map((r) => ({
      href: `/roles/${r}`,
      name: ROLE_DISPLAY[r].name,
      icon: ROLE_DISPLAY[r].icon,
    })),
  })).filter((g) => g.items.length > 0);

  return (
    <div data-accent="amber" className="min-h-screen bg-[#050810]">
      <BreadcrumbJsonLd items={[{ name: "Home", url: "https://preciprocal.com" }, { name: "Roles", url: URL }]} />
      <Navbar />

      <main>
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Roles" }]}
          title="Salary, interview questions and resume keywords by role"
          subhead={
            <p>
              For each role: what it pays in the US and in the biggest metro areas, from the Bureau of Labor Statistics
              (May {BLS_YEAR}), what that means for H-1B, the resume keywords that matter, and the interview questions
              to prepare.
            </p>
          }
        >
          <DirectoryJump groups={groups} />
        </PageHero>

        <Directory groups={groups} cta="Open guide" />

        <section className={`${PAD} pb-24 pt-4`}>
          <Reveal>
            <CtaPanel
              title="Know the number, then get the interview."
              action={
                <a href={`${APP_URL}/sign-up`} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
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
