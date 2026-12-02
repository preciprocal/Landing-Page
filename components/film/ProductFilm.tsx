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
import Film from "./Film";
import { HOME_FILM } from "./films/home";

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
    <div ref={ref} className={cn("relative overflow-x-clip pb-20", className)}>
      {/* Dot grid and a soft light, both faded out at the top so they never
          meet the section above in a hard edge. Plain gradients, no blur
          filters: they cost nothing to paint while the film plays. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_220px)]">
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(60%_55%_at_50%_50%,black,transparent)]" />
        <motion.div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_30%_30%,rgb(129_140_248/0.10),transparent_70%)]"
          initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : undefined} transition={{ duration: 1.6, ease: "easeOut" }} />
      </div>

      <div className="mx-auto max-w-[1400px] px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <h2 className={H2}><BlurWords text={title} on={on} /></h2>
          <p className={cn(LEAD, "mt-4")}><BlurWords text={sub} on={on} delay={0.35} /></p>
        </div>
        <Stage><Film film={HOME_FILM} /></Stage>
        <p className="mt-4 text-center text-[12.5px] text-slate-500">Example data for a fictional student. Google&apos;s E-Verify and H-1B figures are from USCIS and E-Verify records.</p>
      </div>
    </div>
  );
}
