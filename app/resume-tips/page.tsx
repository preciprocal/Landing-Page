/**
 * app/resume-tips/page.tsx
 *
 * Hub page for all role-specific resume tip guides.
 * Targets: "resume tips for [role]", "how to write a [role] resume", "[role] resume guide"
 *
 * Layout: hero with a category jump row, then the role directory as one open
 * list per category, a compact "Also useful" links list, and a CTA panel.
 * Built on components/page/Layout.tsx.
 *
 * File path: app/resume-tips/page.tsx
 */

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Directory, DirectoryJump, type DirectoryGroup } from "@/components/page/Directory";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { ALL_ROLES, ROLE_DISPLAY, ALL_ROLE_CATEGORIES } from "@/lib/constants";
import Chevron from "@/components/Chevron";
import { PAD, BTN_PRIMARY, PageHero, CtaPanel } from "@/components/page/Layout";
import { Reveal } from "@/components/page/Reveal";

export const metadata: Metadata = {
  title: "Resume Tips by Role: 41 Career Guides",
  description:
    "Role-specific resume guides for 40+ careers. ATS keywords, bullet point formulas, format tips, and real examples for software engineers, PMs, data scientists, and more.",
  alternates: { canonical: "https://preciprocal.com/resume-tips" },
  openGraph: {
    title: "Resume Tips by Role, Preciprocal",
    description:
      "Role-specific resume writing guides. ATS keywords, bullet formulas, and format tips for every career path.",
    url: "https://preciprocal.com/resume-tips",
    type: "website",
  },
};

/** Anchor id for a category band. */

export default function ResumeTipsIndexPage() {
  const grouped = ALL_ROLE_CATEGORIES.map((cat) => ({
    category: cat,
    roles: ALL_ROLES.filter((r) => ROLE_DISPLAY[r]?.category === cat),
  })).filter((g) => g.roles.length > 0);
  const groups: DirectoryGroup[] = grouped.map(({ category, roles }) => ({
    label: category,
    items: roles.filter((r) => ROLE_DISPLAY[r]).map((r) => ({ href: `/resume-tips/${r}`, name: ROLE_DISPLAY[r].name, icon: ROLE_DISPLAY[r].icon })),
  }));

  return (
    <div data-accent="emerald" className="min-h-screen overflow-x-hidden bg-[#050810]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://preciprocal.com" },
          { name: "Resume Tips", url: "https://preciprocal.com/resume-tips" },
        ]}
      />
      <Navbar />

      <main>
        {/* Hero: breadcrumb, H1, subhead, counts, category jump row */}
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Resume Tips" }]}
          title="Resume tips "
          accent="by role"
          subhead={
            <p>
              ATS keywords, bullet formulas and before-and-after examples for every role.
            </p>
          }
        >
          <DirectoryJump groups={groups} />
        </PageHero>

        <Directory groups={groups} cta="Resume tips" />

        {/* CTA */}
        <section className={`pb-24 pt-4 ${PAD}`}>
          <Reveal>
            <CtaPanel
              title="Stop guessing why you're not hearing back."
              body={<p>Run your resume through our free ATS check and see what a screener sees, with the fixes that matter most first.</p>}
              action={
                <a href="/free-ats-checker" className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                  Check my resume free <Chevron />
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
