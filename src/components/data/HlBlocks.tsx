import Link from "next/link";
import type { ReactNode } from "react";
import {
  DATA_DATE_LABEL,
  INDEX_CSV,
  INDEX_NAME,
  MAJORS_CSV,
  MAJOR_OUTLOOK_NAME,
  OCCUPATION_COUNT,
  SKILL_MATCH_NAME,
  SOURCES,
  TASK_MAP_NAME,
  TASK_STATUS_LABEL,
  eduLevel,
  int,
  major as majorByName,
  majors as allMajors,
  majorsOverall,
  majorsRelease,
  money,
  movesFrom,
  occ,
  occupations,
  pct,
  presetRows,
  PRESETS,
  shortTitle,
  taskStatus,
  tasksOf,
  type Occupation,
} from "@/lib/hl-data";
import { TableTools } from "./TableTools";

/*
 * Server-rendered data blocks for the Human Lantern datasets. Every block is a plain HTML table
 * with its method and data date underneath, so readers and AI crawlers see the same numbers.
 */

const Src = ({ s }: { s: { name: string; url: string } }) => (
  <a href={s.url} target="_blank" rel="noopener">
    {s.name}
  </a>
);

function Block({ id, title, children, method }: { id?: string; title: string; children: ReactNode; method: ReactNode }) {
  return (
    <figure className="hl-data not-prose" id={id}>
      <figcaption className="hl-cap">{title}</figcaption>
      <div className="table-wrap">{children}</div>
      <p className="method">{method}</p>
    </figure>
  );
}

const tierCls: Record<string, string> = { "Very high": "tier tier-vh", High: "tier tier-h", Moderate: "tier tier-m", Low: "tier tier-l" };
export const Tier = ({ t }: { t: string }) => <span className={tierCls[t] ?? "tier"}>{t}</span>;

const INDEX_METHOD = (
  <>
    Method: the {INDEX_NAME} averages each occupation’s percentile on three separate measures across {OCCUPATION_COUNT} U.S. occupations: theoretical exposure (<Src s={SOURCES.eloundou} />), Microsoft Copilot applicability (<Src s={SOURCES.microsoft} />) and observed Claude usage (<Src s={SOURCES.anthropic} />). 0 = least exposed, 100 = most; rank 1 = most exposed. Tiers: Very high 75+, High 50–74, Moderate 25–49, Low under 25. Built {DATA_DATE_LABEL}.
  </>
);
const BLS_METHOD = (
  <>
    BLS columns: <Src s={SOURCES.blsEp} />, employment 2025, projected change 2025–35, average annual openings, 2025 median wage, typical entry education; BLS AI exposure category from <Src s={SOURCES.blsSi} />.
  </>
);

function OccName({ o, links }: { o: Occupation; links?: Map<string, string> }) {
  const href = links?.get(o.soc);
  return href ? <Link href={href}>{shortTitle(o)}</Link> : <>{shortTitle(o)}</>;
}

/** The Index score of one occupation, broken down by its three sources. */
/** `plain` (natural-layout pages): the same numbers in reader words, without percentile and gap jargon. */
export function HlScore({ soc, plain }: { soc: string; plain?: boolean }) {
  const o = occ(soc);
  if (!o) return null;
  // Share of the 756 occupations with a strictly lower Index score, rounded down (same rule as the page prose).
  const above = Math.floor((occupations().filter((x) => x.index < o.index).length / OCCUPATION_COUNT) * 100);
  return (
    <Block
      title={`${INDEX_NAME}: ${shortTitle(o)}`}
      method={
        <>
          {INDEX_METHOD}{plain ? null : " Human Lantern Theory–Usage Gap = theory percentile minus the mean of the two usage percentiles."}
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Measure</th>
            <th className="num">{plain ? "Score (0–100)" : "Percentile of 756"}</th>
            <th>What it measures</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Theoretical exposure (Eloundou et al., 2023)</td>
            <td className="num">{o.theory}</td>
            <td>Share of the job’s tasks a GPT-4-class model could speed up by half or more</td>
          </tr>
          <tr>
            <td>Copilot applicability (Microsoft, 2025)</td>
            <td className="num">{o.copilot}</td>
            <td>How often and how successfully people used Bing Copilot for the job’s work activities</td>
          </tr>
          <tr>
            <td>Observed Claude usage (Anthropic, 2026)</td>
            <td className="num">{o.claude}</td>
            <td>Share of the job’s tasks seen in real Claude work conversations (automated use weighted fully)</td>
          </tr>
          <tr>
            <td>
              <strong>Human Lantern AI Exposure Index 2026</strong>
            </td>
            <td className="num">
              <strong>{o.index}</strong>
            </td>
            <td>
              {plain ? (
                <>
                  <Tier t={o.tier} /> · more exposed than {above}% of the {OCCUPATION_COUNT} occupations · {o.gapLabel}
                </>
              ) : (
                <>
                  <Tier t={o.tier} /> · rank {o.rank} of {OCCUPATION_COUNT} · Theory–Usage Gap {o.gap > 0 ? `+${o.gap}` : o.gap} ({o.gapLabel})
                </>
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </Block>
  );
}

/** Every O*NET task of an occupation with its status in Anthropic's usage data. */
export function HlTasks({ soc, title }: { soc: string; title?: string }) {
  const o = occ(soc);
  const list = tasksOf(soc);
  if (!o || !list.length) return null;
  const seen = list.filter((t) => t[1] > 0).length;
  return (
    <Block
      title={title ?? `${TASK_MAP_NAME}: ${shortTitle(o)} (${seen} of ${list.length} tasks seen in real AI use)`}
      method={
        <>
          Method: the {TASK_MAP_NAME} joins each O*NET task statement for this occupation (<Src s={SOURCES.onet} />) to Anthropic’s task penetration data (<Src s={SOURCES.anthropic} />). “Seen in real AI use” means the task appeared in enough Claude work conversations to count; the score weights tasks Claude did itself 1 and tasks where it helped a person 0.5, and we label 0.75+ as “mostly AI doing it”. Not seen does not mean impossible. Built {DATA_DATE_LABEL}.
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Task</th>
            <th>Type</th>
            <th>In real AI use (Anthropic, 2026)</th>
          </tr>
        </thead>
        <tbody>
          {list.map(([t, p, core]) => (
            <tr key={t}>
              <td>{t}</td>
              <td>{core ? "Core" : "Supplemental"}</td>
              <td>{TASK_STATUS_LABEL[taskStatus(p)]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Block>
  );
}

/** Index + BLS outlook for a list of occupations, side by side. */
export function HlRows({ socs, title, links }: { socs: string; title?: string; links?: Map<string, string> }) {
  const list = socs
    .split(/[,\s]+/)
    .map((s) => occ(s))
    .filter((x): x is Occupation => Boolean(x));
  if (!list.length) return null;
  return (
    <Block
      title={title ?? `${INDEX_NAME} and BLS outlook`}
      method={
        <>
          {INDEX_METHOD} {BLS_METHOD}
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Occupation</th>
            <th className="num">AI Exposure Index</th>
            <th className="num">Rank</th>
            <th className="num">Tasks in AI use</th>
            <th className="num">BLS 2025–35</th>
            <th className="num">Median pay</th>
            <th>Entry education</th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.soc}>
              <td>
                <OccName o={o} links={links} />
              </td>
              <td className="num">
                {o.index} <Tier t={o.tier} />
              </td>
              <td className="num">{o.rank}</td>
              <td className="num">{o.tasks ? `${o.tasks.covered}/${o.tasks.total}` : "—"}</td>
              <td className="num">{pct(o.bls?.change)}</td>
              <td className="num">{money(o.bls?.wage)}</td>
              <td>{o.bls?.education ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Block>
  );
}

/** BLS 2025-35 outlook block for one or more occupations. */
export function HlOutlook({ socs, title }: { socs: string; title?: string }) {
  const list = socs
    .split(/[,\s]+/)
    .map((s) => occ(s))
    .filter((x): x is Occupation => Boolean(x && x.bls));
  if (!list.length) return null;
  return (
    <Block title={title ?? `BLS job outlook 2025–2035: ${list.map(shortTitle).join(", ")}`} method={BLS_METHOD}>
      <table>
        <thead>
          <tr>
            <th>Occupation</th>
            <th className="num">Jobs 2025</th>
            <th className="num">Change 2025–35</th>
            <th className="num">Openings a year</th>
            <th className="num">Median pay 2025</th>
            <th>BLS AI exposure</th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.soc}>
              <td>{shortTitle(o)}</td>
              <td className="num">{int(o.bls!.emp)}</td>
              <td className="num">{pct(o.bls!.change)}</td>
              <td className="num">{int(o.bls!.openings)}</td>
              <td className="num">{money(o.bls!.wage)}</td>
              <td>{o.bls!.si ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Block>
  );
}

/** Static list of switch targets (the Career Switch Finder's data, readable without JavaScript). */
export function HlMoves({ soc, limit = "12", lower = "10", title, links }: { soc: string; limit?: string; lower?: string; title?: string; links?: Map<string, string> }) {
  const src = occ(soc);
  if (!src) return null;
  const gap = Number(lower);
  const list = movesFrom(soc)
    .filter((m) => m.index <= src.index - gap)
    .slice(0, Number(limit));
  return (
    <Block
      title={title ?? `${SKILL_MATCH_NAME}: closest jobs to ${shortTitle(src)} that are at least ${gap} points less exposed`}
      method={
        <>
          Method: {SKILL_MATCH_NAME} is the cosine similarity (×100) of standardized O*NET 31.0 importance profiles: transferable skills, knowledge areas and work activities (<Src s={SOURCES.onet} />), plus O*NET’s own related-occupations list. Exposure from the {INDEX_NAME}; outlook from <Src s={SOURCES.blsEp} />. Built {DATA_DATE_LABEL}.
        </>
      }
    >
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
          {list.map((m) => {
            const o = occ(m.soc)!;
            return (
              <tr key={m.soc}>
                <td>
                  <OccName o={o} links={links} />
                </td>
                <td className="num">{m.match}</td>
                <td className="num">
                  {m.index} <Tier t={m.tier} />
                </td>
                <td className="num">{pct(m.change)}</td>
                <td className="num">{money(m.wage)}</td>
                <td>{m.education}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Block>
  );
}

const EDU_GROUP = (e?: string) => {
  const l = eduLevel(e);
  return l <= 3 ? "none" : l === 4 ? "assoc" : l === 5 ? "bach" : l <= 7 ? "grad" : "";
};
const tierKey = (t: string) => t.toLowerCase().replace(/\s+/g, "-");

/** The Exposure Explorer table (flagship or a preset), with search, filters and sorting. */
export function ExplorerTable({ preset, links, tools = true }: { preset: string; links?: Map<string, string>; tools?: boolean }) {
  const p = PRESETS[preset];
  const rows = presetRows(preset);
  if (!p || !rows.length) return null;
  const id = `hl-explorer-${preset}`;
  const full = preset === "all";
  return (
    <section aria-label="Human Lantern AI Exposure Explorer" className="slab p-5 sm:p-7">
      <p className="eyebrow eyebrow-accent">Free tool · Human Lantern AI Exposure Explorer</p>
      {tools ? (
        <div className="mt-3">
          <TableTools
            tableId={id}
            search={full ? "Type a job title, e.g. paralegal" : "Filter these jobs"}
            filters={[
              {
                key: "tier",
                label: "Exposure tier",
                options: [
                  { value: "very-high", label: "Very high (75+)" },
                  { value: "high", label: "High (50–74)" },
                  { value: "moderate", label: "Moderate (25–49)" },
                  { value: "low", label: "Low (under 25)" },
                ],
              },
              {
                key: "edu",
                label: "Entry education",
                options: [
                  { value: "none", label: "No degree" },
                  { value: "assoc", label: "Associate's" },
                  { value: "bach", label: "Bachelor's" },
                  { value: "grad", label: "Graduate" },
                ],
              },
            ]}
            sorts={
              full
                ? [
                    { key: "rank", label: "Most exposed first", dir: "asc" },
                    { key: "index", label: "Least exposed first", dir: "asc" },
                    { key: "wage", label: "Highest median pay", dir: "desc" },
                    { key: "change", label: "Fastest BLS growth", dir: "desc" },
                    { key: "emp", label: "Most jobs", dir: "desc" },
                  ]
                : [
                    { key: "order", label: "Default order", dir: "asc" },
                    { key: "index", label: "Least exposed first", dir: "asc" },
                    { key: "wage", label: "Highest median pay", dir: "desc" },
                    { key: "change", label: "Fastest BLS growth", dir: "desc" },
                    { key: "openings", label: "Most openings", dir: "desc" },
                  ]
            }
          />
        </div>
      ) : null}
      <div className="hl-data mb-0 mt-4">
        <div className={`table-wrap ${rows.length > 25 ? "max-h-[75vh] overflow-y-auto" : ""}`}>
          <table id={id}>
            <thead>
              <tr>
                <th className="num">Rank</th>
                <th>Occupation</th>
                <th className="num">AI Exposure Index</th>
                <th className="num">Tasks in AI use</th>
                <th className="num">BLS 2025–35</th>
                <th className="num">Median pay</th>
                <th>Entry education</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o, i) => (
                <tr
                  key={o.soc}
                  data-name={`${o.title} ${o.soc}`.toLowerCase()}
                  data-order={i}
                  data-rank={o.rank}
                  data-index={o.index}
                  data-wage={o.bls?.wage ?? ""}
                  data-change={o.bls?.change ?? ""}
                  data-emp={o.bls?.emp ?? ""}
                  data-openings={o.bls?.openings ?? ""}
                  data-tier={tierKey(o.tier)}
                  data-edu={EDU_GROUP(o.bls?.education)}
                >
                  <td className="num">{o.rank}</td>
                  <td>
                    <OccName o={o} links={links} />
                  </td>
                  <td className="num">
                    {o.index} <Tier t={o.tier} />
                  </td>
                  <td className="num">{o.tasks ? `${o.tasks.covered}/${o.tasks.total}` : "—"}</td>
                  <td className="num">{pct(o.bls?.change)}</td>
                  <td className="num">{money(o.bls?.wage)}</td>
                  <td>{o.bls?.education ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="method">
          {full ? `All ${rows.length} occupations. ` : `${rows.length} occupations. Filter: ${p.rule} `}
          {INDEX_METHOD} {BLS_METHOD}{" "}
          <a href={INDEX_CSV} download>
            Download the full Index (CSV)
          </a>
          .
        </p>
      </div>
    </section>
  );
}

/** Employment and outlook by exposure tier (whole Index). */
export function HlTiers() {
  const tiers = ["Very high", "High", "Moderate", "Low"] as const;
  const rows = occupations().filter((o) => o.bls);
  const total = rows.reduce((a, o) => a + o.bls!.emp, 0);
  return (
    <Block
      title={`U.S. jobs by tier of the ${INDEX_NAME}`}
      method={
        <>
          Method: occupations of the {INDEX_NAME} with a BLS match ({rows.length} of {OCCUPATION_COUNT}); employment and projected change from <Src s={SOURCES.blsEp} />, change weighted by 2025 employment. Built {DATA_DATE_LABEL}.
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Tier</th>
            <th className="num">Occupations</th>
            <th className="num">Jobs 2025</th>
            <th className="num">Share of jobs</th>
            <th className="num">BLS change 2025–35</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((t) => {
            const g = rows.filter((o) => o.tier === t);
            const emp = g.reduce((a, o) => a + o.bls!.emp, 0);
            const ch = g.reduce((a, o) => a + o.bls!.emp * o.bls!.change, 0) / emp;
            return (
              <tr key={t}>
                <td>
                  <Tier t={t} />
                </td>
                <td className="num">{g.length}</td>
                <td className="num">{int(Math.round(emp / 1000) * 1000)}</td>
                <td className="num">{((emp / total) * 100).toFixed(1)}%</td>
                <td className="num">{pct(ch)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Block>
  );
}

/** Mean exposure by the usual entry education of the job. */
export function HlEducation() {
  const groups: { label: string; test: (l: number) => boolean }[] = [
    { label: "No formal credential or high school", test: (l) => l <= 1 },
    { label: "Postsecondary certificate or some college", test: (l) => l === 2 || l === 3 },
    { label: "Associate's degree", test: (l) => l === 4 },
    { label: "Bachelor's degree", test: (l) => l === 5 },
    { label: "Master's, doctoral or professional degree", test: (l) => l === 6 || l === 7 },
  ];
  const rows = occupations().filter((o) => o.bls);
  return (
    <Block
      title={`${INDEX_NAME} by the education a job usually requires`}
      method={
        <>
          Method: typical entry education from <Src s={SOURCES.blsEp} />; Index averages weighted by 2025 employment. Built {DATA_DATE_LABEL}.
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Entry education</th>
            <th className="num">Occupations</th>
            <th className="num">Jobs 2025</th>
            <th className="num">Avg. AI Exposure Index</th>
            <th className="num">Share of jobs in Very high tier</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const list = rows.filter((o) => g.test(eduLevel(o.bls!.education)));
            const emp = list.reduce((a, o) => a + o.bls!.emp, 0);
            const avg = list.reduce((a, o) => a + o.bls!.emp * o.index, 0) / emp;
            const vh = list.filter((o) => o.tier === "Very high").reduce((a, o) => a + o.bls!.emp, 0);
            return (
              <tr key={g.label}>
                <td>{g.label}</td>
                <td className="num">{list.length}</td>
                <td className="num">{int(Math.round(emp / 1000) * 1000)}</td>
                <td className="num">{Math.round(avg)}</td>
                <td className="num">{((vh / emp) * 100).toFixed(0)}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Block>
  );
}

const SOC_GROUPS: Record<string, string> = {
  "11": "Management",
  "13": "Business and financial operations",
  "15": "Computer and mathematical",
  "17": "Architecture and engineering",
  "19": "Life, physical and social science",
  "21": "Community and social service",
  "23": "Legal",
  "25": "Educational instruction and library",
  "27": "Arts, design, entertainment, sports and media",
  "29": "Healthcare practitioners and technical",
  "31": "Healthcare support",
  "33": "Protective service",
  "35": "Food preparation and serving",
  "37": "Building and grounds cleaning and maintenance",
  "39": "Personal care and service",
  "41": "Sales and related",
  "43": "Office and administrative support",
  "45": "Farming, fishing and forestry",
  "47": "Construction and extraction",
  "49": "Installation, maintenance and repair",
  "51": "Production",
  "53": "Transportation and material moving",
};

/** Exposure by SOC major occupation group, most exposed first. */
export function HlGroups() {
  const rows = occupations().filter((o) => o.bls);
  const out = Object.entries(SOC_GROUPS)
    .map(([code, name]) => {
      const list = rows.filter((o) => o.soc.startsWith(`${code}-`));
      const emp = list.reduce((a, o) => a + o.bls!.emp, 0);
      return {
        code,
        name,
        n: list.length,
        emp,
        avg: emp ? list.reduce((a, o) => a + o.bls!.emp * o.index, 0) / emp : 0,
        ch: emp ? list.reduce((a, o) => a + o.bls!.emp * o.bls!.change, 0) / emp : 0,
      };
    })
    .filter((g) => g.n)
    .sort((a, b) => b.avg - a.avg);
  return (
    <Block
      title={`${INDEX_NAME} by occupation group`}
      method={
        <>
          Method: SOC major groups; Index and BLS 2025–35 change weighted by 2025 employment (<Src s={SOURCES.blsEp} />). Built {DATA_DATE_LABEL}.
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th>Occupation group</th>
            <th className="num">Occupations</th>
            <th className="num">Jobs 2025</th>
            <th className="num">Avg. AI Exposure Index</th>
            <th className="num">BLS change 2025–35</th>
          </tr>
        </thead>
        <tbody>
          {out.map((g) => (
            <tr key={g.code}>
              <td>{g.name}</td>
              <td className="num">{g.n}</td>
              <td className="num">{int(Math.round(g.emp / 1000) * 1000)}</td>
              <td className="num">{Math.round(g.avg)}</td>
              <td className="num">{pct(g.ch)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Block>
  );
}

const MAJOR_METHOD = (
  <>
    Method: the {MAJOR_OUTLOOK_NAME} combines <Src s={SOURCES.nyfed} /> (release of {majorsRelease()}; recent graduates are 22–27; unemployment and underemployment rates, median wages early and mid career) with the average {INDEX_NAME} of the jobs graduates of each major typically take, as mapped by Human Lantern. Built {DATA_DATE_LABEL}.
  </>
);

/** One or more majors from the Human Lantern Major Outlook 2026, with the all-majors row. */
export function HlMajors({ names, title, links }: { names: string; title?: string; links?: Map<string, string> }) {
  const list = names
    .split("|")
    .map((n) => majorByName(n.trim()))
    .filter(Boolean) as NonNullable<ReturnType<typeof majorByName>>[];
  const all = majorsOverall();
  if (!list.length) return null;
  return (
    <Block title={title ?? `${MAJOR_OUTLOOK_NAME}: ${list.map((m) => m.major).join(", ")}`} method={MAJOR_METHOD}>
      <table>
        <thead>
          <tr>
            <th>Major</th>
            <th className="num">Unemployment</th>
            <th className="num">Underemployment</th>
            <th className="num">Early-career pay</th>
            <th className="num">Mid-career pay</th>
            <th className="num">AI Exposure of typical jobs</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => (
            <tr key={m.major}>
              <td>{links?.get(`major:${m.major}`) ? <Link href={links.get(`major:${m.major}`)!}>{m.major}</Link> : m.major}</td>
              <td className="num">{m.unemployment.toFixed(1)}%</td>
              <td className="num">{m.underemployment.toFixed(1)}%</td>
              <td className="num">{money(m.wageEarly)}</td>
              <td className="num">{money(m.wageMid)}</td>
              <td className="num">{m.exposure ?? "—"}</td>
            </tr>
          ))}
          {all ? (
            <tr>
              <td>
                <em>All majors (NY Fed overall)</em>
              </td>
              <td className="num">{all.unemployment.toFixed(1)}%</td>
              <td className="num">{all.underemployment.toFixed(1)}%</td>
              <td className="num">{money(all.wageEarly)}</td>
              <td className="num">{money(all.wageMid)}</td>
              <td className="num">—</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </Block>
  );
}

/** The typical jobs behind a major's exposure score. */
export function HlMajorJobs({ name, links }: { name: string; links?: Map<string, string> }) {
  const m = majorByName(name);
  if (!m || !m.occupations.length) return null;
  return <HlRows socs={m.occupations.join(",")} links={links} title={`Typical jobs for ${m.major} graduates: AI exposure and BLS outlook`} />;
}

/** The full Major Outlook table with sorting (the flagship tool). */
export function MajorTable({ links }: { links?: Map<string, string> }) {
  const list = allMajors();
  const id = "hl-majors";
  return (
    <section aria-label="Human Lantern Major Outlook 2026" className="slab p-5 sm:p-7">
      <p className="eyebrow eyebrow-accent">Free tool · Human Lantern Major Outlook 2026</p>
      <div className="mt-3">
        <TableTools
          tableId={id}
          search="Find a major"
          sorts={[
            { key: "exposure", label: "Least AI-exposed jobs first", dir: "asc" },
            { key: "unemployment", label: "Lowest unemployment", dir: "asc" },
            { key: "underemployment", label: "Lowest underemployment", dir: "asc" },
            { key: "early", label: "Highest early-career pay", dir: "desc" },
            { key: "mid", label: "Highest mid-career pay", dir: "desc" },
          ]}
        />
      </div>
      <div className="hl-data mb-0 mt-4">
        <div className="table-wrap max-h-[75vh] overflow-y-auto">
          <table id={id}>
            <thead>
              <tr>
                <th>Major</th>
                <th className="num">AI Exposure of typical jobs</th>
                <th className="num">Unemployment</th>
                <th className="num">Underemployment</th>
                <th className="num">Early-career pay</th>
                <th className="num">Mid-career pay</th>
              </tr>
            </thead>
            <tbody>
              {[...list]
                .sort((a, b) => (a.exposure ?? 999) - (b.exposure ?? 999))
                .map((m) => (
                  <tr
                    key={m.major}
                    data-name={m.major.toLowerCase()}
                    data-exposure={m.exposure ?? ""}
                    data-unemployment={m.unemployment}
                    data-underemployment={m.underemployment}
                    data-early={m.wageEarly}
                    data-mid={m.wageMid}
                  >
                    <td>{links?.get(`major:${m.major}`) ? <Link href={links.get(`major:${m.major}`)!}>{m.major}</Link> : m.major}</td>
                    <td className="num">{m.exposure ?? "—"}</td>
                    <td className="num">{m.unemployment.toFixed(1)}%</td>
                    <td className="num">{m.underemployment.toFixed(1)}%</td>
                    <td className="num">{money(m.wageEarly)}</td>
                    <td className="num">{money(m.wageMid)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="method">
          {list.length} majors. {MAJOR_METHOD} “—” = no typical-job mapping for that major.{" "}
          <a href={MAJORS_CSV} download>
            Download the Major Outlook (CSV)
          </a>
          .
        </p>
      </div>
    </section>
  );
}
