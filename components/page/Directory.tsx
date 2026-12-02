// The directory layout every hub page uses (interview questions, company
// prep, resume tips, salary guide, cover letter examples): a jump bar of
// categories under the hero, then one card grid per category. One component,
// so every hub looks and behaves the same.
import Link from "next/link";
import type { ReactNode } from "react";
import Chevron from "@/components/Chevron";
import { CARD, CARD_HOVER, INNER, PAD } from "@/components/page/Layout";
import { RevealGroup, RevealItem } from "@/components/page/Reveal";

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050810]";

export type DirectoryItem = { href: string; name: string; icon?: ReactNode };
export type DirectoryGroup = { label: string; items: DirectoryItem[] };

export const directoryId = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** A segmented bar of category links, centred under the hero. */
export function DirectoryJump({ groups, label = "Categories" }: { groups: DirectoryGroup[]; label?: string }) {
  return (
    <nav aria-label={label} className="flex max-w-4xl flex-wrap justify-center gap-2">
      {groups.map(g => (
        <a key={g.label} href={`#${directoryId(g.label)}`}
          className={`inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3.5 text-[13px] font-medium text-slate-300 transition-colors hover:border-white/[0.16] hover:bg-white/[0.05] hover:text-white ${FOCUS}`}>
          {g.label}
          <span className="tabular-nums text-[12px] text-slate-500">{g.items.length}</span>
        </a>
      ))}
    </nav>
  );
}

/** One card grid per category. `cta` is the small line under each card name ("Interview questions"). */
export function Directory({ groups, cta, unit = "guide" }: { groups: DirectoryGroup[]; cta: string; unit?: string }) {
  return (
    <section className={`border-t border-white/[0.05] py-16 sm:py-20 ${PAD}`}>
      <div className={`${INNER} space-y-14`}>
        {groups.map(({ label, items }) => {
          const id = directoryId(label);
          return (
            <section key={label} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
              <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-white/[0.06] pb-3">
                <h2 id={`${id}-title`} className="text-xl font-semibold leading-snug tracking-[-0.02em] text-white sm:text-2xl">{label}</h2>
                <span className="text-[12px] tabular-nums text-slate-500">{items.length} {unit}{items.length !== 1 ? "s" : ""}</span>
              </div>
              <RevealGroup as="ul" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map(item => (
                  <RevealItem as="li" key={item.href}>
                    <Link href={item.href} className={`group relative flex h-full items-center gap-4 overflow-hidden ${CARD} ${CARD_HOVER} p-5 ${FOCUS}`}>
                      {item.icon && (
                        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.07] bg-[#070b16] text-lg">
                          {item.icon}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-slate-100 transition-colors group-hover:text-white">{item.name}</p>
                        <p className="mt-0.5 text-[13px] text-slate-500 transition-colors group-hover:text-accent-soft">{cta} <Chevron /></p>
                      </div>
                    </Link>
                  </RevealItem>
                ))}
              </RevealGroup>
            </section>
          );
        })}
      </div>
    </section>
  );
}
