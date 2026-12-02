"use client";
// Pieces for the larger cards that lift out of the app window, and the end
// card every film closes on. Each film writes its own lift contents with
// these (films/*.tsx).
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_URL } from "@/lib/site";
import { DISPLAY } from "./app-ui";

export function Eyebrow({ icon: I, children, tone = "accent" }: { icon: LucideIcon; children: ReactNode; tone?: "accent" | "bad" | "warn" | "good" }) {
  const tones = {
    accent: "bg-[#6e79d6]/15 text-[#a3aaf0]", bad: "bg-rose-500/15 text-rose-300", warn: "bg-amber-500/15 text-amber-300", good: "bg-emerald-500/15 text-emerald-300",
  };
  return (
    <p className="flex items-center gap-2 text-[12px] font-medium text-[#8a8f98] sm:text-[13px]">
      <span className={cn("flex h-6 w-6 items-center justify-center rounded-md", tones[tone])}><I size={13} /></span>
      {children}
    </p>
  );
}

export function Big({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[34px] font-semibold leading-none tracking-[-0.035em] text-[#f7f8f8] tabular-nums sm:text-[56px]", DISPLAY, className)}>{children}</p>;
}

export function Unit({ children }: { children: ReactNode }) {
  return <span className="text-[20px] font-medium text-[#8a8f98] sm:text-[28px]">{children}</span>;
}

export function Line({ children }: { children: ReactNode }) {
  return <p className="mt-2.5 text-[14px] font-medium leading-snug tracking-[-0.015em] text-[#f7f8f8] sm:text-[20px]">{children}</p>;
}

/** A row of three small facts under the big figure (hidden on phones, where the card must stay short). */
export function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-4 hidden grid-cols-3 gap-2 border-t border-white/[0.07] pt-3.5 sm:grid">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[11.5px] leading-tight text-[#8a8f98]">{k}</dt>
          <dd className="mt-0.5 truncate text-[16px] font-medium tabular-nums text-[#f7f8f8]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The end card, laid out in units of the frame (it is a size container) so it
 * fills the picture the same way at every width. Film.tsx animates each
 * `data-outro` beat.
 */
export function EndCard({ linkable, headline, note }: { linkable: boolean; headline: ReactNode; note: string }) {
  const tab = linkable ? undefined : -1;
  const size = "h-[clamp(40px,7cqh,54px)] px-[clamp(18px,3.6cqh,30px)] text-[clamp(13px,2.3cqh,17px)]";
  return (
    <div data-outro="body" className="relative flex h-full flex-col items-center justify-center px-5 text-center sm:px-8 sm:pb-12">
      <div data-outro="word" className="flex items-center gap-[2cqh]">
        <Image src="/logo.png" alt="" width={96} height={96} className="h-[11cqh] w-[11cqh] rounded-[2.6cqh]" />
        <span className={cn("text-[9cqh] font-bold leading-none tracking-[-0.03em] text-[#f7f8f8]", DISPLAY)}>Preciprocal</span>
      </div>
      <p data-outro="head" className={cn("mt-[5cqh] max-w-[17em] text-balance text-[min(7.4cqw,5.4cqh)] font-bold leading-[1.1] tracking-[-0.03em] text-[#f7f8f8] sm:text-[min(4.4cqw,6.4cqh)]", DISPLAY)}>
        {headline}
      </p>
      <div data-outro="cta" className={cn("mt-[5cqh] flex w-full max-w-[300px] flex-col items-stretch gap-2.5 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-3", !linkable && "pointer-events-none")}>
        <a href={`${APP_URL}/sign-up`} tabIndex={tab}
          className={cn("inline-flex items-center justify-center gap-2 rounded-lg bg-[#f7f8f8] font-semibold text-[#08090a] transition-opacity hover:opacity-90", size)}>
          Start free<ArrowRight size={15} />
        </a>
        <Link href="/pricing" tabIndex={tab}
          className={cn("inline-flex items-center justify-center rounded-lg border border-white/[0.12] font-medium text-[#f7f8f8] transition-colors hover:bg-white/[0.05]", size)}>
          See pricing
        </Link>
      </div>
      <p data-outro="note" className="mt-[3cqh] text-[12px] text-[#8a8f98] sm:text-[clamp(12px,1.9cqh,15px)]">{note}</p>
    </div>
  );
}

/** The headline's accent, as the site uses it. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">{children}</span>;
}
