import "server-only";
import fs from "node:fs";
import path from "node:path";

/*
 * Human Lantern's own datasets (built by scripts/data/build-datasets.mjs from public sources).
 * Read at build time only: every page that uses them is statically generated.
 *
 *  - Human Lantern AI Exposure Index 2026: 756 U.S. occupations, mean percentile of three independent
 *    AI-exposure measures (Eloundou et al. 2023 theory, Microsoft Copilot applicability 2025, Anthropic
 *    observed Claude usage 2026), 0-100, rank 1 = most exposed.
 *  - Human Lantern AI Task Map: each occupation's O*NET tasks joined to Anthropic's task penetration.
 *  - Human Lantern Skill Match: cosine similarity of O*NET 31.0 skill, knowledge and work-activity profiles.
 *  - BLS Employment Projections 2025-35 and BLS SI exposure categories, per occupation.
 *  - Human Lantern Major Outlook 2026: NY Fed outcomes by major + the Index of each major's typical jobs.
 */

export interface Bls {
  code: string;
  emp: number;
  change: number;
  openings: number;
  wage: number | null;
  education: string;
  si: string | null;
}

export interface Occupation {
  soc: string;
  title: string;
  raw: { theory: number; copilot: number; claude: number };
  theory: number;
  copilot: number;
  claude: number;
  index: number;
  tier: "Very high" | "High" | "Moderate" | "Low";
  gap: number;
  gapLabel: string;
  rank: number;
  tasks?: { total: number; covered: number; coreTotal: number; coreCovered: number; top: { task: string; p: number }[]; notCovered: string[] };
  zone?: number;
  neighbours?: { soc: string; match: number }[];
  /** Closest occupations that are at least 20 Index points less exposed. */
  lower?: { soc: string; match: number }[];
  related?: { soc: string; tier: string; match: number | null }[];
  bls?: Bls;
}

export interface Major {
  major: string;
  unemployment: number;
  underemployment: number;
  wageEarly: number;
  wageMid: number;
  gradDegree: number;
  occupations: string[];
  exposure: number | null;
  unemploymentRank: number;
  underemploymentRank: number;
  wageEarlyRank: number;
  wageMidRank: number;
  exposureRank?: number;
}

/** One O*NET task: statement, Anthropic penetration (0 = not seen; 0.5 assistive … 1 automated), core task flag. */
export type TaskRow = [string, number, 0 | 1];

const DIR = path.join(process.cwd(), "content", "data");
let idx: { rows: Occupation[]; built: string; version: string } | null = null;
let maj: { majors: Major[]; release: string; built: string } | null = null;
let tmap: Record<string, TaskRow[]> | null = null;

function index() {
  if (!idx) idx = JSON.parse(fs.readFileSync(path.join(DIR, "exposure-index.json"), "utf8"));
  return idx!;
}
function majorsData() {
  if (!maj) maj = JSON.parse(fs.readFileSync(path.join(DIR, "majors.json"), "utf8"));
  return maj!;
}

export const INDEX_NAME = "Human Lantern AI Exposure Index 2026";
export const TASK_MAP_NAME = "Human Lantern AI Task Map";
export const SKILL_MATCH_NAME = "Human Lantern Skill Match";
export const MAJOR_OUTLOOK_NAME = "Human Lantern Major Outlook 2026";
/** The day the datasets were built from their public sources. */
export const DATA_DATE = "2026-12-08";
export const DATA_DATE_LABEL = "December 8, 2026";
export const OCCUPATION_COUNT = 756;
export const INDEX_CSV = "/data/human-lantern-ai-exposure-index-2026.csv";
export const MAJORS_CSV = "/data/human-lantern-major-outlook-2026.csv";

export const SOURCES = {
  eloundou: { name: "Eloundou, Manning, Mishkin & Rock (2023), “GPTs are GPTs”", url: "https://arxiv.org/abs/2303.10130" },
  microsoft: { name: "Tomlinson et al. (2025), “Working with AI: Measuring the Applicability of Generative AI to Occupations” (Microsoft Research)", url: "https://arxiv.org/abs/2507.07935" },
  anthropic: { name: "Anthropic (2026), “Labor market impacts of AI: A new measure and early evidence”", url: "https://www.anthropic.com/research/labor-market-impacts" },
  onet: { name: "O*NET 31.0 Database (U.S. Department of Labor, CC BY 4.0)", url: "https://www.onetcenter.org/database.html" },
  blsEp: { name: "U.S. Bureau of Labor Statistics, Employment Projections 2025–35 (Table 1.2)", url: "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm" },
  blsSi: { name: "BLS Career Outlook, “Education level, 2025–35 projected openings, and super intelligence exposure”", url: "https://www.bls.gov/careeroutlook/2026/article/education-level-and-openings-2025-35.htm" },
  nyfed: { name: "Federal Reserve Bank of New York, “The Labor Market for Recent College Graduates”", url: "https://www.newyorkfed.org/research/college-labor-market" },
} as const;

export function occupations(): Occupation[] {
  return index().rows;
}

const bySoc = () => {
  const m = new Map<string, Occupation>();
  for (const r of index().rows) m.set(r.soc, r);
  return m;
};
let socMap: Map<string, Occupation> | null = null;
export function occ(soc: string): Occupation | undefined {
  socMap ??= bySoc();
  return socMap.get(soc);
}

export function tasksOf(soc: string): TaskRow[] {
  if (!tmap) tmap = (JSON.parse(fs.readFileSync(path.join(DIR, "task-map.json"), "utf8")) as { tasks: Record<string, TaskRow[]> }).tasks;
  return tmap[soc] ?? [];
}

export function majors(): Major[] {
  return majorsData().majors.filter((m) => m.major !== "Overall");
}
export function majorsOverall(): Major | undefined {
  return majorsData().majors.find((m) => m.major === "Overall");
}
export function major(name: string): Major | undefined {
  return majorsData().majors.find((m) => m.major === name);
}
export function majorsRelease(): string {
  return majorsData().release;
}

/** Plain-language task status from Anthropic's penetration score. */
export function taskStatus(p: number): "auto" | "assist" | "none" {
  if (!(p > 0)) return "none";
  return p >= 0.75 ? "auto" : "assist";
}
export const TASK_STATUS_LABEL = {
  auto: "Seen in real AI use, mostly AI doing it",
  assist: "Seen in real AI use, mostly AI helping a person",
  none: "Not seen in real AI use",
} as const;

export function shortTitle(o: Occupation): string {
  return o.title.replace(/, All Other$/, " (other)");
}

export const money = (n: number | null | undefined) => (n == null ? "—" : `$${n.toLocaleString("en-US")}`);
export const pct = (n: number | null | undefined, signed = true) => (n == null ? "—" : `${signed && n > 0 ? "+" : ""}${n.toFixed(1)}%`);
export const int = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("en-US"));

/** BLS entry-education ladder, used to filter "no degree" and "up to a bachelor's" views. */
export const EDUCATION_ORDER = [
  "No formal educational credential",
  "High school diploma or equivalent",
  "Postsecondary nondegree award",
  "Some college, no degree",
  "Associate's degree",
  "Bachelor's degree",
  "Master's degree",
  "Doctoral or professional degree",
] as const;
export function eduLevel(e?: string | null): number {
  const i = EDUCATION_ORDER.indexOf((e ?? "") as (typeof EDUCATION_ORDER)[number]);
  return i < 0 ? 9 : i;
}
export const NO_DEGREE_MAX = 3;

/** Presets of the Human Lantern AI Exposure Explorer: each is a fixed, documented filter of the Index. */
export interface Preset {
  id: string;
  /** Sentence under the table: exactly what the filter is. */
  rule: string;
  filter: (o: Occupation) => boolean;
  sort: (a: Occupation, b: Occupation) => number;
  limit?: number;
}

const has = (o: Occupation) => Boolean(o.bls);
const group = (o: Occupation, ...g: string[]) => g.some((x) => o.soc.startsWith(x));
const byIndex = (a: Occupation, b: Occupation) => a.index - b.index || (b.bls?.openings ?? 0) - (a.bls?.openings ?? 0);

export const PRESETS: Record<string, Preset> = {
  all: { id: "all", rule: "All 756 occupations, most exposed first.", filter: () => true, sort: (a, b) => a.rank - b.rank },
  "no-degree": {
    id: "no-degree",
    rule: "Occupations whose usual BLS entry education is below an associate's degree, Index under 35, at least 3,000 projected openings a year; sorted by median pay.",
    filter: (o) => has(o) && eduLevel(o.bls!.education) <= NO_DEGREE_MAX && o.index < 35 && o.bls!.openings >= 3000,
    sort: (a, b) => (b.bls!.wage ?? 0) - (a.bls!.wage ?? 0),
    limit: 40,
  },
  "high-pay": {
    id: "high-pay",
    rule: "Occupations with a 2025 BLS median wage of $100,000 or more and an Index under 50; sorted by median pay.",
    filter: (o) => has(o) && (o.bls!.wage ?? 0) >= 100000 && o.index < 50,
    sort: (a, b) => (b.bls!.wage ?? 0) - (a.bls!.wage ?? 0),
    limit: 40,
  },
  healthcare: {
    id: "healthcare",
    rule: "Healthcare practitioner, technician and support occupations (SOC 29 and 31) with an Index under 50; least exposed first.",
    filter: (o) => has(o) && group(o, "29-", "31-") && o.index < 50,
    sort: byIndex,
    limit: 40,
  },
  office: {
    id: "office",
    rule: "Desk-based occupation groups (SOC 11 management, 13 business and finance, 15 computer and math, 19 science, 21 community and social service, 23 legal, 43 office support) with an Index under 50; least exposed first.",
    filter: (o) => has(o) && group(o, "11-", "13-", "15-", "19-", "21-", "23-", "43-") && o.index < 50,
    sort: byIndex,
    limit: 40,
  },
  creative: {
    id: "creative",
    rule: "Every arts, design, entertainment, media and communication occupation (SOC 27) in the Index; least exposed first.",
    filter: (o) => group(o, "27-"),
    sort: byIndex,
  },
  trades: {
    id: "trades",
    rule: "Construction, extraction, installation, maintenance and repair occupations (SOC 47 and 49) with at least 2,000 projected openings a year; least exposed first.",
    filter: (o) => has(o) && group(o, "47-", "49-") && o.bls!.openings >= 2000,
    sort: byIndex,
    limit: 40,
  },
  "new-grads": {
    id: "new-grads",
    rule: "Occupations whose usual BLS entry education is a bachelor's degree, Index under 50, at least 3,000 projected openings a year; sorted by openings.",
    filter: (o) => has(o) && o.bls!.education === "Bachelor's degree" && o.index < 50 && o.bls!.openings >= 3000,
    sort: (a, b) => b.bls!.openings - a.bls!.openings,
    limit: 40,
  },
  "exposed-growing": {
    id: "exposed-growing",
    rule: "Occupations with an Index of 75 or more (the Very high tier) that BLS still projects to grow at least 3% from 2025 to 2035; fastest growth first.",
    filter: (o) => has(o) && o.index >= 75 && o.bls!.change >= 3,
    sort: (a, b) => b.bls!.change - a.bls!.change,
  },
};

export function presetRows(id: string): Occupation[] {
  const p = PRESETS[id];
  if (!p) return [];
  const list = occupations().filter(p.filter).sort(p.sort);
  return p.limit ? list.slice(0, p.limit) : list;
}

/** Candidate moves for the Career Switch Finder: skill neighbours plus O*NET related occupations. */
export interface Move {
  soc: string;
  title: string;
  match: number;
  index: number;
  tier: string;
  change: number | null;
  wage: number | null;
  openings: number | null;
  education: string;
  edu: number;
  related: boolean;
}

export function movesFrom(soc: string, minMatch = 40): Move[] {
  const src = occ(soc);
  if (!src) return [];
  const out = new Map<string, Move>();
  const add = (t: string, match: number, related: boolean) => {
    const o = occ(t);
    if (!o || t === soc || match < Math.min(minMatch, 35)) return;
    const prev = out.get(t);
    if (prev) {
      prev.related ||= related;
      prev.match = Math.max(prev.match, match);
      return;
    }
    out.set(t, {
      soc: t,
      title: shortTitle(o),
      match,
      index: o.index,
      tier: o.tier,
      change: o.bls?.change ?? null,
      wage: o.bls?.wage ?? null,
      openings: o.bls?.openings ?? null,
      education: o.bls?.education ?? "—",
      edu: eduLevel(o.bls?.education),
      related,
    });
  };
  for (const n of src.neighbours ?? []) add(n.soc, n.match, false);
  for (const n of src.lower ?? []) if (n.match >= Math.min(minMatch, 35)) add(n.soc, n.match, false);
  for (const r of src.related ?? []) add(r.soc, r.match ?? 0, true);
  return [...out.values()].sort((a, b) => b.match - a.match);
}

/** Mean Index of a set of occupations (used for majors and groups). */
export function meanIndex(socs: string[]): number | null {
  const v = socs.map((s) => occ(s)?.index).filter((x): x is number => typeof x === "number");
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
}
