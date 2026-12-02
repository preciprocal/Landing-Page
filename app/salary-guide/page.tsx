/**
 * app/salary-guide/page.tsx
 *
 * Hub page for all role-specific salary guides.
 * Targets: "software engineer salary 2026", "product manager salary guide", etc.
 *
 * Layout: hero, then the role directory as one open list per category, a
 * compact "Also useful" links list, and a CTA panel.
 *
 * File path: app/salary-guide/page.tsx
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
  title: "Salary Guide by Role: 2026 Data & Negotiation",
  description:
    "Up-to-date 2026 salary data for 40+ roles. Base salary ranges, equity benchmarks, total compensation breakdowns, and negotiation scripts for software engineers, PMs, data scientists, and more.",
  alternates: { canonical: "https://preciprocal.com/salary-guide" },
  openGraph: {
    title: "Salary Guide by Role, Preciprocal 2026",
    description:
      "2026 salary ranges, equity benchmarks, and negotiation tips for every major role.",
    url: "https://preciprocal.com/salary-guide",
    type: "website",
  },
};

export default function SalaryGuideIndexPage() {
  const grouped = ALL_ROLE_CATEGORIES.map((cat) => ({
    category: cat,
    roles: ALL_ROLES.filter((r) => ROLE_DISPLAY[r]?.category === cat),
  })).filter((g) => g.roles.length > 0);
  const groups: DirectoryGroup[] = grouped.map(({ category, roles }) => ({
    label: category,
    items: roles.filter((r) => ROLE_DISPLAY[r]).map((r) => ({ href: `/salary-guide/${r}`, name: ROLE_DISPLAY[r].name, icon: ROLE_DISPLAY[r].icon })),
  }));

  return (
    <div data-accent="amber" className="min-h-screen bg-[#050810]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://preciprocal.com" },
          { name: "Salary Guide", url: "https://preciprocal.com/salary-guide" },
        ]}
      />
      <Navbar />

      <main>
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Salary Guide" }]}
          title="2026 salary guide by role"
          subhead={
            <p>
              Pay ranges, equity, total compensation and negotiation scripts for every major career path.
            </p>
          }
        >
          <DirectoryJump groups={groups} />
        </PageHero>

        <Directory groups={groups} cta="Salary guide" />

        {/* CTA */}
        <section className={`${PAD} pb-24 pt-4`}>
          <Reveal>
            <CtaPanel
              title="Once you know your number, let us help you get the interview that leads to it."
              action={
                <a href={`${APP_URL}/sign-up`} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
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
