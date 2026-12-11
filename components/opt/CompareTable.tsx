/**
 * components/opt/CompareTable.tsx
 *
 * The side-by-side table the /opt guides use to compare post-completion OPT
 * with STEM OPT (same markup as the one on /opt/self-employment). Server
 * component: plain markup, no state.
 */

import type { ReactNode } from "react";

interface Props {
  /** Column headings after the first (row label) column. */
  columns: string[];
  rows: [label: string, ...cells: ReactNode[]][];
  caption?: string;
}

export default function CompareTable({ columns, rows, caption }: Props) {
  return (
    <div className="rounded-xl border border-white/[0.07] surface-card p-6 overflow-x-auto">
      <table className="w-full min-w-[560px] text-[15px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="text-left text-slate-200">
            <th scope="col" className="pb-2 pr-4" />
            {columns.map((c) => (
              <th key={c} scope="col" className="pb-2 pr-4 last:pr-0">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...cells]) => (
            <tr key={label} className="border-t border-white/[0.06] align-top">
              <th scope="row" className="py-2 pr-4 text-left font-normal text-slate-200">{label}</th>
              {cells.map((c, i) => (
                <td key={i} className="py-2 pr-4 last:pr-0">{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
