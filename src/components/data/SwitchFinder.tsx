"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { track } from "@/components/Consent";
import { ToolDisclosure } from "@/components/tools/ToolDisclosure";
import { ChapterCard, type ChapterInfo } from "@/components/tools/ToolRunner";

/*
 * Human Lantern Career Switch Finder: occupations whose O*NET skill, knowledge and work-activity
 * profile is close to the reader's (Human Lantern Skill Match), with their AI exposure (Human
 * Lantern AI Exposure Index 2026) and BLS 2025-35 outlook. The default view is server-rendered.
 */
export type SwitchMove = {
  soc: string;
  title: string;
  match: number;
  index: number;
  tier: string;
  change: number | null;
  wage: number | null;
  education: string;
  edu: number;
  href?: string;
};

const EDU = [
  { v: "9", label: "Any education" },
  { v: "3", label: "No degree needed" },
  { v: "4", label: "Up to an associate's" },
  { v: "5", label: "Up to a bachelor's" },
];
const SORT = [
  { v: "match", label: "Closest skill match" },
  { v: "index", label: "Least exposed to AI" },
  { v: "wage", label: "Highest median pay" },
  { v: "change", label: "Fastest BLS growth" },
];

const money = (n: number | null) => (n == null ? "—" : `$${n.toLocaleString("en-US")}`);
const pct = (n: number | null) => (n == null ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(1)}%`);

export function SwitchFinder({
  id,
  source,
  sourceIndex,
  moves,
  chapter,
  price,
  collapsed,
}: {
  id: string;
  source: string;
  sourceIndex: number;
  moves: SwitchMove[];
  chapter: ChapterInfo;
  price: string;
  collapsed?: boolean;
}) {
  const [edu, setEdu] = useState("9");
  const [lower, setLower] = useState(true);
  const [sort, setSort] = useState("match");
  const list = useMemo(() => {
    const max = Number(edu);
    const out = moves.filter((m) => m.edu <= max && (!lower || m.index <= sourceIndex - 10));
    const key = sort as "match" | "index" | "wage" | "change";
    return out.sort((a, b) => {
      if (key === "index") return a.index - b.index;
      const x = (a[key] ?? -Infinity) as number;
      const y = (b[key] ?? -Infinity) as number;
      return y - x;
    });
  }, [moves, edu, lower, sort, sourceIndex]);

  const select = "min-h-[44px] rounded-xl border border-[var(--line-2)] bg-slab-2 px-3 text-ink";
  return (
    <section aria-labelledby={`${id}-h`} className="slab p-5 sm:p-7">
      <p className="eyebrow eyebrow-accent">Free tool · Human Lantern Career Switch Finder</p>
      <h2 id={`${id}-h`} className="headline mt-2 text-[1.35rem] leading-snug text-ink sm:text-[1.55rem]">
        Jobs that use your {source.toLowerCase()} skills and are less exposed to AI
      </h2>
      <p className="mt-2 font-sans text-[0.95rem] leading-relaxed text-ink-3">
        Skill Match compares O*NET skill, knowledge and work-activity profiles (100 = identical). Your starting point: {source}, Human Lantern AI Exposure Index {sourceIndex}/100.
      </p>
      <ToolDisclosure collapsed={collapsed} label="Find jobs that fit">
      <div className="mt-4 flex flex-wrap items-end gap-3 font-sans text-[0.9rem]">
        <label className="flex flex-col gap-1">
          <span className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-4">Education</span>
          <select value={edu} onChange={(e) => setEdu(e.target.value)} className={select}>
            {EDU.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-4">Sort by</span>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              track("tool_result", { tool: "career-switch-finder", page: id, sort: e.target.value });
            }}
            className={select}
          >
            {SORT.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-[44px] items-center gap-2 pb-1">
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
          <span className="text-ink-2">Only jobs at least 10 points less exposed</span>
        </label>
      </div>
      <div className="hl-data mt-4 mb-0">
        <div className="table-wrap max-h-[70vh] overflow-y-auto">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th className="num">Skill Match</th>
                <th className="num">AI Exposure Index</th>
                <th className="num">BLS 2025–35</th>
                <th className="num">Median pay</th>
                <th>Entry education</th>
              </tr>
            </thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.soc}>
                  <td>{m.href ? <Link href={m.href}>{m.title}</Link> : m.title}</td>
                  <td className="num">{m.match}</td>
                  <td className="num">
                    {m.index} <span className="text-ink-4">({m.tier})</span>
                  </td>
                  <td className="num">{pct(m.change)}</td>
                  <td className="num">{money(m.wage)}</td>
                  <td>{m.education}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!list.length ? <p className="mt-3 text-ink-3">No match with these filters. Widen the education level or untick “less exposed”.</p> : null}
        <p className="method">
          {list.length} of {moves.length} close occupations shown. Data: O*NET 31.0, Human Lantern AI Exposure Index 2026, BLS Employment Projections 2025–35; built December 8, 2026.
        </p>
      </div>
      <ChapterCard toolId="career-switch-finder" chapter={chapter} price={price} />
      </ToolDisclosure>
    </section>
  );
}
