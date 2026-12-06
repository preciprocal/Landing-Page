/**
 * app/cover-letter-examples/page.tsx
 *
 * Hub page for all role-specific cover letter example guides.
 * Targets: "cover letter example [role]", "cover letter template [role]", "how to write a cover letter for [role]"
 *
 * Layout: hero, then the role directory as one open list per category, a
 * compact "Also useful" links list, and a CTA panel.
 *
 * File path: app/cover-letter-examples/page.tsx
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
  title: "Cover Letter Examples by Role: 41 Templates",
  description:
    "Free cover letter examples and templates for 40+ roles. Real examples for software engineers, product managers, data scientists, marketing managers, and more, updated for 2027.",
  alternates: { canonical: "https://preciprocal.com/cover-letter-examples" },
  openGraph: {
    title: "Cover Letter Examples by Role, Preciprocal",
    description:
      "Free cover letter templates for every major career path. Real examples with breakdowns for 2027.",
    url: "https://preciprocal.com/cover-letter-examples",
    type: "website",
  },
};

export default function CoverLetterExamplesIndexPage() {
  const grouped = ALL_ROLE_CATEGORIES.map((cat) => ({
    category: cat,
    roles: ALL_ROLES.filter((r) => ROLE_DISPLAY[r]?.category === cat),
  })).filter((g) => g.roles.length > 0);
  const groups: DirectoryGroup[] = grouped.map(({ category, roles }) => ({
    label: category,
    items: roles.filter((r) => ROLE_DISPLAY[r]).map((r) => ({ href: `/cover-letter-examples/${r}`, name: ROLE_DISPLAY[r].name, icon: ROLE_DISPLAY[r].icon })),
  }));

  return (
    <div data-accent="blue" className="min-h-screen bg-[#050810]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://preciprocal.com" },
          { name: "Cover Letter Examples", url: "https://preciprocal.com/cover-letter-examples" },
        ]}
      />
      <Navbar />

      <main>
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Cover Letter Examples" }]}
          title="Cover letter examples by role"
          subhead={
            <p>
              Annotated examples and templates for every major role, written to get past ATS.
            </p>
          }
        >
          <DirectoryJump groups={groups} />
        </PageHero>

        <Directory groups={groups} cta="Cover letter example" />

        {/* CTA */}
        <section className={`${PAD} pb-24 pt-4`}>
          <Reveal>
            <CtaPanel
              title="Want a cover letter written for your specific job in 30 seconds?"
              action={
                <a href={`${APP_URL}/sign-up`} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                  Generate my cover letter free <Chevron />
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
