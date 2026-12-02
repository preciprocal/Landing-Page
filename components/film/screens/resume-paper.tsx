"use client";
// A one-page resume, laid out the way a strong student resume is: name,
// contact line with links, Education with relevant courses, Professional
// Experience (organisation, location, dates, role in italics, bullets) and
// Technical Skills by group. Sized in em from one base font size, so a film
// can fit it to its column without a transform (camera targets are measured
// with offsetTop, which a transform would throw off).
import { cn } from "@/lib/utils";

export type ResumeLine = { head?: string; meta?: string; role?: string; label?: string; text?: string; bullets?: string[] };
export type ResumeDoc = {
  name: string;
  /** Contact parts in order; `link` ones show as blue underlined text. */
  contact: { t: string; link?: boolean }[];
  sections: { title: string; lines: ResumeLine[] }[];
};

/**
 * `letter`: drawn as the app's editor draws it, a US Letter page (816 by
 * 1056 px, one-inch margins, 10pt Calibri) scaled to the width it is given.
 * The scale comes from container query units, not a transform.
 */
export function ResumePaper({ doc, base = 8, letter, mark, highlight, cam, className }: {
  doc: ResumeDoc; base?: number; letter?: boolean; mark?: string; highlight?: string; cam?: (bullet: string) => string | undefined; className?: string;
}) {
  const page = (
    <div className={cn("overflow-hidden bg-white text-left leading-[1.32] text-black", className)}
      style={letter
        ? { fontSize: "calc(100cqw * 13.33 / 816)", aspectRatio: "816 / 1056", padding: "5.4em", fontFamily: "Calibri, Carlito, 'Segoe UI', sans-serif" }
        : { fontSize: base, fontFamily: "Calibri, Carlito, 'Segoe UI', sans-serif" }}>
      <p className="text-center text-[2.1em] font-bold uppercase leading-none tracking-[0.01em]">{doc.name}</p>
      <p className="mt-[0.5em] text-center text-[0.95em]">
        {doc.contact.map((c, i) => (
          <span key={c.t}>
            {i > 0 && <span className="mx-[0.35em] text-neutral-500">|</span>}
            <span className={c.link ? "text-[#1155cc] underline" : undefined}>{c.t}</span>
          </span>
        ))}
      </p>
      {doc.sections.map(s => (
        <section key={s.title} className="mt-[0.9em]">
          <p className="border-b-[0.16em] border-black pb-[0.1em] text-[1.02em] font-bold uppercase">{s.title}</p>
          {s.lines.map((l, i) => (
            <div key={i} className="mt-[0.4em]">
              {l.head && (
                <p className="flex items-baseline justify-between gap-[1em]">
                  <span><b>{l.head.split(",")[0]}</b>{l.head.includes(",") && <>,{l.head.slice(l.head.indexOf(",") + 1)}</>}</span>
                  {l.meta && <b className="shrink-0">{l.meta}</b>}
                </p>
              )}
              {l.role && <p className="italic">{l.role}</p>}
              {(l.label || l.text) && <p>{l.label && <b>{l.label} </b>}{l.text}</p>}
              {l.bullets && (
                <ul className="ml-[1.4em] list-disc">
                  {l.bullets.map(b => (
                    <li key={b} data-cam={cam?.(b)} className={cn("rounded-[3px] pl-[0.2em] transition-colors duration-500",
                      mark === b && "bg-[#fde68a] outline outline-2 outline-[#f59e0b]", highlight === b && "bg-emerald-100")}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
  return letter ? <div className="w-full" style={{ containerType: "inline-size" }}>{page}</div> : page;
}
