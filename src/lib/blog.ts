import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { CATEGORIES, categoryBySlug } from "@/content/categories";
import { LOCALES, localePath, type Lang } from "@/i18n/config";

/*
 * Publishing pipeline: an article is one file, content/blog/<lang>/<category>/<slug>.mdx (or .md),
 * with frontmatter. Each edition has its own articles (written for that market, not machine
 * translations), so an article exists in exactly one language. Commit + push → Vercel builds → the article, its category hub,
 * the sitemap and llms.txt all update; scripts/indexnow.mjs pings search engines.
 * Drafts (draft: true) and future-dated posts never render publicly; the owner can
 * preview them at /admin/preview/<category>/<slug>.
 */

export interface PostImage {
  src: string;
  alt: string;
  credit?: string;
  creditUrl?: string;
  width?: number;
  height?: number;
}

export interface PostFaq {
  q: string;
  a: string;
}

/** B-level pages open with a conclusion card: the answer first, then the article. */
export interface PostVerdict {
  answer: string;
  points: string[];
}

/** Which Human Lantern dataset a page is built on (drives its tool and data blocks). */
export interface PostData {
  kind: "occupation" | "switch" | "explorer" | "majors" | "major" | "compare" | "stats" | "book";
  /** Main occupation (SOC code) for occupation and switch pages. */
  soc?: string;
  /** Further SOC codes the page also answers for (merged synonyms, e.g. proofreaders on the editors page). */
  also?: string[];
  /** Explorer preset id (src/lib/hl-data.ts PRESETS). */
  preset?: string;
  /** NY Fed major name(s), "|" separated for comparison pages. */
  major?: string;
  /** Book list pages: the titles the page lists, in order (emitted as an ItemList of Book). */
  books?: { name: string; author: string; year: number; url: string }[];
}

export interface Post {
  lang: Lang;
  slug: string;
  category: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  keywords: string[];
  featured: boolean;
  draft: boolean;
  faq: PostFaq[];
  image: PostImage | null;
  chapters: string[];
  /** Tool-first page: id of the interactive tool shown above the article. */
  tool: string | null;
  /** Intent level from the keyword plan: A = tool/action, B = decision. */
  level: "A" | "B" | null;
  verdict: PostVerdict | null;
  /** AEO base v3: the question the page answers (its H1). */
  question: string | null;
  /** AEO base v3: the 40–80 word answer capsule, first block under the H1. */
  answer: string | null;
  takeaways: string[];
  /** One line: what the page's numbers rest on (shown under the capsule). */
  method: string | null;
  /**
   * Natural layout (2026-12-10 rule): one short line under the capsule saying what the page rests on
   * ("Prices from official pages, checked Dec 12, 2026"). When set, the full `method` moves to a visible
   * "How we put this page together" section after the article and the Cite block shows one line.
   */
  basis: string | null;
  /** Previous / next question in the same cluster: "<category>/<slug>". */
  prev: string | null;
  next: string | null;
  data: PostData | null;
  bestFor: string | null;
  notFor: string | null;
  body: string;
  format: "md" | "mdx";
  wordCount: number;
  readingMinutes: number;
  headings: { id: string; text: string }[];
}

const ROOT = path.join(process.cwd(), "content", "blog");
let cache: Post[] | null = null;

function toIsoDate(v: unknown, fallback: string): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  return fallback;
}

export function extractHeadings(body: string): { id: string; text: string }[] {
  const slugger = new GithubSlugger();
  const out: { id: string; text: string }[] = [];
  let inFence = false;
  for (const raw of body.split("\n")) {
    const line = raw.trimEnd();
    if (/^```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = /^##\s+(.+?)\s*#*$/.exec(line);
    if (m) {
      const text = m[1].replace(/[*_`]/g, "").trim();
      out.push({ id: slugger.slug(text), text });
    }
  }
  return out;
}

function load(): Post[] {
  // in development re-read the folder each time, so a newly written article shows without a restart
  if (cache && process.env.NODE_ENV === "production") return cache;
  const posts: Post[] = [];
  for (const lang of LOCALES) {
    const langRoot = path.join(ROOT, lang);
    if (!fs.existsSync(langRoot)) continue;
    for (const cat of fs.readdirSync(langRoot, { withFileTypes: true })) {
      if (!cat.isDirectory() || !categoryBySlug(cat.name)) continue;
      const dir = path.join(langRoot, cat.name);
      for (const f of fs.readdirSync(dir)) {
        const m = /^([a-z0-9][a-z0-9-]*)\.(mdx?)$/.exec(f);
        if (!m) continue; // files starting with "_" or other names are ignored
        const raw = fs.readFileSync(path.join(dir, f), "utf8");
        const { data, content } = matter(raw);
        const published = toIsoDate(data.publishedAt, "2099-01-01");
        const words = content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
        posts.push({
          lang,
          slug: m[1],
          category: cat.name,
          title: String(data.title ?? m[1]),
          description: String(data.description ?? ""),
          publishedAt: published,
          updatedAt: toIsoDate(data.updatedAt, published),
          keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
          featured: data.featured === true,
          draft: data.draft === true,
          faq: Array.isArray(data.faq) ? (data.faq as PostFaq[]).filter((x) => x && x.q && x.a) : [],
          image: data.image && typeof data.image === "object" ? (data.image as PostImage) : null,
          chapters: Array.isArray(data.chapters) ? data.chapters.map(String) : [],
          tool: typeof data.tool === "string" ? data.tool : null,
          level: data.level === "A" || data.level === "B" ? data.level : null,
          verdict:
            data.verdict && typeof data.verdict === "object" && typeof data.verdict.answer === "string"
              ? { answer: String(data.verdict.answer), points: Array.isArray(data.verdict.points) ? data.verdict.points.map(String) : [] }
              : null,
          question: typeof data.question === "string" ? data.question : null,
          answer: typeof data.answer === "string" ? data.answer.trim() : null,
          takeaways: Array.isArray(data.takeaways) ? data.takeaways.map(String) : [],
          method: typeof data.method === "string" ? data.method : null,
          basis: typeof data.basis === "string" ? data.basis : null,
          prev: typeof data.prev === "string" ? data.prev : null,
          next: typeof data.next === "string" ? data.next : null,
          data: data.data && typeof data.data === "object" && typeof data.data.kind === "string" ? (data.data as PostData) : null,
          bestFor: typeof data.bestFor === "string" ? data.bestFor : null,
          notFor: typeof data.notFor === "string" ? data.notFor : null,
          body: content,
          format: m[2] === "md" ? "md" : "mdx",
          wordCount: words,
          readingMinutes: Math.max(1, Math.round(words / 230)),
          headings: extractHeadings(content),
        });
      }
    }
  }
  posts.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  cache = posts;
  return posts;
}

function isLive(p: Post, now = new Date().toISOString().slice(0, 10)): boolean {
  return !p.draft && p.publishedAt <= now;
}

/** Live posts, optionally for one edition. */
export function publishedPosts(lang?: Lang): Post[] {
  return load().filter((p) => isLive(p) && (!lang || p.lang === lang));
}

export function allPostsIncludingDrafts(): Post[] {
  return load();
}

export function postsInCategory(lang: Lang, category: string): Post[] {
  return publishedPosts(lang).filter((p) => p.category === category);
}

export function getPost(lang: Lang, category: string, slug: string, opts: { includeDrafts?: boolean } = {}): Post | null {
  const p = load().find((x) => x.lang === lang && x.category === category && x.slug === slug);
  if (!p) return null;
  if (!opts.includeDrafts && !isLive(p)) return null;
  return p;
}

export function postUrl(p: Pick<Post, "lang" | "category" | "slug">): string {
  return localePath(p.lang, `/blog/${p.category}/${p.slug}`);
}

export function relatedPosts(post: Post, n = 3): Post[] {
  const kw = new Set(post.keywords.map((k) => k.toLowerCase()));
  return publishedPosts(post.lang)
    .filter((p) => !(p.category === post.category && p.slug === post.slug))
    .map((p) => {
      let score = p.category === post.category ? 3 : 0;
      for (const k of p.keywords) if (kw.has(k.toLowerCase())) score += 2;
      for (const c of p.chapters) if (post.chapters.includes(c)) score += 1;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.p);
}

export const PAGE_SIZE = 12;

export function categoriesWithCounts(lang: Lang) {
  const live = publishedPosts(lang);
  return CATEGORIES.map((c) => ({ ...c, count: live.filter((p) => p.category === c.slug).length }));
}

/** Phrases that the article renderer turns into internal links (first occurrence only), per edition. */
export function autolinkTerms(lang: Lang): { phrase: string; href: string }[] {
  const terms: { phrase: string; href: string }[] = [];
  for (const p of publishedPosts(lang)) {
    for (const k of p.keywords.slice(0, 3)) {
      if (k.length >= 8) terms.push({ phrase: k, href: postUrl(p) });
    }
  }
  const finder = { en: "Situation Finder", de: "Situationsfinder", ja: "お悩み別ガイド" }[lang];
  terms.push({ phrase: finder, href: localePath(lang, "/finder") });
  return terms;
}

/** Every internal path an article may link to right now (pages that always exist + live posts and hubs), per edition. */
export function livePaths(lang: Lang): Set<string> {
  const base = ["/", "/book", "/book/sample", "/finder", "/pricing", "/faq", "/how-it-works", "/about", "/contact", "/blog"];
  const paths = new Set(base.map((p) => localePath(lang, p)));
  for (const c of CATEGORIES) if (postsInCategory(lang, c.slug).length) paths.add(localePath(lang, `/blog/${c.slug}`));
  for (const p of publishedPosts(lang)) paths.add(postUrl(p));
  return paths;
}

/** Live occupation pages and major pages by SOC code / "major:<name>", for linking data tables to them. */
export function dataLinks(lang: Lang): Map<string, string> {
  const out = new Map<string, string>();
  for (const p of publishedPosts(lang)) {
    const d = p.data;
    if (!d) continue;
    if (d.kind === "occupation" && d.soc) for (const s of [d.soc, ...(d.also ?? [])]) if (!out.has(s)) out.set(s, postUrl(p));
    if (d.kind === "major" && d.major) out.set(`major:${d.major}`, postUrl(p));
  }
  return out;
}

/** "<category>/<slug>" → the live post, for cluster prev/next links. */
export function postByRef(lang: Lang, ref: string | null): Post | undefined {
  if (!ref) return undefined;
  const [category, slug] = ref.split("/");
  return publishedPosts(lang).find((p) => p.category === category && p.slug === slug);
}
