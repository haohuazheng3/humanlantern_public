"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Progressive enhancement for a server-rendered data table: search, filter and sort act on the
 * rows already in the HTML (each <tr> carries data-* values), so every row is readable without
 * JavaScript and nothing is shipped twice.
 */
export interface SortOption {
  key: string;
  label: string;
  dir: "asc" | "desc";
  numeric?: boolean;
}
export interface FilterOption {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

export function TableTools({
  tableId,
  search,
  sorts = [],
  filters = [],
}: {
  tableId: string;
  search?: string;
  sorts?: SortOption[];
  filters?: FilterOption[];
}) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState(sorts[0]?.key ? `${sorts[0].key}:${sorts[0].dir}` : "");
  const [sel, setSel] = useState<Record<string, string>>({});
  // the row count is written straight into the DOM, like the row visibility it reports
  const count = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const body = document.querySelector<HTMLTableSectionElement>(`#${tableId} tbody`);
    if (!body) return;
    const rows = Array.from(body.querySelectorAll<HTMLTableRowElement>("tr"));
    const needle = q.trim().toLowerCase();
    let n = 0;
    for (const r of rows) {
      const okQ = !needle || (r.dataset.name ?? r.textContent ?? "").toLowerCase().includes(needle);
      const okF = filters.every((f) => !sel[f.key] || (r.dataset[f.key] ?? "").split(" ").includes(sel[f.key]));
      r.hidden = !(okQ && okF);
      if (!r.hidden) n++;
    }
    if (sort) {
      const [key, dir] = sort.split(":");
      const opt = sorts.find((s) => s.key === key);
      const val = (r: HTMLTableRowElement) => r.dataset[key] ?? "";
      rows.sort((a, b) => {
        if (opt?.numeric !== false) {
          const x = Number(val(a));
          const y = Number(val(b));
          const xa = Number.isFinite(x) && val(a) !== "" ? x : dir === "asc" ? Infinity : -Infinity;
          const ya = Number.isFinite(y) && val(b) !== "" ? y : dir === "asc" ? Infinity : -Infinity;
          return dir === "asc" ? xa - ya : ya - xa;
        }
        return dir === "asc" ? val(a).localeCompare(val(b)) : val(b).localeCompare(val(a));
      });
      for (const r of rows) body.appendChild(r);
    }
    if (count.current) count.current.textContent = `${n} shown`;
  }, [q, sort, sel, tableId, sorts, filters]);

  return (
    <div className="flex flex-wrap items-end gap-3 font-sans text-[0.9rem]">
      {search ? (
        <label className="flex min-w-[220px] flex-1 flex-col gap-1">
          <span className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-4">Search</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={search}
            className="min-h-[44px] rounded-xl border border-[var(--line-2)] bg-slab-2 px-3 text-ink placeholder:text-ink-4"
          />
        </label>
      ) : null}
      {filters.map((f) => (
        <label key={f.key} className="flex flex-col gap-1">
          <span className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-4">{f.label}</span>
          <select
            value={sel[f.key] ?? ""}
            onChange={(e) => setSel((s) => ({ ...s, [f.key]: e.target.value }))}
            className="min-h-[44px] rounded-xl border border-[var(--line-2)] bg-slab-2 px-3 text-ink"
          >
            <option value="">All</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      {sorts.length > 1 ? (
        <label className="flex flex-col gap-1">
          <span className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-4">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--line-2)] bg-slab-2 px-3 text-ink">
            {sorts.map((s) => (
              <option key={`${s.key}:${s.dir}`} value={`${s.key}:${s.dir}`}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <p ref={count} className="pb-2 text-[0.82rem] text-ink-4" aria-live="polite" />
    </div>
  );
}
