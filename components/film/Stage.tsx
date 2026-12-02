"use client";
// The frame the homepage film plays in: tilted back in perspective, settling
// flat as it scrolls toward the middle of the screen, with a thin highlight
// along its top edge and a soft indigo bloom underneath. Transforms and
// opacity only.
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";

export function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 20%"] });
  const rotateX = useTransform(scrollYProgress, [0.25, 1], [14, 0]);
  const scale = useTransform(scrollYProgress, [0.25, 1], [0.95, 1]);
  const bloom = useTransform(scrollYProgress, [0.25, 1], [0.5, 1]);

  return (
    <div ref={ref} className="relative [perspective:1600px]">
      <motion.div aria-hidden="true" style={{ opacity: bloom }}
        className="pointer-events-none absolute inset-x-[6%] top-[8%] -z-10 h-[80%] rounded-full bg-[radial-gradient(closest-side,rgb(99_102_241/0.22),rgb(139_92_246/0.08)_60%,transparent)] blur-3xl" />
      <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
        <div className="relative rounded-[20px] bg-[linear-gradient(180deg,rgb(255_255_255/0.16),rgb(255_255_255/0.06)_18%,rgb(255_255_255/0.05))] p-px shadow-[0_50px_120px_-40px_rgb(0_0_0/0.9)]">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] -top-px h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.7),rgb(165_180_252/0.8),rgb(196_181_253/0.6),transparent)]" />
          <div className="overflow-hidden rounded-[19px] bg-[#0b0c0e]">{children}</div>
        </div>
      </motion.div>
    </div>
  );
}
