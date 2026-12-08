/**
 * app/creators/page.tsx
 *
 * The creator affiliate program: what creators earn, how it works, the
 * application form and the program terms. Every number comes from
 * lib/creators.ts, which matches what the app and the ERP do.
 */

import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BreadcrumbJsonLd, FAQJsonLd } from "@/components/JsonLd";
import CreatorApplyForm from "@/components/CreatorApplyForm";
import { CREATOR_PROGRAM as P, MONTHLY_EARNING as E } from "@/lib/creators";
import { PAD, INNER, SECTION, BTN_PRIMARY, CARD_SOLID, PANEL, LABEL, BODY, PageHero, SectionHead, Fold, FaqSection } from "@/components/page/Layout";
import { Reveal, RevealGroup, RevealItem } from "@/components/page/Reveal";

const URL_ = "https://preciprocal.com/creators";
const pct = `${Math.round(P.commissionRate * 100)}%`;
const usd = (n: number) => `$${n.toFixed(2)}`;

export const metadata: Metadata = {
  title: { absolute: "Preciprocal Creator Program: Earn 30% Recurring Commission" },
  description: `Share Preciprocal with your audience and earn ${pct} of every paid subscription you refer for 12 months. Your viewers get ${P.viewerDiscountPercent}% off their first month.`,
  alternates: { canonical: URL_ },
  openGraph: {
    title: "Preciprocal Creator Program",
    description: `Earn ${pct} recurring commission for 12 months on every paid subscription you refer.`,
    url: URL_,
    type: "website",
    images: [{ url: "https://preciprocal.com/og-image-v3.png", width: 1200, height: 630 }],
  },
};

const NUMBERS = [
  { value: pct, label: "of every paid subscription", note: `for each user's first ${P.commissionMonths} paid months` },
  { value: `${P.viewerDiscountPercent}%`, label: "off for your audience", note: "on their first paid month, with your code" },
  { value: usd(E.premium), label: "a month per Premium user", note: `${usd(E.pro)} a month per Pro user` },
];

const STEPS = [
  { title: "Apply", body: "Tell us where your audience is and how you would share Preciprocal. We read every application ourselves." },
  { title: "Get your link and code", body: "Once approved, you get a link, your own code (the one you pick, like JANE10) that gives your viewers 10% off, and a creator page in the app with your numbers." },
  { title: "Earn on every paid month", body: `When someone you referred pays for Pro or Premium, you earn ${pct} of it, every month, for up to ${P.commissionMonths} months.` },
];

const TERMS = [
  `You earn ${pct} of the amount a referred user actually pays for a Pro or Premium subscription (after discounts, before tax), for each of their first ${P.commissionMonths} paid months. Free accounts, free trials, the student free month and one-time packs do not earn commission.`,
  `A user counts as yours when they create their account through your link within ${P.referralWindowDays} days of clicking it, or use your code at checkout. If they use your code, the code decides. Once a user has paid, their referrer does not change.`,
  `Each commission is held for ${P.holdDays} days after the payment, because users can ask for a refund. A refunded or disputed payment earns no commission.`,
  `We pay once a month by ${P.payoutMethods.join(" or ")}, once at least $${P.minPayoutUsd} is ready to pay. Smaller amounts roll over to the next month.`,
  "No self-referrals: you cannot earn commission on your own account or accounts you control.",
  "No paid ads that bid on Preciprocal or its variations, and no listing your code on coupon or deal sites.",
  "Do not make claims about results Preciprocal cannot promise, such as guaranteed jobs, offers or visa outcomes.",
  "We may pause or end the program, or remove a creator who breaks these terms. Commissions already earned under the terms are still paid.",
];

const FAQS = [
  { q: "How much can I earn?", a: `${pct} of each paid month for up to ${P.commissionMonths} months per user. That is ${usd(E.pro)} a month for each Pro user and ${usd(E.premium)} a month for each Premium user you refer.` },
  { q: "Do I earn when someone signs up for free?", a: "No. You earn when someone you referred pays for Pro or Premium, so every commission is real revenue." },
  { q: "What do my viewers get?", a: `${P.viewerDiscountPercent}% off their first paid month when they enter your code at checkout.` },
  { q: "When do I get paid?", a: `Commissions are held for ${P.holdDays} days, then paid monthly by ${P.payoutMethods.join(" or ")} once at least $${P.minPayoutUsd} is ready.` },
  { q: "Where do I see my numbers?", a: "Your creator page in the app shows clicks, sign-ups, paying users and what you have earned, held and been paid." },
  { q: "Who can apply?", a: "Anyone who makes content for students, new grads or job seekers, on any platform. Audience size matters less than fit." },
];

export default function CreatorsPage() {
  return (
    <div data-accent="indigo" className="min-h-screen bg-[#050810]">
      <BreadcrumbJsonLd items={[{ name: "Home", url: "https://preciprocal.com" }, { name: "Creators", url: URL_ }]} />
      <FAQJsonLd items={FAQS} />
      <Navbar />

      <main className="relative overflow-hidden">
        <PageHero
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Creators" }]}
          badge={<><Sparkles aria-hidden="true" className="h-3 w-3" />Creator program</>}
          title="Help job seekers. "
          accent="Get paid every month."
          subhead={<p>Share Preciprocal with your audience and earn {pct} of every paid subscription you refer, for {P.commissionMonths} months.</p>}
        >
          <div className="mt-8 flex justify-center">
            <a href="#apply" className={`${BTN_PRIMARY} w-full sm:w-auto`}>Apply to the program</a>
          </div>
        </PageHero>

        <section aria-label="What you earn" className={`${SECTION} ${PAD}`}>
          <RevealGroup as="ul" className={`${INNER} grid gap-4 sm:grid-cols-3`}>
            {NUMBERS.map((n) => (
              <RevealItem as="li" key={n.label} className={`${CARD_SOLID} p-7`}>
                <p className="text-[2.75rem] font-semibold leading-none tracking-[-0.04em] text-white">{n.value}</p>
                <p className="mt-3 text-[15px] font-medium text-slate-200">{n.label}</p>
                <p className="mt-1 text-[14px] text-slate-500">{n.note}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        <section aria-label="How it works" className={`${SECTION} ${PAD}`}>
          <div className={INNER}>
            <Reveal>
              <SectionHead align="center" className="mb-12" eyebrow="How it works" title="Three steps." accent="Then it compounds." />
            </Reveal>
            <RevealGroup as="ol" className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <RevealItem as="li" key={s.title} className={`${CARD_SOLID} p-7`}>
                  <p className={`${LABEL} text-accent-soft`}>Step 0{i + 1}</p>
                  <h3 className="mt-3 text-[17px] font-semibold text-white">{s.title}</h3>
                  <p className={`mt-2 ${BODY}`}>{s.body}</p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        <section id="apply" aria-label="Apply" className={`${SECTION} ${PAD} scroll-mt-24`}>
          <div className={`${INNER} grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
            <Reveal>
              <SectionHead
                className="mb-0"
                eyebrow="Apply"
                title="Make content for job seekers?"
                accent="Let's work together."
                subtitle="Tell us a little about your audience. If it is a fit, you will get your link, your code and your creator page by email."
              />
            </Reveal>
            <Reveal className={`${PANEL} p-6 sm:p-8`}>
              <CreatorApplyForm />
            </Reveal>
          </div>
        </section>

        <section id="terms" aria-label="Program terms" className={`${SECTION} ${PAD} scroll-mt-24`}>
          <div className={INNER}>
            <Fold eyebrow="The fine print" title="Creator program terms" meta={`${TERMS.length} rules, in plain words`}>
              <ol className="max-w-[68ch] space-y-4">
                {TERMS.map((t, i) => (
                  <li key={i} className="flex gap-4 text-[15px] leading-relaxed text-slate-400">
                    <span className="mt-0.5 font-mono text-[12px] text-slate-600">0{i + 1}</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ol>
            </Fold>
          </div>
        </section>

        <FaqSection items={FAQS} />
      </main>

      <Footer />
    </div>
  );
}
