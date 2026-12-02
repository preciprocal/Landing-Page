"use client";
// The frame the product films play in: a hairline frame with a thin highlight
// along its top edge and a soft indigo light underneath. It rises in once
// when it comes into view; nothing is tied to scrolling, so the browser never
// has to redraw the app window while the page scrolls.
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Stage({ children }: { children: ReactNode }) {
  return (
    <motion.div className="relative" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[4%] -bottom-10 top-[10%] -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgb(99_102_241/0.20),rgb(139_92_246/0.06)_60%,transparent)]" />
      <div className="relative rounded-[20px] bg-[linear-gradient(180deg,rgb(255_255_255/0.16),rgb(255_255_255/0.06)_18%,rgb(255_255_255/0.05))] p-px shadow-[0_50px_120px_-40px_rgb(0_0_0/0.9)]">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] -top-px h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.7),rgb(165_180_252/0.8),rgb(196_181_253/0.6),transparent)]" />
        <div className="overflow-hidden rounded-[19px] bg-[#0b0c0e] [contain:paint]">{children}</div>
      </div>
    </motion.div>
  );
}
