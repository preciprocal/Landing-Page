"use client";
// Helpers for screens that type into fields and scroll the page, used by the
// mock interview and Interview Journal films.
//
// The camera measures targets on each screen's finished copy with offsetTop,
// which ignores transforms. A page that scrolls mid-scene is therefore laid
// out at its final scroll in the finished copy (negative margin), and the
// live copy animates there with a transform. Targets the camera visits before
// the scroll get a Ghost: an invisible box at the element's pre-scroll place.
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE = [0.62, 0, 0.18, 1] as const;

/** Page content scrolled by `from` px, moving to `to` px at `at` ms. The finished copy sits at `to`. */
export function Scroll({ t, live, from = 0, to, at, children }: { t: number; live: boolean; from?: number; to: number; at: number; children: ReactNode }) {
  if (!live) return <div style={{ marginTop: -to }}>{children}</div>;
  const done = t >= at;
  return (
    <div style={{ marginTop: -to }}>
      <motion.div initial={false} animate={{ y: done ? 0 : to - from }} transition={{ duration: done ? 0.9 : 0, ease: EASE }}>
        {children}
      </motion.div>
    </div>
  );
}

/** A camera target where its parent (which must be `relative`) was `dy` px further down, before the page scrolled. */
export function Ghost({ cam, dy }: { cam: string; dy: number }) {
  return <span aria-hidden="true" data-cam={cam} className="pointer-events-none invisible absolute inset-x-0 h-full" style={{ top: dy }} />;
}

/** How much of `text` is typed `t` ms in, typing from `from` to `to`. */
export function typed(text: string, t: number, live: boolean, from: number, to: number) {
  if (!live || t >= to) return text;
  if (t < from) return "";
  return text.slice(0, Math.max(1, Math.round((text.length * (t - from)) / (to - from))));
}

/** True while a field is being typed into. */
export const typing = (t: number, live: boolean, from: number, to: number) => live && t >= from - 200 && t < to + 300;

/** .field:focus in the app. */
export const FOCUS = "!border-[rgba(110,121,214,0.7)] !bg-white/[0.04] shadow-[0_0_0_3px_rgba(110,121,214,0.25)]";

/** The text caret at the end of a field being typed into. */
export function Caret({ on }: { on: boolean }) {
  return on ? <span aria-hidden="true" className="ml-px inline-block h-[1.05em] w-px translate-y-[0.15em] animate-pulse bg-[#c3c9ff]" /> : null;
}

/** A button that dips when the pointer presses it at `press` ms. */
export function Press({ t, live, press, className, children, cam }: { t: number; live: boolean; press?: number; className?: string; children: ReactNode; cam?: string }) {
  const down = live && press !== undefined && t >= press - 40 && t < press + 160;
  return (
    <motion.span data-cam={cam} className={cn("relative", className)} animate={{ scale: down ? 0.96 : 1 }} transition={{ duration: 0.12 }}>
      {children}
    </motion.span>
  );
}
