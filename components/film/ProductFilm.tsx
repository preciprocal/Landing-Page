"use client";
// The product film's section: a heading whose words resolve out of a blur,
// a dot grid that fades out toward the edges, a spotlight that sweeps in once
// from the top left, and the film in its tilted Stage. Aceternity-style
// effects, all one-shot: nothing keeps moving after it has arrived, apart
// from the film itself.
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { H2, LEAD } from "@/components/page/Layout";
import { Stage } from "./Stage";
import HeroFilm from "./HeroFilm";

function BlurWords({ text, className, delay = 0, on }: { text: string; className?: string; delay?: number; on: boolean }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <motion.span key={i} className="inline-block whitespace-pre"
          initial={{ opacity: 0, filter: "blur(8px)", y: 6 }} animate={on ? { opacity: 1, filter: "blur(0px)", y: 0 } : undefined}
          transition={{ duration: 0.5, delay: delay + i * 0.05, ease: [0.16, 1, 0.3, 1] }}>
          {w}{" "}
        </motion.span>
      ))}
    </span>
  );
}

export default function ProductFilm({ title = "See Preciprocal in action", sub = "One student's OPT job search on the real app: the clock, the employer check, a tailored resume and a practice interview.", className }: {
  title?: string; sub?: string; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  return (
    <div ref={ref} className={cn("relative overflow-x-clip pb-20 pt-6", className)}>
      {/* Dot grid, masked to a soft oval behind the film. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(60%_55%_at_50%_45%,black,transparent)]" />
      {/* Spotlight: sweeps in once when the section comes into view. */}
      <svg aria-hidden="true" viewBox="0 0 3787 2842" fill="none"
        className={cn("pointer-events-none absolute -top-40 left-0 -z-10 h-[150%] w-[140%] opacity-0 md:-top-24 md:left-40 lg:w-[84%]", on && "animate-spotlight")}>
        <g filter="url(#film-spot-blur)">
          <ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501" transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)" fill="#a5b4fc" fillOpacity="0.16" />
        </g>
        <defs>
          <filter id="film-spot-blur" x="0.860352" y="0.838989" width="3785.16" height="2840.26" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
            <feGaussianBlur stdDeviation="151" result="effect1_foregroundBlur" />
          </filter>
        </defs>
      </svg>

      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <h2 className={H2}><BlurWords text={title} on={on} /></h2>
          <p className={cn(LEAD, "mt-4")}><BlurWords text={sub} on={on} delay={0.35} /></p>
        </div>
        <Stage><HeroFilm /></Stage>
        <p className="mt-4 text-center text-[12.5px] text-slate-500">Example data for a fictional student. Google&apos;s E-Verify and H-1B figures are from USCIS and E-Verify records.</p>
      </div>
    </div>
  );
}
