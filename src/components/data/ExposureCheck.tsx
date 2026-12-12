"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { track } from "@/components/Consent";
import { ToolDisclosure } from "@/components/tools/ToolDisclosure";
import { ChapterCard, type ChapterInfo } from "@/components/tools/ToolRunner";

/*
 * Human Lantern Job Exposure Check: the reader ticks the tasks that are really part of their job,
 * and sees how many of them already show up in real AI use (Anthropic's task data on Claude work
 * conversations). The full task list is server-rendered, so it reads without JavaScript.
 */
export type CheckTask = { t: string; s: "auto" | "assist" | "none"; core: boolean };

const CHIP = {
  auto: { text: "Seen in AI use · mostly AI doing it", cls: "bg-[color-mix(in_srgb,var(--accent)_22%,transparent)] text-accent-text" },
  assist: { text: "Seen in AI use · mostly AI helping", cls: "bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-ink-2" },
  none: { text: "Not seen in AI use", cls: "bg-slab-2 text-ink-3" },
} as const;

export function ExposureCheck({
  id,
  occupation,
  index,
  rank,
  tier,
  tasks,
  chapters,
  price,
  nextHref,
  nextLabel,
  collapsed,
}: {
  id: string;
  occupation: string;
  index: number;
  rank: number;
  tier: string;
  tasks: CheckTask[];
  chapters: { high: ChapterInfo; mid: ChapterInfo; low: ChapterInfo };
  price: string;
  nextHref?: string;
  nextLabel?: string;
  collapsed?: boolean;
}) {
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [done, setDone] = useState(false);
  const toggle = (i: number) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  const result = useMemo(() => {
    const list = [...picked].map((i) => tasks[i]);
    const seen = list.filter((x) => x.s !== "none").length;
    const auto = list.filter((x) => x.s === "auto").length;
    const share = list.length ? seen / list.length : 0;
    const band = share >= 0.6 ? "high" : share >= 0.3 ? "mid" : "low";
    return { n: list.length, seen, auto, share, band } as const;
  }, [picked, tasks]);

  const copy = {
    high: {
      head: "Most of the work you picked is already in real AI use.",
      body: "That does not mean the job disappears this year. It means the part of your week that is safe is small, so your next move should grow the tasks AI is not doing, or take you toward a role built on them.",
    },
    mid: {
      head: "AI already reaches part of your job, not most of it.",
      body: "Hand the reachable tasks to AI on purpose and get faster at them, then spend the time you win on the tasks that are not in AI use: that is the part of the job employers keep paying for.",
    },
    low: {
      head: "Most of the work you picked is not in real AI use yet.",
      body: "Your exposure today is low. Use AI for the few tasks it already covers, and keep building the judgment, trust and hands-on skills the rest of your list depends on.",
    },
  }[result.band];

  return (
    <section aria-labelledby={`${id}-h`} className="slab p-5 sm:p-7">
      <p className="eyebrow eyebrow-accent">Free tool · Human Lantern Job Exposure Check</p>
      <h2 id={`${id}-h`} className="headline mt-2 text-[1.35rem] leading-snug text-ink sm:text-[1.55rem]">
        Which of your {occupation.toLowerCase()} tasks is AI already doing?
      </h2>
      <p className="mt-2 font-sans text-[0.95rem] leading-relaxed text-ink-3">
        Tick the tasks that are a real part of your job. Each task is from the U.S. O*NET task list for {occupation.toLowerCase()}; the label shows whether Anthropic’s data found it in real Claude work conversations (2026).
      </p>
      <ToolDisclosure collapsed={collapsed} label="Check your own tasks">
      <ul className="mt-4 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] font-sans">
        {tasks.map((x, i) => {
          const on = picked.has(i);
          return (
            <li key={x.t}>
              <label className={`flex cursor-pointer items-start gap-3 px-3 py-3 sm:px-4 ${on ? "bg-slab-2" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => toggle(i)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.95rem] leading-snug text-ink">{x.t}</span>
                  <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[0.72rem] font-semibold ${CHIP[x.s].cls}`}>{CHIP[x.s].text}</span>
                  {x.core ? <span className="ml-2 text-[0.72rem] text-ink-4">core task</span> : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3 font-sans">
        <button
          type="button"
          className="btn btn-primary"
          disabled={picked.size < 2}
          onClick={() => {
            setDone(true);
            track("tool_result", { tool: "job-exposure-check", page: id, share: Math.round(result.share * 100) });
          }}
        >
          Show my result
        </button>
        <span className="text-[0.85rem] text-ink-4">{picked.size < 2 ? "Pick at least 2 tasks." : `${picked.size} tasks picked`}</span>
      </div>
      {done && result.n ? (
        <div className="mt-5 rounded-2xl border border-[var(--line-2)] p-4 sm:p-5" aria-live="polite">
          <p className="font-sans text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-ink-4">Your result</p>
          <p className="numeral mt-1 text-[2.2rem] leading-none text-ink">{Math.round(result.share * 100)}%</p>
          <p className="mt-2 font-sans text-[0.98rem] text-ink-2">
            {result.seen} of the {result.n} tasks you picked show up in real AI use{result.auto ? `; in ${result.auto} of them AI mostly does the task itself` : ""}. For the occupation as a whole, the Human Lantern AI Exposure Index 2026 is {index}/100 ({tier}, rank {rank} of 756).
          </p>
          <p className="mt-3 font-semibold text-ink">{copy.head}</p>
          <p className="mt-1 text-[0.98rem] leading-relaxed text-ink-2">{copy.body}</p>
          {nextHref && nextLabel ? (
            <p className="mt-3 font-sans text-[0.95rem]">
              <Link href={nextHref} className="font-semibold text-accent-text underline underline-offset-2">
                {nextLabel} →
              </Link>
            </p>
          ) : null}
          <ChapterCard toolId="job-exposure-check" chapter={chapters[result.band]} price={price} result={result.band} />
        </div>
      ) : null}
      </ToolDisclosure>
    </section>
  );
}
