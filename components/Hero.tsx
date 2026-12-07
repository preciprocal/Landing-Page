import { APP_URL } from "@/lib/site";
import { ChevronRightIcon } from "@/components/Icons";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL, LEAD } from "@/components/page/Layout";

// Homepage hero.
//
// Server-rendered with no client JavaScript, so the headline (the page's
// largest paint) shows in the first frame. It used to start invisible and fade
// in under framer-motion after hydration, behind a WebGL aurora that redrew
// every frame and two animated spotlights: on a throttled phone the headline
// took about 7.8s to appear. The aurora is now a static gradient in the same
// violet tones, the headline gradient no longer shimmers, and only the small
// lines under the headline fade up, using the CSS animation the other page
// heroes use.

export default function Hero() {
  return (
    <section className="relative bg-[#050810] overflow-hidden" style={{ minHeight: "100svh" }}>

      {/* Static stand-in for the old aurora: the same violet palette, still. */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: [
            "radial-gradient(ellipse 55% 45% at 22% 18%, rgba(139,92,246,0.22), transparent 70%)",
            "radial-gradient(ellipse 50% 40% at 80% 20%, rgba(232,121,249,0.13), transparent 70%)",
            "radial-gradient(ellipse 70% 55% at 50% 55%, rgba(56,18,89,0.35), transparent 75%)",
          ].join(", "),
        }}
      />

      {/* Dark overlay */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none z-[3]"
        style={{
          background:
            "radial-gradient(ellipse 70% 65% at 50% 45%, rgba(5,8,16,0.30) 0%, rgba(5,8,16,0.70) 60%, rgba(5,8,16,0.97) 100%)",
        }}
      />

      {/* Vertical rule accent */}
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 pointer-events-none z-[4]"
        style={{
          top: "calc(50% - 240px)",
          width: "1px",
          height: "80px",
          background: "linear-gradient(to bottom, transparent, rgba(139,92,246,0.5), transparent)",
        }}
      />

      {/* Content */}
      {/* The navbar is fixed and transparent over this hero, and FloatingNavbar
          reserves no spacer on the homepage so the gradient runs behind it.
          That means the padding has to live here: the section background still
          fills the viewport, while the content is inset far enough to clear the
          bar. box-sizing is border-box, so the padding comes out of the 100svh
          rather than adding to it, and the content stays centred in what is
          left. Without this the headline renders straight through the nav links. */}
      <div
        className="relative z-10 flex flex-col items-center justify-center text-center px-6"
        style={{
          minHeight: "100svh",
          paddingTop: "calc(72px + var(--banner-h, 0px))",
        }}
      >
        {/* Eyebrow */}
        <p className={`mb-8 ${LABEL} text-indigo-400/70`}>
          AI job search for F-1 students on OPT
        </p>

        {/* Main headline: visible in the first frame, never animated. */}
        <h1
          className="font-extrabold tracking-[-0.04em] leading-[0.92] text-white select-none"
          style={{ fontSize: "clamp(3.8rem, 10vw, 8.5rem)" }}
        >
          Your OPT clock
          <br />
          <span
            className="relative inline-block"
            style={{
              backgroundImage: "linear-gradient(135deg, #c4b5fd 0%, #a78bfa 30%, #e879f9 65%, #a78bfa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              // Room for descenders ("g"): the gradient is clipped to this box.
              paddingBottom: "0.14em",
              marginBottom: "-0.14em",
            }}
          >
            is running.
          </span>
        </h1>

        {/* What it is, in the words people search for */}
        <p
          className={`mt-7 max-w-2xl ${LEAD} animate-fade-up opacity-0`}
          style={{ animationDelay: "100ms" }}
        >
          Tailored resumes, AI mock interviews and H-1B sponsor checks, built for international students.
        </p>

        {/* CTA row */}
        <div
          className="mt-9 flex flex-col sm:flex-row items-center gap-3 animate-fade-up opacity-0"
          style={{ animationDelay: "200ms" }}
        >
          <a
            href={`${APP_URL}/sign-up`}
            className={BTN_PRIMARY}
          >
            Start free
            <ChevronRightIcon className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>

          <a
            href="/opt/employer-lookup"
            className={BTN_SECONDARY}
          >
            Check an employer
          </a>
        </div>

        {/* Trust */}
        <p
          className="mt-5 text-[13px] text-slate-600 animate-fade-up opacity-0"
          style={{ animationDelay: "280ms" }}
        >
          Free plan · No credit card · .edu email gets a month of Pro free
        </p>

        {/* The core tools: a quiet row of links under the decision, not competing with it */}
        <nav
          aria-label="Core tools"
          className="mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-slate-500 sm:gap-x-1 animate-fade-up opacity-0"
          style={{ animationDelay: "360ms" }}
        >
          {[
            { href: "/resume-tailoring", label: "Resume tailoring" },
            { href: "/ai-mock-interview", label: "AI mock interviews" },
            { href: "/opt/employer-lookup", label: "H-1B sponsor checker" },
            { href: "/job-application-tracker", label: "Job tracker" },
            { href: "/auto-apply", label: "Auto-apply" },
          ].map((t, i) => (
            <span key={t.href} className="flex items-center">
              {i > 0 && <span aria-hidden="true" className="mx-2 hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />}
              <a href={t.href} className="rounded px-1 py-0.5 transition-colors hover:text-slate-200">{t.label}</a>
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
