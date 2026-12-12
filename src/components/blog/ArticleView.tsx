import Link from "next/link";
import Image from "next/image";
import { isValidElement, type ComponentType, type ReactNode } from "react";
import { Breadcrumbs, BuyButton, Container, FaqList } from "@/components/ui";
import { JsonLd } from "@/components/JsonLd";
import { BookVisual } from "@/components/BookVisual";
import { BlockView, Box } from "@/components/book/BookBlocks";
import { plain, rich } from "@/components/Rich";
import { categoryBySlug } from "@/content/categories";
import { book, chapterById, chapterCount } from "@/content/book";
import { toolById, toolChapters } from "@/content/tools";
import type { Tool } from "@/content/tools/types";
import { ToolRunner, type ChapterInfo } from "@/components/tools/ToolRunner";
import { CATALOG_ID, ToolCatalog } from "@/components/tools/ToolCatalog";
import { autolinkTerms, dataLinks, livePaths, postByRef, postUrl, relatedPosts, type Post } from "@/lib/blog";
import {
  ExplorerTable,
  HlEducation,
  HlGroups,
  HlMajorJobs,
  HlMajors,
  HlMoves,
  HlOutlook,
  HlRows,
  HlScore,
  HlTasks,
  HlTiers,
  MajorTable,
} from "@/components/data/HlBlocks";
import { ExposureCheck } from "@/components/data/ExposureCheck";
import { SwitchFinder } from "@/components/data/SwitchFinder";
import { INDEX_CSV, INDEX_NAME, MAJORS_CSV, MAJOR_OUTLOOK_NAME, movesFrom, occ, shortTitle, taskStatus, tasksOf } from "@/lib/hl-data";
import { renderMdx } from "@/lib/mdx";
import { absoluteUrl, articleLd, datasetLd, faqLd, webAppLd } from "@/lib/seo";
import { BOOK } from "@/lib/site";
import { getDict } from "@/i18n";
import { LANG_META, localePath, type Lang } from "@/i18n/config";
import { chapterLabel } from "@/i18n/format";
import type { Block } from "@/content/book";

function formatDate(iso: string, lang: Lang) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(LANG_META[lang].dateLocale, { year: "numeric", month: "long", day: "numeric" });
}

/*
 * MDX components available to articles (see content/blog/en/ai-and-jobs/article-template.mdx).
 * They reuse the book's own blocks, so a guide reads like a page of the book.
 */
function mdxComponents(lang: Lang, tool: Tool | null, links: Map<string, string> = new Map(), plain = false): Record<string, ComponentType<Record<string, unknown>>> {
  const t = getDict(lang);
  const block = (b: Block) => <BlockView b={b} lang={lang} sourceLabel={t.sample.sources} />;
  const textOf = (children: ReactNode) => (typeof children === "string" ? children : "");
  /*
   * Article blocks render their MDX children directly (paragraphs, links, emphasis), inside the
   * same box the book uses. A plain string still goes through the book's rich() formatter.
   */
  const body = (children: ReactNode) =>
    typeof children === "string" ? <p>{rich(children, lang)}</p> : <div className="[&_a]:underline [&_a]:underline-offset-2 [&_p+p]:mt-2">{children}</div>;
  const Evidence = ({ title, source, url, children }: { title: string; source?: string; url?: string; children: ReactNode }) => (
    <div className="not-prose">
      <Box title={title} tone="evidence">
        {body(children)}
        {source ? (
          <p className="mt-2 text-[0.82rem] leading-snug text-ink-4">
            {t.sample.sources}:{" "}
            {url ? (
              <a href={url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-ink-3">
                {source}
              </a>
            ) : (
              source
            )}
          </p>
        ) : null}
      </Box>
    </div>
  );
  const Prompt = ({ title, children }: { title: string; children: ReactNode }) => <div className="not-prose">{block({ type: "prompt", title, text: textOf(children) || nodeText(children) })}</div>;
  const Drill = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="not-prose">
      <Box title={title} tone="drill">
        {body(children)}
      </Box>
    </div>
  );
  const Mistake = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="not-prose">
      <Box title={title} tone="mistake">
        {body(children)}
      </Box>
    </div>
  );
  const Compare = ({ left, right, rows }: { left: string; right: string; rows: [string, string][] }) => <div className="not-prose">{block({ type: "compare", left, right, rows })}</div>;
  const Say = ({ label, tone, lines }: { label: string; tone?: string; lines: { from: "them" | "you" | "note"; text: string }[] }) => (
    <div className="not-prose">{block({ type: "say", label, tone, lines })}</div>
  );
  const Truth = ({ children }: { children: ReactNode }) => (
    <div className="not-prose slab-ink my-8 px-5 py-5 sm:px-6">
      <div className="border-l-2 border-[#ff8a3d] pl-4">
        <p className="font-sans text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#ff9b57]">{t.finder.truth}</p>
        <p className="truth-line mt-2 text-[1.2rem] leading-snug text-[#f6f0e8]">{children}</p>
      </div>
    </div>
  );
  const Callout = ({ title, children }: { title?: string; children: ReactNode }) => (
    <aside className="not-prose slab-inset my-6 px-5 py-4 font-sans text-[0.98rem] leading-relaxed text-ink-2">
      {title ? <p className="mb-1 font-semibold text-ink">{title}</p> : null}
      {children}
    </aside>
  );
  /** A Pexels photo: Pexels' CDN does the resizing, so no image optimization runs on our side. */
  const Photo = ({ id, alt, credit, href, w = 1260, h = 840 }: { id: string; alt: string; credit: string; href: string; w?: number; h?: number }) => {
    const base = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb`;
    return (
      <figure className="not-prose my-8">
        {/* eslint-disable-next-line @next/next/no-img-element -- Pexels CDN serves the sizes; keeps Vercel image optimization out of the bill */}
        <img
          src={`${base}&w=960`}
          srcSet={`${base}&w=640 640w, ${base}&w=960 960w, ${base}&w=1280 1280w`}
          sizes="(max-width: 1024px) 92vw, 720px"
          alt={alt}
          width={w}
          height={h}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-[22px] bg-slab-2"
        />
        <figcaption className="mt-2 px-1 font-sans text-[0.78rem] text-ink-4">
          Photo:{" "}
          <a href={href} rel="nofollow noopener" target="_blank" className="underline hover:text-ink-2">
            {credit}
          </a>{" "}
          · Pexels
        </figcaption>
      </figure>
    );
  };
  const BookCTA = ({ chapter }: { chapter?: string }) => <BookCard lang={lang} chapter={chapter} />;
  /**
   * Links: internal ones go through next/link and are only rendered while their target is live
   * (articles publish in batches, so a link to a later one reads as plain text until it ships);
   * external sources open in a new tab.
   */
  const live = livePaths(lang);
  const A = ({ href = "", children, ...rest }: { href?: string; children: ReactNode }) => {
    if (href.startsWith("/")) {
      const target = href.split("#")[0].replace(/\/$/, "") || "/";
      return live.has(target) ? <Link href={href}>{children}</Link> : <>{children}</>;
    }
    if (href.startsWith("#")) return <a href={href}>{children}</a>;
    return (
      <a href={href} target="_blank" rel="noopener" {...rest}>
        {children}
      </a>
    );
  };
  /** Every task the page's audit tool rates, server-rendered so the ratings read (and index) without JavaScript. */
  const TaskTable = () =>
    tool?.kind === "audit" ? (
      <div className="not-prose my-6 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left font-sans text-[0.92rem]">
          <thead>
            <tr className="border-b border-[var(--line-2)] text-[0.78rem] uppercase tracking-[0.1em] text-ink-4">
              <th className="py-2 pr-3 font-semibold">Task</th>
              <th className="py-2 pr-3 font-semibold">AI today</th>
              <th className="py-2 font-semibold">Why</th>
            </tr>
          </thead>
          <tbody>
            {tool.tasks.map((task) => (
              <tr key={task.task} className="border-b border-[var(--line)] align-top">
                <td className="py-2.5 pr-3 font-semibold text-ink">{task.task}</td>
                <td className="whitespace-nowrap py-2.5 pr-3 text-ink-2">{AUDIT_LABEL[task.exposure]}</td>
                <td className="py-2.5 leading-snug text-ink-3">{task.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : null;
  /** Markdown tables scroll inside their own box on narrow screens instead of widening the page. */
  const Table = ({ children }: { children?: ReactNode }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  );
  /* Human Lantern dataset blocks (src/components/data/HlBlocks.tsx); occupation and major names link to their live pages. */
  const data = {
    HlScore: (p: { soc: string }) => <HlScore {...p} plain={plain} />,
    HlTasks,
    HlOutlook,
    HlTiers,
    HlEducation,
    HlGroups,
    HlRows: (p: { socs: string; title?: string }) => <HlRows {...p} links={links} />,
    HlMoves: (p: { soc: string; limit?: string; lower?: string; title?: string }) => <HlMoves {...p} links={links} />,
    HlMajors: (p: { names: string; title?: string }) => <HlMajors {...p} links={links} />,
    HlMajorJobs: (p: { name: string }) => <HlMajorJobs {...p} links={links} />,
    HlExplorer: ({ preset }: { preset: string }) => (
      <div className="not-prose my-8">
        <ExplorerTable preset={preset} links={links} tools={false} />
      </div>
    ),
  };
  return { Evidence, Prompt, Drill, Mistake, Compare, Say, Truth, Callout, Photo, BookCTA, TaskTable, a: A, table: Table, ...data } as unknown as Record<
    string,
    ComponentType<Record<string, unknown>>
  >;
}

/** Plain text of MDX children (prompts are copy-paste text, so formatting is dropped on purpose). */
function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement(node)) return nodeText((node.props as { children?: ReactNode }).children);
  return "";
}

const AUDIT_LABEL = { automate: "Can already do it", assist: "Drafts, you decide", human: "Needs a person" } as const;

function BookCard({ lang, chapter }: { lang: Lang; chapter?: string }) {
  const t = getDict(lang);
  const b = book(lang);
  const ch = chapter ? chapterById(lang, chapter) : undefined;
  return (
    <aside className="slab-ink not-prose my-8 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
      <div className="w-24 shrink-0">
        <BookVisual b={b} alt={b.title} sizes="96px" />
      </div>
      <div className="font-sans">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#ff9b57]">{ch ? `${chapterLabel(lang, ch.id)} · ${b.title}` : b.title}</p>
        <p className="mt-2 text-[1.05rem] font-semibold text-[#f6f0e8]">{ch ? ch.title.replace(/\n/g, " ") : b.subtitle}</p>
        {ch?.truth ? <blockquote className="truth-line mt-2 border-l-2 border-[#ff9b57]/60 pl-3 text-[0.98rem] leading-relaxed text-[#d8cec2]">{plain(ch.truth)}</blockquote> : null}
        <Link href={localePath(lang, "/book")} className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-[0.95rem] font-semibold text-[#ff9b57] hover:text-[#ffb27f]">
          {t.buy.getBookPrice(BOOK.priceLabel)} <span aria-hidden>→</span>
        </Link>
      </div>
    </aside>
  );
}

function VerdictCard({ answer, points, lang }: { answer: string; points: string[]; lang: Lang }) {
  const t = getDict(lang);
  return (
    <section aria-label={t.finder.shortAnswer} className="slab mt-8 p-5 sm:p-7">
      <p className="eyebrow eyebrow-accent">{t.finder.shortAnswer}</p>
      <p className="mt-3 text-[1.12rem] font-semibold leading-snug text-ink sm:text-[1.2rem]">{answer}</p>
      {points.length ? (
        <ul className="mt-4 space-y-2">
          {points.map((pt) => (
            <li key={pt} className="flex gap-3 text-[0.98rem] leading-relaxed text-ink-2">
              <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2">
        <BuyButton lang={lang} t={t} size="md" />
        <Link href={localePath(lang, "/book/sample")} className="btn btn-ghost">
          {t.buy.readSample}
        </Link>
      </div>
    </section>
  );
}

export async function ArticleView({ post, preview = false }: { post: Post; preview?: boolean }) {
  if (post.answer) return <AnswerArticle post={post} preview={preview} />;
  const lang = post.lang;
  const t = getDict(lang);
  const cat = categoryBySlug(post.category)!;
  const catName = cat.copy[lang].name;
  const url = postUrl(post);
  const tool = toolById(post.tool);
  const body = await renderMdx(post.body, { format: post.format, components: mdxComponents(lang, tool), autolink: autolinkTerms(lang), self: url });
  const related = relatedPosts(post, 3);
  const chapter = post.chapters[0];
  const catalog = tool?.kind === "generator" && tool.catalog ? tool : null;
  const toc = catalog ? [{ id: CATALOG_ID, text: catalog.catalog!.title }, ...post.headings] : post.headings;
  const chapterMap: Record<string, ChapterInfo> = {};
  if (tool) {
    for (const id of toolChapters(tool)) {
      const c = chapterById(lang, id);
      if (c) chapterMap[id] = { id: c.id, title: c.title.replace(/\n/g, " "), page: c.page, teaser: plain(c.truth) };
    }
  }
  const blogHref = localePath(lang, "/blog");
  const catHref = localePath(lang, `/blog/${cat.slug}`);
  const byline = (
    <>
      <span>
        <Link href={localePath(lang, "/about")} className="text-ink-3 underline underline-offset-4 hover:text-ink">
          Human Lantern
        </Link>
      </span>
      <span>
        {t.blog.published} <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>
      </span>
      {post.updatedAt !== post.publishedAt ? (
        <span>
          {t.blog.updated} <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, lang)}</time>
        </span>
      ) : null}
    </>
  );

  return (
    <>
      {!preview ? (
        <JsonLd data={[articleLd(post, url), ...(tool ? [webAppLd(tool.name, post.description, url, lang)] : []), ...(post.faq.length ? [faqLd(post.faq)] : [])]} />
      ) : null}
      <Container className="pt-10 sm:pt-14">
        {preview ? <p className="tag tag-accent mb-4">Preview · {post.draft ? "draft" : `scheduled ${post.publishedAt}`} · not public</p> : null}
        <Breadcrumbs
          compact={Boolean(tool)}
          items={[
            { name: t.blog.eyebrow, path: blogHref },
            { name: catName, path: catHref },
            { name: post.title, path: url },
          ]}
        />
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <article className="min-w-0">
            <header className="max-w-3xl">
              <Link href={catHref} className="eyebrow eyebrow-accent hover:underline">
                {catName}
              </Link>
              <h1 className={`display text-ink ${tool ? "mt-3 text-[1.75rem] leading-[1.12] sm:text-[2.6rem]" : "mt-4 text-[2.3rem] sm:text-[3.2rem]"}`}>{post.title}</h1>
              {post.description && !tool ? <p className="dek mt-4 text-[1.2rem] leading-snug">{post.description}</p> : null}
              {!tool ? (
                <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[0.86rem] text-ink-4">
                  {byline}
                  <span>{t.blog.minRead(post.readingMinutes)}</span>
                </p>
              ) : null}
            </header>

            {tool ? (
              <>
                <div className="mt-5">
                  <ToolRunner tool={tool} chapters={chapterMap} price={BOOK.priceLabel} base={lang === "en" ? "" : `/${lang}`} />
                </div>
                {post.description ? <p className="dek mt-8 max-w-3xl text-[1.12rem] leading-snug">{post.description}</p> : null}
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.86rem] text-ink-4">{byline}</p>
              </>
            ) : null}

            {post.verdict ? <VerdictCard answer={post.verdict.answer} points={post.verdict.points} lang={lang} /> : null}

            {post.image && !tool && !post.verdict ? (
              <figure className="slab mt-8 overflow-hidden p-2">
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  width={post.image.width ?? 1600}
                  height={post.image.height ?? 1000}
                  priority
                  sizes="(max-width: 1024px) 100vw, 780px"
                  className="h-auto w-full rounded-[22px]"
                />
                {post.image.credit ? (
                  <figcaption className="px-3 pb-1 pt-2 text-[0.78rem] text-ink-4">
                    Photo:{" "}
                    {post.image.creditUrl ? (
                      <a href={post.image.creditUrl} rel="nofollow noopener" target="_blank" className="underline">
                        {post.image.credit}
                      </a>
                    ) : (
                      post.image.credit
                    )}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}

            {toc.length >= 3 ? (
              <nav aria-label={t.blog.onThisPage} className="slab-inset mt-8 p-5 lg:hidden">
                <p className="eyebrow">{t.blog.onThisPage}</p>
                <ol className="mt-2 space-y-1 text-[0.95rem]">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-ink-3 hover:text-ink">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            {catalog ? <ToolCatalog tool={catalog} /> : null}

            <div className="slab mt-8 px-5 py-8 sm:px-10 sm:py-12">
              <div className="prose-book">{body}</div>
            </div>

            {post.faq.length ? (
              <section className="mt-10" aria-labelledby="faq">
                <h2 id="faq" className="headline mb-5 text-[1.7rem] text-ink">
                  {t.blog.faq}
                </h2>
                <FaqList faqs={post.faq} lang={lang} />
              </section>
            ) : null}

            <BookCard lang={lang} chapter={chapter} />

            {related.length ? (
              <section className="mt-10" aria-labelledby="related">
                <h2 id="related" className="eyebrow">
                  {t.blog.related}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link key={postUrl(r)} href={postUrl(r)} className="slab slab-hover p-5">
                      <span className="text-[0.78rem] font-semibold text-accent-text">{categoryBySlug(r.category)?.copy[lang].name}</span>
                      <span className="mt-2 block text-[1.02rem] font-semibold leading-snug text-ink">{r.title}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4">
              {toc.length >= 3 ? (
                <nav aria-label={t.blog.onThisPage} className="slab p-5">
                  <p className="eyebrow">{t.blog.onThisPage}</p>
                  <ol className="mt-3 space-y-1.5 text-[0.9rem]">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block rounded-lg px-2 py-1 text-ink-3 hover:bg-slab-2 hover:text-ink">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <div className="slab p-5">
                <p className="text-[0.95rem] font-semibold text-ink">{book(lang).title}</p>
                <p className="mt-1 text-[0.86rem] text-ink-3">{t.common.chaptersN(chapterCount(lang))}</p>
                <BuyButton lang={lang} t={t} size="md" className="btn-block mt-4" />
                <Link href={localePath(lang, "/book/sample")} className="btn btn-quiet btn-sm btn-block mt-2">
                  {t.buy.readSample}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}

const TOOL_NAME: Partial<Record<string, string>> = {
  occupation: "Human Lantern Job Exposure Check",
  switch: "Human Lantern Career Switch Finder",
  explorer: "Human Lantern AI Exposure Explorer",
  majors: "Human Lantern Major Outlook 2026",
};

function chapterInfo(lang: Lang, id: string): ChapterInfo | null {
  const c = chapterById(lang, id);
  return c ? { id: c.id, title: c.title.replace(/\n/g, " "), page: c.page, teaser: plain(c.truth) } : null;
}

/** The tool a v3 page opens with, built from the Human Lantern datasets (A-level pages). */
function DataTool({ post, links }: { post: Post; links: Map<string, string> }) {
  const d = post.data;
  const lang = post.lang;
  if (!d) return null;
  const id = `${post.category}-${post.slug}`;
  if (d.kind === "occupation" && d.soc) {
    const o = occ(d.soc);
    const ch = { high: chapterInfo(lang, "8.1"), mid: chapterInfo(lang, "4.8"), low: chapterInfo(lang, "5.5") };
    if (!o || !ch.high || !ch.mid || !ch.low) return null;
    const next = postByRef(lang, post.next);
    return (
      <ExposureCheck
        id={id}
        occupation={shortTitle(o)}
        index={o.index}
        rank={o.rank}
        tier={o.tier}
        tasks={tasksOf(d.soc).map(([t, p, core]) => ({ t, s: taskStatus(p), core: core === 1 }))}
        chapters={{ high: ch.high, mid: ch.mid, low: ch.low }}
        price={BOOK.priceLabel}
        nextHref={next ? postUrl(next) : undefined}
        nextLabel={next ? (next.question ?? next.title) : undefined}
        collapsed={Boolean(post.basis)}
      />
    );
  }
  if (d.kind === "switch" && d.soc) {
    const o = occ(d.soc);
    const ch = chapterInfo(lang, "8.1");
    if (!o || !ch) return null;
    const moves = movesFrom(d.soc).map((m) => ({
      soc: m.soc,
      title: m.title,
      match: m.match,
      index: m.index,
      tier: m.tier,
      change: m.change,
      wage: m.wage,
      education: m.education,
      edu: m.edu,
      href: links.get(m.soc),
    }));
    return <SwitchFinder id={id} source={shortTitle(o)} sourceIndex={o.index} moves={moves} chapter={ch} price={BOOK.priceLabel} collapsed={Boolean(post.basis)} />;
  }
  if (d.kind === "explorer" && d.preset) return <ExplorerTable preset={d.preset} links={links} />;
  if (d.kind === "majors") return <MajorTable links={links} />;
  return null;
}

function ytd(iso: string) {
  return iso.slice(0, 4);
}

/*
 * AEO base v3 layout: H1 = the question, then the answer capsule (plain server-rendered text),
 * Key takeaways, a visible "Last updated · Method/Source" line, the tool (A) or verdict card (B),
 * the article, FAQ, previous/next question in the cluster and a "Cite this page" block.
 */
async function AnswerArticle({ post, preview }: { post: Post; preview: boolean }) {
  const lang = post.lang;
  const t = getDict(lang);
  const cat = categoryBySlug(post.category)!;
  const catName = cat.copy[lang].name;
  const url = postUrl(post);
  const abs = absoluteUrl(url);
  const tool = toolById(post.tool);
  const links = dataLinks(lang);
  const body = await renderMdx(post.body, { format: post.format, components: mdxComponents(lang, tool, links, Boolean(post.basis)), autolink: autolinkTerms(lang), self: url });
  const related = relatedPosts(post, 3);
  const question = post.question ?? post.title;
  const prev = postByRef(lang, post.prev);
  const next = postByRef(lang, post.next);
  const toc = post.headings;
  const chapterMap: Record<string, ChapterInfo> = {};
  if (tool) for (const id of toolChapters(tool)) {
    const c = chapterInfo(lang, id);
    if (c) chapterMap[id] = c;
  }
  const blogHref = localePath(lang, "/blog");
  const catHref = localePath(lang, `/blog/${cat.slug}`);
  const toolName = tool?.name ?? (post.data ? TOOL_NAME[post.data.kind] : undefined);
  const ld: unknown[] = [articleLd(post, url)];
  if (toolName) ld.push(webAppLd(toolName, post.description, url, lang));
  if (post.faq.length) ld.push(faqLd(post.faq));
  // The flagship index page and the statistics page are both built on the full AI Exposure Index.
  if ((post.data?.kind === "explorer" && post.data.preset === "all") || post.data?.kind === "stats" || (post.data?.kind === "compare" && !post.data.major))
    ld.push(
      datasetLd({
        name: INDEX_NAME,
        description: post.description,
        url,
        csv: INDEX_CSV,
        dateModified: post.updatedAt,
        keywords: ["AI exposure", "occupations", "generative AI", "labor market", "BLS"],
        variables: ["AI Exposure Index (0-100)", "Exposure tier", "Rank of 756", "Tasks seen in real AI use", "BLS projected change 2025-35", "Median wage 2025"],
      }),
    );
  // The flagship table page, the single-major decision pages and the major comparisons are all built on the Major Outlook.
  if (post.data?.kind === "majors" || post.data?.kind === "major" || (post.data?.kind === "compare" && post.data.major))
    ld.push(
      datasetLd({
        name: MAJOR_OUTLOOK_NAME,
        description: post.description,
        url,
        csv: MAJORS_CSV,
        dateModified: post.updatedAt,
        keywords: ["college majors", "AI exposure", "unemployment by major", "underemployment", "NY Fed"],
        variables: ["Unemployment rate", "Underemployment rate", "Early-career median wage", "Mid-career median wage", "AI Exposure Index of typical jobs"],
      }),
    );
  // Book list pages: the listed titles as an ItemList of Book (facts only: title, author, year, publisher page).
  if (post.data?.kind === "book" && post.data.books?.length)
    ld.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: post.question ?? post.title,
      numberOfItems: post.data.books.length,
      itemListElement: post.data.books.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Book",
          name: b.name,
          author: b.author.split(" and ").map((name) => ({ "@type": name === "Human Lantern" ? "Organization" : "Person", name })),
          datePublished: String(b.year),
          url: b.url.startsWith("/") ? absoluteUrl(b.url) : b.url,
        },
      })),
    });
  const dataTool = !tool ? <DataTool post={post} links={links} /> : null;
  const longForm = post.level === "B" || toc.length >= 5;

  return (
    <>
      {!preview ? <JsonLd data={ld} /> : null}
      <Container className="pt-10 sm:pt-14">
        {preview ? <p className="tag tag-accent mb-4">Preview · {post.draft ? "draft" : `scheduled ${post.publishedAt}`} · not public</p> : null}
        <Breadcrumbs
          compact
          items={[
            { name: t.blog.eyebrow, path: blogHref },
            { name: catName, path: catHref },
            { name: question, path: url },
          ]}
        />
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <article className="min-w-0">
            <header className="max-w-3xl">
              <Link href={catHref} className="eyebrow eyebrow-accent hover:underline">
                {catName}
              </Link>
              <h1 className="display mt-3 text-[1.85rem] leading-[1.12] text-ink sm:text-[2.6rem]">{question}</h1>
              <p className="answer-capsule mt-5">{post.answer}</p>
              {post.takeaways.length ? (
                <section aria-labelledby="key-takeaways" className="slab-inset mt-6 px-5 py-4">
                  <h2 id="key-takeaways" className="eyebrow">
                    Key takeaways
                  </h2>
                  <ul className="mt-2 space-y-2">
                    {post.takeaways.map((k) => (
                      <li key={k} className="flex gap-3 text-[0.98rem] leading-relaxed text-ink-2">
                        <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{k}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <p className="mt-4 font-sans text-[0.84rem] leading-relaxed text-ink-4">
                <span>
                  {post.basis ? "Updated " : "Last updated: "}
                  <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, lang)}</time>
                </span>
                {post.basis ? (
                  <span>
                    {" "}
                    · {post.basis}
                    {post.method ? (
                      <>
                        {" "}
                        (
                        <a href="#how-we-made-this" className="underline underline-offset-4 hover:text-ink">
                          how
                        </a>
                        )
                      </>
                    ) : null}
                  </span>
                ) : post.method ? (
                  <span> · Method/Source: {post.method}</span>
                ) : null}
                <span>
                  {" "}
                  · By{" "}
                  <Link href={localePath(lang, "/about")} className="text-ink-3 underline underline-offset-4 hover:text-ink">
                    Human Lantern
                  </Link>
                </span>
              </p>
            </header>

            {tool ? (
              <div className="mt-7">
                <ToolRunner tool={tool} chapters={chapterMap} price={BOOK.priceLabel} base={lang === "en" ? "" : `/${lang}`} collapsed={Boolean(post.basis)} />
              </div>
            ) : dataTool ? (
              <div className="mt-7">{dataTool}</div>
            ) : null}

            {post.verdict ? <VerdictCard answer={post.verdict.answer} points={post.verdict.points} lang={lang} /> : null}

            {post.bestFor || post.notFor ? (
              <section aria-label="Who this is for" className="mt-6 grid gap-3 sm:grid-cols-2">
                {post.bestFor ? (
                  <div className="slab-inset px-5 py-4">
                    <p className="eyebrow text-ok">Best for</p>
                    <p className="mt-1.5 text-[0.98rem] leading-relaxed text-ink-2">{post.bestFor}</p>
                  </div>
                ) : null}
                {post.notFor ? (
                  <div className="slab-inset px-5 py-4">
                    <p className="eyebrow text-bad">Not for</p>
                    <p className="mt-1.5 text-[0.98rem] leading-relaxed text-ink-2">{post.notFor}</p>
                  </div>
                ) : null}
              </section>
            ) : null}

            {longForm && toc.length >= 3 ? (
              <nav aria-label={t.blog.onThisPage} className="slab-inset mt-8 p-5 lg:hidden">
                <p className="eyebrow">{t.blog.onThisPage}</p>
                <ol className="mt-2 space-y-1 text-[0.95rem]">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-ink-3 hover:text-ink">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            <div className="slab mt-8 px-5 py-8 sm:px-10 sm:py-12">
              <div className="prose-book">{body}</div>
            </div>

            {post.basis && post.method ? (
              <section aria-labelledby="how-we-made-this" className="mt-8 max-w-3xl px-1">
                <h2 id="how-we-made-this" className="eyebrow">
                  How we put this page together
                </h2>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-3">{post.method}</p>
              </section>
            ) : null}

            {post.faq.length ? (
              <section className="mt-10" aria-labelledby="faq">
                <h2 id="faq" className="headline mb-5 text-[1.7rem] text-ink">
                  {t.blog.faq}
                </h2>
                <FaqList faqs={post.faq} lang={lang} />
              </section>
            ) : null}

            {prev || next ? (
              <nav aria-label="More questions in this series" className="mt-10 grid gap-4 sm:grid-cols-2">
                {prev ? (
                  <Link href={postUrl(prev)} className="slab slab-hover p-5">
                    <span className="text-[0.78rem] font-semibold text-ink-4">← Previous question</span>
                    <span className="mt-2 block text-[1.02rem] font-semibold leading-snug text-ink">{prev.question ?? prev.title}</span>
                  </Link>
                ) : (
                  <span className="hidden sm:block" />
                )}
                {next ? (
                  <Link href={postUrl(next)} className="slab slab-hover p-5 sm:text-right">
                    <span className="text-[0.78rem] font-semibold text-ink-4">Next question →</span>
                    <span className="mt-2 block text-[1.02rem] font-semibold leading-snug text-ink">{next.question ?? next.title}</span>
                  </Link>
                ) : null}
              </nav>
            ) : null}

            <section aria-labelledby="cite-this-page" className="slab-inset mt-10 px-5 py-4 font-sans">
              <h2 id="cite-this-page" className="eyebrow">
                Cite this page
              </h2>
              {post.basis ? null : (
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">
                  Human Lantern. ({ytd(post.updatedAt)}). <em>{question}</em>
                  {/[?!.]$/.test(question) ? "" : "."} {abs}
                </p>
              )}
              <p className="mt-2 select-all break-words rounded-lg bg-slab-2 px-3 py-2 font-mono text-[0.8rem] text-ink-3">
                {`Human Lantern. (${ytd(post.updatedAt)}). ${question}${/[?!.]$/.test(question) ? "" : "."} ${abs}`}
              </p>
            </section>

            <BookCard lang={lang} chapter={post.chapters[0]} />

            {related.length ? (
              <section className="mt-10" aria-labelledby="related">
                <h2 id="related" className="eyebrow">
                  {t.blog.related}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link key={postUrl(r)} href={postUrl(r)} className="slab slab-hover p-5">
                      <span className="text-[0.78rem] font-semibold text-accent-text">{categoryBySlug(r.category)?.copy[lang].name}</span>
                      <span className="mt-2 block text-[1.02rem] font-semibold leading-snug text-ink">{r.question ?? r.title}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4">
              {toc.length >= 3 ? (
                <nav aria-label={t.blog.onThisPage} className="slab p-5">
                  <p className="eyebrow">{t.blog.onThisPage}</p>
                  <ol className="mt-3 space-y-1.5 text-[0.9rem]">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block rounded-lg px-2 py-1 text-ink-3 hover:bg-slab-2 hover:text-ink">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <div className="slab p-5">
                <p className="text-[0.95rem] font-semibold text-ink">{book(lang).title}</p>
                <p className="mt-1 text-[0.86rem] text-ink-3">{t.common.chaptersN(chapterCount(lang))}</p>
                <BuyButton lang={lang} t={t} size="md" className="btn-block mt-4" />
                <Link href={localePath(lang, "/book/sample")} className="btn btn-quiet btn-sm btn-block mt-2">
                  {t.buy.readSample}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
