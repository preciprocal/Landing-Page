"use client";

/**
 * components/ProblemSection.tsx
 *
 * The homepage's "problem" beat, for the audience the product is built
 * around: F-1 students on OPT. Every figure here is a rule, not a statistic,
 * and each one is stated on the site's OPT guides, which are checked against
 * USCIS and DHS (Study in the States) sources. Do not add numbers to this
 * section unless they come from those guides.
 *
 * An earlier version showed "73% auto-rejected by ATS", "45% bomb interviews
 * from nerves" and "200+ applications per offer". None had a source, and the
 * first is a well known myth; they were removed.
 */

import Link from "next/link";
import { motion } from "framer-motion";
import { RevealOnScroll, StaggerChildren, StaggerItem, GlowDivider } from "@/components/LandingAnimations";
import { TextGenerateEffect } from "@/components/ui/TextGenerateEffect";

import { BODY, H2, LABEL, SMALL } from "@/components/page/Layout";
const FACTS = [
  {
    stat: "90",
    unit: "days",
    line: "of unemployment allowed on initial OPT, in total. The count runs while you apply.",
    color: "text-amber-400",
    bar: "from-amber-500 to-yellow-300",
    card: "border-amber-400/20 bg-amber-400/[0.04]",
    divider: "bg-amber-400/30",
  },
  {
    stat: "150",
    unit: "days",
    line: "in total with the STEM extension. It adds 60 days to what you have used, it does not reset the count.",
    color: "text-orange-400",
    bar: "from-orange-500 to-amber-300",
    card: "border-orange-400/20 bg-orange-400/[0.04]",
    divider: "bg-orange-400/30",
  },
  {
    stat: "I-983",
    unit: "",
    line: "To extend, your employer must be enrolled in E-Verify and sign a training plan with you. E-Verify is the requirement most likely to rule an employer out.",
    color: "text-rose-400",
    bar: "from-rose-500 to-pink-400",
    card: "border-rose-400/20 bg-rose-400/[0.04]",
    divider: "bg-rose-400/30",
  },
  {
    stat: "H-1B",
    unit: "",
    line: "is a lottery at most employers. Even one that will sponsor you cannot promise you a spot, unless it is cap-exempt.",
    color: "text-red-400",
    bar: "from-red-500 to-rose-400",
    card: "border-red-400/20 bg-red-400/[0.04]",
    divider: "bg-red-400/30",
  },
];

export default function ProblemSection() {
  return (
    <section className="relative overflow-hidden py-20">
      <div className="relative z-10 mx-auto max-w-[1400px] px-6">
        <GlowDivider />

        <RevealOnScroll className="mb-14 mt-10 text-center">
          <p className={`mb-3 ${LABEL} text-amber-400`}>The OPT reality</p>
          <h2 className={`${H2} mb-5`}>
            You are not just job hunting.
            <br />
            <span className="text-slate-500">You are racing a clock.</span>
          </h2>
          <TextGenerateEffect
            words="On OPT, every week of generic applications is a week off your count, and fewer employers can sponsor you."
            className={`mx-auto max-w-xl ${BODY}`}
            duration={0.4}
          />
        </RevealOnScroll>

        <StaggerChildren className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f, i) => (
            <StaggerItem className="h-full" key={f.stat}>
              {/* The card, not the stripe, watches the viewport: a stripe at
                  scaleY(0) has no height, so it could miss its own reveal and
                  stay hidden (the first two did). */}
              <motion.div
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, amount: 0.4 }}
                className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
              >
                {/* A thin line in the fact's colour across the top, drawn on reveal. */}
                <motion.span
                  aria-hidden="true"
                  variants={{
                    hidden: { scaleX: 0 },
                    shown: { scaleX: 1, transition: { delay: 0.25 + i * 0.12, duration: 0.6, ease: "easeOut" } },
                  }}
                  className={`absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r ${f.bar}`}
                />
                <p className="flex items-baseline gap-1.5">
                  <span className={`text-4xl font-semibold tracking-[-0.03em] ${f.color}`}>{f.stat}</span>
                  {f.unit && <span className="text-sm font-medium text-slate-500">{f.unit}</span>}
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-slate-300">{f.line}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerChildren>

        <p className={`mt-5 text-center ${SMALL}`}>
          Rules as published by USCIS and DHS. Not legal advice; your DSO has the final word on your case.{" "}
          <Link href="/opt" className="text-slate-300 underline decoration-white/20 underline-offset-4 hover:text-white">
            Read our OPT guides
          </Link>
        </p>

      </div>
    </section>
  );
}
