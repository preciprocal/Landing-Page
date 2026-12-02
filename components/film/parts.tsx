"use client";
// Small building blocks shared by the film's screens. Colours are the
// Dashboard app's own (the film shows the app), not the landing site's.
import { animate, motion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const EASE = [0.21, 0.47, 0.32, 0.98] as const;

/** App palette (Dashboard globals). */
export const C = {
  bg: "#08090a", ink: "#f7f8f8", body: "#d0d3d8", muted: "#8a8f98", faint: "#62666d",
  accent: "#6e79d6", good: "#4cb782", warn: "#f2c94c", bad: "#eb5757",
} as const;

/** A screen fades in over this long (seconds); its counts and bars start once it is in. */
export const APPEAR = 0.5;

/** What every screen receives: time since its scene started, and whether it plays or shows its finished state. */
export type ScreenProps = { t: number; live: boolean };

const fmt = (n: number, decimals: number, prefix: string, suffix: string) =>
  `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

/**
 * A number that ticks up once its screen is in. The count writes straight to
 * the DOM so the film's clock re-rendering the screen never restarts it; an
 * invisible copy of the final value keeps the width fixed.
 */
export function Num({ value, live, prefix = "", suffix = "", decimals = 0, delay = 0, from = 0.55, className }: {
  value: number; live: boolean; prefix?: string; suffix?: string; decimals?: number; delay?: number; from?: number; className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const start = value * from;
  useEffect(() => {
    if (!live) return;
    const el = ref.current;
    const c = animate(start, value, {
      duration: 1.1, delay: APPEAR + delay, ease: EASE,
      onUpdate: v => { if (el) el.textContent = fmt(v, decimals, prefix, suffix); },
    });
    return () => c.stop();
  }, [live, start, value, delay, decimals, prefix, suffix]);
  return (
    <span className={cn("inline-grid tabular-nums", className)}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">{fmt(value, decimals, prefix, suffix)}</span>
      <span ref={ref} className="col-start-1 row-start-1">{fmt(live ? start : value, decimals, prefix, suffix)}</span>
    </span>
  );
}

/** A card in the app: hairline edge, a title row, then the content. */
export function Panel({ title, meta, children, className, bodyClassName, cam }: {
  title: ReactNode; meta?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string; cam?: string;
}) {
  return (
    <div data-cam={cam} className={cn("flex min-w-0 flex-col rounded-xl border border-white/[0.07] bg-white/[0.02]", className)}>
      <div className="flex min-h-10 items-center justify-between gap-3 border-b border-white/[0.06] px-3.5 py-2">
        <span className="min-w-0 truncate text-[12.5px] font-medium text-[#f7f8f8]">{title}</span>
        {meta && <span className="shrink-0 text-[11px] text-[#8a8f98]">{meta}</span>}
      </div>
      <div className={cn("min-h-0 flex-1", bodyClassName)}>{children}</div>
    </div>
  );
}

/** A thin bar that grows from the left when its screen appears. */
export function Bar({ pct, color = C.accent, live, delay = 0, className }: { pct: number; color?: string; live: boolean; delay?: number; className?: string }) {
  return (
    <span className={cn("block h-1.5 overflow-hidden rounded-full bg-white/[0.06]", className)}>
      <motion.span className="block h-full origin-left rounded-full" style={{ background: color }}
        initial={live ? { scaleX: 0 } : false} animate={{ scaleX: pct / 100 }}
        transition={{ duration: 0.8, delay: live ? APPEAR + delay : 0, ease: EASE }} />
    </span>
  );
}

/** A green tick in a soft circle, or a small spinner while the item is still running. */
export function Status({ done, live }: { done: boolean; live: boolean }) {
  return (
    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
      {done ? (
        <motion.span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4cb782]/15 text-[#4cb782]"
          initial={live ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3, ease: EASE }}>
          <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
        </motion.span>
      ) : (
        <span className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-white/10 border-t-[#8b93e6]" />
      )}
    </span>
  );
}

/** A small rounded tag in one of the app's status tones. */
export function Tag({ tone = "muted", children, className }: { tone?: "good" | "warn" | "bad" | "accent" | "muted"; children: ReactNode; className?: string }) {
  const tones = {
    good: "bg-[#4cb782]/12 text-[#4cb782]",
    warn: "bg-[#f2c94c]/12 text-[#f2c94c]",
    bad: "bg-[#eb5757]/12 text-[#eb5757]",
    accent: "bg-[#6e79d6]/15 text-[#a3aaf0]",
    muted: "bg-white/[0.05] text-[#8a8f98]",
  };
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10.5px] font-medium", tones[tone], className)}>{children}</span>;
}
