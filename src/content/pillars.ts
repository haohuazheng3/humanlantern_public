/**
 * Pillar copy for the English category hubs (AEO base v3): the question as H1, an answer capsule,
 * key takeaways, a method line, the guides to start with, short sourced answer-first sections with a
 * Human Lantern data block, an FAQ, the previous/next hub and a citation. Shown on page 1 of each hub
 * only; the paginated archive stays a plain list. Every number is sourced: research/seo/facts.md, the
 * Human Lantern datasets in content/data, or the study linked next to it.
 */

/** A Human Lantern data block shown under a hub section: Index tiers, Index rows or a compiled table. */
export type PillarBlock = { kind: "tiers" } | { kind: "rows"; socs: string; title: string } | { kind: "table"; caption: string; head: string[]; rows: string[][] };

export interface Pillar {
  /** The one question the hub answers, shown as its H1 (AEO base v3). */
  question: string;
  /** Page title: primary fan-out phrase + year + "| Human Lantern", at most 75 characters. */
  title: string;
  /** Meta description, 70–160 characters. */
  description: string;
  /** Answer capsule, 40–80 words: neutral, no links, at least one number, the brand only as a data source. */
  answer: string;
  /** 3–5 key takeaways; the last one is the next step with a Human Lantern tool. */
  takeaways: string[];
  /** The visible "Method/Source" line; with `basis` it moves to a "How we put this page together" section at the end. */
  method: string;
  /** Natural layout: one plain line (at most 120 characters) on what the hub is based on, shown in the date line under the takeaways. */
  basis?: string;
  /** ISO date of the last content change (never moved without a content change). */
  updatedAt: string;
  /** Previous and next hub in the reading order (category slugs). */
  prev: string;
  next: string;
  /** The guides to read first, in order: post slug + one line on why. */
  start: { slug: string; why: string }[];
  sections: {
    h2: string;
    body: string[];
    bullets?: string[];
    block?: PillarBlock;
  }[];
  faq: { q: string; a: string }[];
}

export const PILLARS: Record<string, Pillar> = {
  "ai-and-jobs": {
    question: "Will AI replace jobs?",
    title: "AI and Jobs 2026: Will AI Replace Jobs? The Data | Human Lantern",
    description: "Will AI replace jobs? 2026 data on AI and jobs: the Human Lantern AI Exposure Index 2026 for 756 occupations, hiring trends and how to check your own job.",
    answer:
      "AI is replacing tasks faster than whole jobs. Yale's Budget Lab found no clear evidence of broad AI-driven job loss through September 2026, but hiring of young workers in the most exposed office jobs has slowed. In the Human Lantern AI Exposure Index 2026, the 157 most exposed occupations hold 43.4 million US jobs and are still projected to grow 1.2% to 2035.",
    takeaways: [
      "High exposure is not a layoff notice: software developers score 90 out of 100 on the Human Lantern AI Exposure Index 2026 and are projected to grow 10.2% by 2035, while customer service representatives, at 98, are set to shrink 5.3%.",
      "Employers surveyed for the WEF Future of Jobs Report 2027 expect about 128 million jobs to be displaced and 217 million created worldwide by 2032, a net gain of 89 million.",
      "Only 9.2% of the 16,644 O*NET work tasks show up in real Claude use so far, which is why Human Lantern's AI risk check weighs the kinds of work that fill your week instead of judging your job title.",
    ],
    basis: "Based on the Human Lantern AI Exposure Index 2026 (756 occupations), BLS projections and Yale and Stanford research",
    method:
      "Exposure scores come from the Human Lantern AI Exposure Index 2026, built on December 8, 2026 by averaging three public measures (Eloundou and colleagues' 2023 GPT exposure estimate, Microsoft's 2025 Copilot applicability score and Anthropic's 2026 Claude usage data) for 756 US occupations, 755 of which match BLS Employment Projections 2025–35. Task counts join Anthropic's task data to O*NET task lists, and the four exposure bands for 761 occupations are BLS's own AI exposure categories. Labor-market evidence comes from the Yale Budget Lab tracker (October 14, 2026 update, with September data), the Stanford Digital Economy Lab and the WEF Future of Jobs Report 2027; Index figures were recomputed from the dataset on December 12, 2026.",
    updatedAt: "2026-12-12",
    prev: "clear-head",
    next: "careers",
    start: [
      {
        slug: "will-ai-take-my-job",
        why: "Rate your own weekly tasks and see how much of your job AI could carry.",
      },
      {
        slug: "what-jobs-will-ai-replace",
        why: "The 40 jobs with the highest exposure, ranked with BLS data.",
      },
      {
        slug: "ai-proof-jobs",
        why: "Find careers AI matches poorly, filtered by education and pay.",
      },
    ],
    sections: [
      {
        h2: "What the 2026 data says about AI and job losses",
        body: [
          "AI has not caused broad job losses across the US economy so far: Yale's Budget Lab found [no clear evidence of labor-market disruption](https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/?tab=current-update) from AI through September 2026. The one warning sign in its tracker is that unemployment among AI-exposed workers has risen slightly faster than among comparable unexposed workers since late 2022.",
          "The pressure shows up at the bottom of the career ladder instead. Stanford economists found employment of [22-to-25-year-olds in the most AI-exposed occupations](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/) running 19% below the path of less-exposed peers by mid-2026, and the gap came mostly from fewer hires rather than more firings. For someone starting out, the risk looks less like a job vanishing and more like a door that opens less often.",
        ],
      },
      {
        h2: "Which jobs are most exposed to AI?",
        body: [
          "The jobs most exposed to AI are office and knowledge roles built on reading, writing and analysis, and BLS now rates every occupation. Of 761 occupations in its [2025–35 AI exposure categories](https://www.bls.gov/emp/publications/ai-exposure-categories.htm), 188 are rated very high, 183 high, 188 moderate and 202 low.",
          "BLS is careful to add that an exposure category “is not a forecast of employment growth or decline.” Very high exposure includes claims adjusters, projected to shrink 5.5% by 2035, but also data scientists, projected to grow about 35%. Low exposure is mostly hands-on work: in BLS's [Employment Projections](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm), dental assistants are set to grow 7.4%, construction laborers 7.3% and general maintenance and repair workers 4.2%.",
        ],
      },
      {
        h2: "How many US jobs are highly exposed to AI?",
        body: [
          "More than one in four US jobs, about 28%, sits in the Very high tier of the Human Lantern AI Exposure Index 2026, which scores 756 occupations from 0 to 100. The Index averages three public measures of AI exposure, [explains its method in full](/blog/ai-and-jobs/human-lantern-ai-exposure-index-methodology) and matches 755 occupations to [BLS Employment Projections](https://www.bls.gov/emp/).",
          "The Very high tier holds about as many jobs as the Moderate tier but is projected to grow at less than a quarter of its pace. Within it, 52 occupations are set to shrink by a net 823,000 jobs, while almost all of the rest still grow. Look up any occupation's score, rank and outlook in [AI exposure by occupation](/blog/ai-and-jobs/ai-exposure-by-occupation).",
        ],
        block: { kind: "tiers" },
      },
      {
        h2: "Check your tasks, not your job title",
        body: [
          "The most reliable way to judge your own risk is to look at the tasks that fill your week, because two people with the same title can have very different exposure. Real AI use is still patchy: in the Human Lantern AI Exposure Index 2026, only 3 of 756 occupations have half or more of their listed tasks showing up in [Anthropic's 2026 Claude usage data](https://www.anthropic.com/research/labor-market-impacts), and in the typical US job the share is about one task in 18.",
          "Different AI job risk calculators can give the same job very different answers, and [Human Lantern's comparison of seven calculators](/blog/ai-and-jobs/ai-job-risk-calculators-compared) explains why. A list of your own tasks is harder to argue with:",
        ],
        bullets: [
          "List the tasks that fill your week and roughly how much time each takes.",
          "Mark which ones AI can already do, which it can draft for you to check, and which need you.",
          "Move your time toward the third group: judgment, trust, people and physical work.",
        ],
      },
    ],
    faq: [
      {
        q: "Will AI replace jobs?",
        a: "AI is replacing tasks within jobs faster than whole jobs. Through September 2026, Yale's Budget Lab found no clear evidence of broad labor-market disruption, but hiring of young workers in the most AI-exposed office occupations has slowed.",
      },
      {
        q: "What jobs will AI not replace?",
        a: "Jobs that rely on physical work in unpredictable places, hands-on care, trust and accountability are the least exposed: skilled trades, many healthcare roles and maintenance work sit in BLS's low exposure band. Even there, AI will change some tasks.",
      },
      {
        q: "How many jobs will AI replace?",
        a: "No one knows, and early forecasts have been wrong before. In 2013, Oxford researchers estimated 47% of US employment was at risk of computerisation; employment kept growing. BLS still projects total US employment to rise 3.5% from 2025 to 2035, and employers in the WEF's latest survey expect more jobs to be created than displaced worldwide by 2032.",
      },
      {
        q: "Is AI creating new jobs?",
        a: "Yes, though they're harder to see in advance. About 60% of US employment in 2018 was in job titles that didn't exist in 1940, and BLS projects data scientists to grow about 35% to 2035.",
      },
    ],
  },

  careers: {
    question: "How do I change careers?",
    title: "Career Change 2026: How to Change Careers in the AI Era | Human Lantern",
    description: "How to change careers without a panic move: decision tests, career change at 30, 40 and 50, degree payback, layoffs, severance and jobs worth switching to.",
    answer:
      "A good career change starts with a small test, not a resignation letter: talk to people in the field, try the work on a side project, check your money, then switch in steps. Americans born from 1957 to 1964 held 12.9 jobs between ages 18 and 58. On the Human Lantern AI Exposure Index 2026, growing targets such as physician assistants score 28 out of 100.",
    takeaways: [
      "Moving tends to pay: in September 2026 the Atlanta Fed's Wage Growth Tracker put median annual pay growth at 4.7% for job switchers, against 3.4% for people who stayed.",
      "A planned move beats a forced one: among workers displaced from long-held jobs in 2023–2025 who found full-time work again, only 49% earned as much as before (BLS).",
      "The right next step depends on how far along you are, and Human Lantern's 10-question career change quiz tells you whether to explore, test, build a bridge or make the move.",
    ],
    basis: "Based on BLS surveys and 2025–35 projections, the Atlanta Fed and the Human Lantern AI Exposure Index 2026",
    method:
      "Job-holding figures come from the BLS National Longitudinal Survey of Youth 1979, layoff outcomes from BLS Worker Displacement 2023–2025, growth and pay from BLS Employment Projections 2025–35, and job-search duration from BLS data for November 2026 via FRED. Pay growth for switchers and stayers is the Atlanta Fed Wage Growth Tracker for September 2026, layoff expectations come from LHH's 2027 severance benchmark study, and retirement age and health-coverage rules come from the Social Security Administration and the Department of Labor. Exposure scores and the count of growing high-exposure occupations come from the Human Lantern AI Exposure Index 2026, built December 8, 2026 and re-checked on December 12, 2026.",
    updatedAt: "2026-12-12",
    prev: "ai-and-jobs",
    next: "skills",
    start: [
      {
        slug: "career-change-quiz",
        why: "Ten questions that show which stage of a switch you're in.",
      },
      {
        slug: "how-long-does-a-career-change-take",
        why: "Timelines by training route, and how many months of savings to set aside before you switch.",
      },
      {
        slug: "should-i-quit-my-job",
        why: "Weigh your case for leaving against your readiness to leave well.",
      },
      {
        slug: "best-jobs-for-the-future",
        why: "Growth, pay and AI exposure side by side for the jobs worth moving into.",
      },
      {
        slug: "severance-calculator",
        why: "If the change wasn't your choice, start with what you're owed.",
      },
    ],
    sections: [
      {
        h2: "How to change careers in five low-risk steps",
        body: [
          "The safest way to change careers is a series of small experiments, each cheap to undo, so you learn whether you like the new work before you give up a paycheck. In order:",
        ],
        bullets: [
          "Pick one target role and read ten real job postings for it.",
          "Talk to three people who do the job now.",
          "Try the work: a course with real assignments, a volunteer project or a paid gig.",
          "Count the cost: training, any pay cut and how many months of savings you have.",
          "Switch in steps: an internal move, a hybrid role or freelance work before a full jump.",
        ],
      },
      {
        h2: "How long does a career change take?",
        body: [
          "A career change that needs no new training takes about three to four months, job search included, while one that needs a new degree takes a year or more before the search even starts, by Human Lantern's [career change timeline](/blog/careers/how-long-does-a-career-change-take).",
          "The search is the part people underestimate. In November 2026 the median unemployed American had been looking for [12.2 weeks](https://fred.stlouisfed.org/series/UEMPMED), and long searches pulled the average up to [27.4 weeks](https://fred.stlouisfed.org/series/UEMPMEAN). That gap is the reason to keep your paycheck until the new career is paying.",
        ],
      },
      {
        h2: "Is it too late to change careers at 30, 40 or 50?",
        body: [
          "No age is too late to change careers, but the approach shifts as your obligations and experience grow. In BLS's long-running [survey of Americans born 1957 to 1964](https://www.bls.gov/news.release/nlsoy.nr0.htm), people held an average of 2.9 jobs between 35 and 44 and 2.2 between 45 and 54, and anyone born in 1960 or later reaches Social Security's [full retirement age at 67](https://www.ssa.gov/benefits/retirement/planner/agereduction.html), which leaves a 40-year-old about 27 working years.",
          "In your 30s, a new degree or apprenticeship still has decades to pay back. After 40, the federal ADEA protects you from [age discrimination](https://www.eeoc.gov/age-discrimination), and experience and a network become your strongest assets. The guides to [career change at 30](/blog/careers/career-change-at-30), [at 40](/blog/careers/career-change-at-40) and [at 50](/blog/careers/career-change-at-50) cover each stage.",
        ],
      },
      {
        h2: "Should you switch careers because of AI?",
        body: [
          "Switch because of evidence about your own tasks, not headlines, because most highly exposed occupations are still growing. In the Human Lantern AI Exposure Index 2026, 263 of the 362 occupations rated high or very high are projected by BLS to add jobs by 2035; a switch makes most sense when your occupation is both highly exposed and shrinking, as the guide on whether to [change careers because of AI](/blog/careers/change-careers-because-of-ai) sets out.",
          "When you do move, the pay case is real but modest. Median pay growth for job switchers ran about 1.3 percentage points ahead of stayers' in the [Atlanta Fed's Wage Growth Tracker](https://www.atlantafed.org/research-and-data/data/wage-growth-tracker) for September 2026, so choose a switch for the work and its outlook, not for a quick raise.",
        ],
      },
      {
        h2: "Which jobs are worth switching into in 2026?",
        body: [
          "The best jobs to switch into combine strong projected growth with low AI exposure, and most of them are hands-on or clinical. Physical therapist assistants, projected to grow 23.0% to 2035, score 22 out of 100 on the Human Lantern AI Exposure Index 2026, and physician assistants pair 21.1% growth with a $135,880 median wage, while information security analysts also grow 21% but score 88. Growth figures are from BLS's [fastest-growing occupations](https://www.bls.gov/ooh/fastest-growing.htm).",
          "A long retraining isn't always needed. Human Lantern's list of [careers you can train for in under a year](/blog/careers/careers-you-can-train-for-in-a-year) found community college programs for HVAC, truck driving, dental assisting, phlebotomy and sterile processing listed at $1,850 to $3,025, and the [best jobs for the future](/blog/careers/best-jobs-for-the-future) compare more options.",
        ],
        block: {
          kind: "rows",
          socs: "31-2021,49-9081,29-1071,47-2111,29-1171,15-1212",
          title: "Growing career-change targets on the Human Lantern AI Exposure Index 2026",
        },
      },
      {
        h2: "Changing careers after a layoff",
        body: [
          "After a layoff, settle the money first (severance, health coverage and unemployment benefits) and choose a direction once those deadlines are handled. Layoffs are on employers' minds: in LHH's 2027 [severance benchmark study](https://www.lhh.com/en-us/insights/how-much-severance-should-companies-pay), 69% of US organizations expected layoffs or reductions in the next 12 months, up from 36% in its 2024 study.",
          "Health coverage has hard deadlines. COBRA can keep your employer's plan at [up to 102% of its cost](https://www.dol.gov/agencies/ebsa/about-ebsa/our-activities/resource-center/publications/workers-guide-health-benefits-cobra), and you have 60 days after losing job-based coverage to pick a Marketplace plan instead. The [severance calculator](/blog/careers/severance-calculator) estimates what you may be owed, and the guide to [what to do when you get laid off](/blog/careers/what-to-do-when-you-get-laid-off) puts the rest in order.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I change careers?",
        a: "Pick one target role, talk to people who do it, try the work in a small way, check your finances and switch in steps, such as an internal move or freelance work, before making a full jump.",
      },
      {
        q: "What is the best age to change careers?",
        a: "There isn't one. People change jobs throughout their working lives; the approach changes with age, from building skills fast in your 20s and 30s to leading with experience and your network in your 40s and 50s.",
      },
      {
        q: "How do I change careers with no experience?",
        a: "Build small pieces of proof in the new field (a project, a certificate with real assignments, volunteer work) and translate your existing experience into the new field's language on your résumé.",
      },
      {
        q: "Is a career change worth it financially?",
        a: "It can be, especially if you move into a growing field, but plan for a possible pay dip at first. Check training costs against the likely pay difference, and keep at least six months of essential costs saved before you switch.",
      },
      {
        q: "Should I change careers after being laid off?",
        a: "It can be a good moment to rethink, but deal with severance, health coverage and unemployment benefits first. Forced moves often cost pay, since fewer than half of displaced workers back in full-time jobs earn what they did before, so test a new field before you commit to retraining.",
      },
    ],
  },

  "job-search": {
    question: "What job search strategies work in 2026?",
    title: "Job Search Tips 2026: What Works When AI Floods Openings | Human Lantern",
    description:
      "Job search tips for 2026 with evidence: résumés that survive software, referrals, cover letters, thank-you emails, negotiation and honest AI use.",
    answer:
      "The job search strategies that work now are fewer, sharper applications backed by proof and people. Applications through LinkedIn jumped 45% in a year to about 11,000 a minute, so mass-applying gets lost. Human Lantern's evidence table shows referred candidates were 6% of applicants but 29% of hires at one US company, and tailored cover letters got 53% more callbacks than none.",
    takeaways: [
      "Résumé software is a real filter: 88% of executives in a Harvard Business School survey agreed qualified people get screened out for not matching exact criteria.",
      "A thank-you note still sways decisions: 68% of recruiters and hiring managers told TopResume it affects their choice, and 16% had dismissed a candidate for not sending one (2017).",
      "Asking for a referral is one of the best-evidenced job search tactics, and Human Lantern's referral request generator offers 14 ready messages for friends, former colleagues and strangers.",
    ],
    basis: "Based on Human Lantern's table of five hiring studies, recruiter surveys and BLS job-search data for November 2026",
    method:
      "Human Lantern compiled the strongest single study it could find for each tactic: Brown, Setren and Topa (IZA DP 8175) on referrals, ResumeGo's 2019–20 cover letter experiment, NBER working papers w30886 and w18917 on résumé writing and rated work, and Accountemps (2017) on thank-you notes. Context comes from Semafor's 2025 report on LinkedIn applications, Harvard Business School and Accenture's Hidden Workers study, TopResume (2017), Greenhouse's November 2026 employer survey and Huntr's Q3 2026 job-search data. Job-search duration is BLS Current Population Survey data for November 2026 via FRED, checked on December 12, 2026.",
    updatedAt: "2026-12-12",
    prev: "skills",
    next: "working-with-ai",
    start: [
      {
        slug: "how-to-get-a-job-with-no-experience",
        why: "What the 2026 data says about entry-level hiring, and the moves that still work.",
      },
      {
        slug: "chatgpt-resume",
        why: "Résumé prompts that polish your real experience without inventing any.",
      },
      {
        slug: "how-to-ask-for-a-referral",
        why: "Messages that get a yes from friends, ex-colleagues and strangers.",
      },
      {
        slug: "salary-negotiation-email",
        why: "Got the offer? Ask for more, politely and once.",
      },
    ],
    sections: [
      {
        h2: "Job search tips that actually move the needle",
        body: [
          "Send fewer applications and make each one count: tailor it to the ad, attach one piece of proof and ask one insider for advice. Recruiters say they are [swamped with AI-generated applications](https://www.semafor.com/article/06/24/2025/recruiters-swamped-with-ai-generated-job-applications), so a generic application now competes with a flood of near-identical ones. Four habits make yours stand out:",
        ],
        bullets: [
          "Apply to fewer roles, each tailored to the ad's own words.",
          "Link one piece of proof: a project, a portfolio or a short case study.",
          "Ask one person inside the company for advice or a referral.",
          "Send a [thank-you email](/blog/job-search/thank-you-email-after-interview) within 24 hours of every interview.",
        ],
      },
      {
        h2: "Which job search tactics have evidence behind them?",
        body: [
          "Referrals, tailored applications, visible proof and thank-you notes all have measured effects in published research, and Human Lantern compiled the strongest single study for each. Mass-applying has the opposite record: in [Huntr's Q3 2026 data](https://huntr.co/research/job-search-trends-q3-2026), users who logged more than 100 applications got interviews on 2.4% of them, against 8.0% for those who logged 11 to 20.",
        ],
        block: {
          kind: "table",
          caption: "Job search tactics and the evidence behind them (compiled by Human Lantern)",
          head: ["Tactic", "What the study found", "Source"],
          rows: [
            [
              "Ask for a referral",
              "Referred candidates were 6% of applicants but 29% of hires at one US company",
              "[Brown, Setren & Topa (IZA)](https://repec.iza.org/dp8175.pdf)",
            ],
            ["Tailor the cover letter", "53% more callbacks than no letter across 7,287 applications", "[ResumeGo](https://www.resumego.net/research/cover-letters/)"],
            ["Polish the résumé's writing", "8% more hires among nearly half a million jobseekers offered writing help", "[NBER w30886](https://www.nber.org/papers/w30886)"],
            [
              "Show one piece of rated work",
              "A beginner's chance of more work within two months rose from 12% to 30%",
              "[Pallais (NBER w18917)](https://www.nber.org/papers/w18917)",
            ],
            [
              "Send a thank-you email",
              "80% of HR managers take it into account; only 24% of applicants sent one",
              "[Accountemps, 2017](https://press.roberthalf.com/2017-11-20-Thank-You-Notes-Can-Tip-Scale-in-Job-Candidates-Favor-Yet-Few-Write-Them)",
            ],
          ],
        },
      },
      {
        h2: "Does a cover letter still matter?",
        body: [
          "A cover letter still matters when it is written for the specific job: in [ResumeGo's survey of 236 hiring professionals](https://www.resumego.net/research/cover-letters/), 81% valued tailored cover letters significantly more than generic ones. A letter that only repeats your résumé adds little, and the [career change cover letter](/blog/job-search/career-change-cover-letter) templates show how to explain a switch in a few lines.",
        ],
      },
      {
        h2: "How to use AI in your job search without hurting your chances",
        body: [
          "Use AI to polish and tailor real experience, never to invent it, and read every line before it goes out. Employers are wary of applications that look machine-made: in a November 2026 [Greenhouse survey](https://www.greenhouse.com/newsroom/nine-in-ten-employers-believe-theyve-turned-away-real-candidates-as-ai-floods-job-applications), 90% of US employers said they believe they have turned away real candidates because applications seemed fake or AI-generated.",
          "Screening software adds a second hurdle. Harvard Business School's [Hidden Workers research](https://www.hbs.edu/managing-the-future-of-work/research/Pages/hidden-workers-untapped-talent.aspx) found most executives agreeing that their hiring systems screen out qualified people who miss exact criteria, so mirror the ad's own words wherever they truly describe you. Auto-apply bots push the wrong way, and [Human Lantern's look at AI auto-apply tools](/blog/job-search/ai-auto-apply-tools) explains why free autofill with a human check is the safer choice.",
        ],
      },
      {
        h2: "How long does a job search take in 2026?",
        body: [
          "A typical job search in 2026 takes about three months, and many take far longer: in November 2026 the median unemployed American had been looking for [12.2 weeks](https://fred.stlouisfed.org/series/UEMPMED). Long searches are common, with [28.0% of unemployed people](https://fred.stlouisfed.org/series/LNS13025703) out of work for six months or more, which pulled the average to 27.4 weeks.",
          "Job seekers who succeed take a while too: Huntr users who landed a first offer in Q3 2026 had searched for a median of 102 days. Plan your money for the long version with the [savings runway calculator](/blog/money/how-long-will-my-savings-last).",
        ],
      },
    ],
    faq: [
      {
        q: "What are the best job search tips?",
        a: "Apply to fewer jobs and tailor each application, link a work sample, ask for referrals, prepare for structured interview questions and send a thank-you email within 24 hours.",
      },
      {
        q: "What job search strategies work best?",
        a: "Referrals and tailored applications. Referred candidates are hired at far higher rates than their share of applicants, and tailored cover letters get more callbacks than generic ones or none.",
      },
      {
        q: "Should I use AI for my job search?",
        a: "Yes, to polish real experience, prepare for interviews and tailor applications. Never let it invent numbers, skills or titles, and check every line before you send it.",
      },
      {
        q: "How do I ask for a referral?",
        a: "Message someone you know at the company, name the role, include the job link and say in two lines why you fit. Former colleagues and acquaintances work well, and it is fine to ask for advice first and a referral second.",
      },
      {
        q: "Should I send a thank-you email after an interview?",
        a: "Yes, within 24 hours. In an Accountemps survey of HR managers, 94% called email an appropriate way to say thank you, yet only 24% of applicants sent any thank-you at all.",
      },
    ],
  },

  skills: {
    question: "What skills should I learn in the age of AI?",
    title: "Skills to Learn in 2026: AI and Human Skills That Last | Human Lantern",
    description:
      "Which skills to learn now: AI skills employers want, human skills AI makes more valuable, transferable skills for career changers and how to finish learning.",
    answer:
      "The skills worth learning now pair AI fluency with what AI does poorly: judgment, clear communication, working with people and deep knowledge of a field. The WEF's Future of Jobs Report 2027 ranks AI literacy first among core skills, yet seven of its top 10 core skills are non-technical. In the Human Lantern AI Exposure Index 2026, 62.2% of US jobs are in occupations where real AI use already covers at least one task.",
    takeaways: [
      "Skills are shifting quickly: employers in the WEF's 2027 survey expect 40% of workers' core skills to change within five years, and say 64 of every 100 workers will need training by 2032.",
      "Entry-level demand for AI skills jumped in 2026: by spring, employers told NACE that more than a third of entry-level jobs require AI skills, nearly triple the share six months earlier.",
      "The AI skill worth learning first is the one your own work uses every week, and Human Lantern's 2-minute AI skills check rates 10 practical skills to show which one to build next.",
    ],
    basis: "Based on the WEF Future of Jobs Report 2027, 2026 employer surveys and the Human Lantern AI Exposure Index 2026",
    method:
      "Human Lantern compiled the skill signals from the WEF Future of Jobs Report 2027 (published December 3, 2026; a survey of more than 1,500 employers in 55 economies), the Gallup and Lumina What Employers Value study (December 2026), NACE's spring 2026 survey, ManpowerGroup's 2026 Talent Shortage Survey, the Microsoft and LinkedIn 2024 Work Trend Index, PwC's 2026 AI Jobs Barometer, NACE's Job Outlook 2025, Deming (NBER, 2017) and Reich and Ruipérez-Valiente (Science, 2019). Task figures come from the Human Lantern AI Exposure Index 2026 (built December 8, 2026), which joins Anthropic's 2026 Claude usage data to O*NET task lists for 756 occupations. The WEF figures were moved from the 2025 to the 2027 edition on December 12, 2026.",
    updatedAt: "2026-12-12",
    prev: "careers",
    next: "job-search",
    start: [
      {
        slug: "ai-skills",
        why: "Rate yourself on 10 practical AI skills and find the one to build next.",
      },
      {
        slug: "future-proof-your-career-ai",
        why: "How to stay valuable as AI takes over tasks: use it well, combine skills and stay close to growing demand.",
      },
      {
        slug: "transferable-skills",
        why: "Turn the experience you already have into résumé lines for a new field.",
      },
    ],
    sections: [
      {
        h2: "Which skills should you learn in 2026?",
        body: [
          "Learn one AI skill and one human skill side by side, because employers now rank both near the top of their wish lists. AI literacy and “AI, automation and data application” come first and second among core skills in the [WEF Future of Jobs Report 2027](https://reports.weforum.org/docs/WEF_Future_of_Jobs_Report_2027.pdf), but resilience, analytical thinking, creativity, collaboration, curiosity and leadership fill most of the rest of its top 10.",
          "Waiting for an employer to train you is a gamble: the same employers expect 14 of every 100 workers to miss out on the training they need by 2032. A balanced plan covers four areas:",
        ],
        bullets: [
          "AI fluency: briefing, checking and building workflows.",
          "Analytical thinking: reading data and spotting what's wrong.",
          "Writing and speaking so people act.",
          "Deep knowledge of one field, plus enough range to connect it to others.",
        ],
      },
      {
        h2: "What AI skills do employers want?",
        body: [
          "Employers mostly want everyday AI fluency, such as briefing a tool well and checking its output, and they still rate communication far higher. In ManpowerGroup's [2026 Talent Shortage Survey](https://www.manpowergroup.com/news-releases/news/global-talent-shortage-reaches-turning-point-as-ai-skills-claim-top-spot) of 39,063 employers, AI literacy (19%) tied with engineering as the hardest skill to find, behind only building AI models and applications (20%).",
          "Entry-level demand is climbing quickly, [according to NACE](https://naceweb.org/job-market/trends-and-predictions/demand-for-ai-skills-in-entry-level-jobs-nearly-triples-since-fall-2025), and it varies by industry: in the [Gallup and Lumina study](https://news.gallup.com/poll/716915/changing-hiring-human-skills-valued.aspx) of 2,500 US employers, information-sector employers were twice as likely as education and health employers to call AI tool use very important (46% against 23%). Proof you can show counts for more than a certificate, as the guide on whether [employers care about AI certificates](/blog/skills/do-employers-care-about-ai-certificates) explains.",
        ],
        block: {
          kind: "table",
          caption: "Skill signals from employers and researchers (compiled by Human Lantern)",
          head: ["Skill or signal", "Finding", "Source"],
          rows: [
            [
              "AI literacy",
              "Ranks first among core skills for 2027; 82% of employers expect its use to grow by 2032",
              "[WEF Future of Jobs 2027](https://reports.weforum.org/docs/WEF_Future_of_Jobs_Report_2027.pdf)",
            ],
            ["Non-technical skills", "Seven of the 10 leading core skills, including resilience and analytical thinking", "WEF Future of Jobs 2027"],
            [
              "Communication and AI tools",
              "Very important to 83% of 2,500 US employers; using AI tools to 30%, last of eight skills",
              "[Gallup and Lumina, 2026](https://news.gallup.com/poll/716915/changing-hiring-human-skills-valued.aspx)",
            ],
            [
              "AI skills in hiring",
              "66% of leaders would not hire someone without them",
              "[Microsoft and LinkedIn, 2024](https://www.microsoft.com/en-us/worklab/work-trend-index/ai-at-work-is-here-now-comes-the-hard-part)",
            ],
            [
              "Empathy, judgement, creativity",
              "New tasks in AI-exposed jobs are 2.5 times more likely to rely on them",
              "[PwC AI Jobs Barometer 2026](https://www.pwc.com/gx/en/services/ai/ai-jobs-barometer.html)",
            ],
            [
              "Finishing a course",
              "3.13% of edX participants finished in 2017–18; 46% of paying certificate learners did",
              "[Science, 2019](https://doi.org/10.1126/science.aav7958)",
            ],
          ],
        },
      },
      {
        h2: "Human skills AI can't replace",
        body: [
          "The human skills AI can't replace are the ones built on trust and judgment: persuading and caring for people, making calls under uncertainty and answering for the result. Their value has grown for decades: in Deming's study of the US labor market, jobs needing high levels of [social interaction](https://www.nber.org/papers/w21473) grew by nearly 12 percentage points as a share of employment from 1980 to 2012, while math-heavy jobs with little social content shrank.",
          "AI is pushing in the same direction. [PwC found](https://www.pwc.com/gx/en/services/ai/ai-jobs-barometer.html) that the new tasks being added to AI-exposed jobs lean on empathy, judgement and creativity, and the WEF names curiosity, lifelong learning, creative thinking and analytical thinking as the skills that do most to open paths out of declining work.",
        ],
      },
      {
        h2: "How many jobs already involve AI?",
        body: [
          "About three in five US jobs now include at least one task people use AI for, but in very few jobs does AI touch most of the work. In the Human Lantern AI Exposure Index 2026, only 9.2% of the 16,644 O*NET tasks show up in [Anthropic's 2026 Claude usage data](https://www.anthropic.com/research/labor-market-impacts), 97 occupations have a quarter or more of their tasks in use, and just 3 have half or more.",
          "The pattern favors learning AI inside your own field over treating it as a separate career: the gains go to people who know the work well enough to check what AI hands back.",
        ],
      },
      {
        h2: "Transferable skills for a career change",
        body: [
          "Transferable skills are the abilities you carry from one job to the next, such as solving problems, explaining things and organizing work, and they are what a career changer leads with. In NACE's Job Outlook 2025, nearly 90% of employers said they look for evidence of [problem-solving on résumés](https://www.naceweb.org/talent-acquisition/candidate-selection/what-are-employers-looking-for-when-reviewing-college-students-resumes) and nearly 80% for teamwork, and the [transferable skills finder](/blog/skills/transferable-skills) turns your experience into that language.",
        ],
      },
      {
        h2: "How to learn a new skill and actually finish",
        body: [
          "Learn by making something real in short, regular sessions, because courses on their own rarely stick. Across six years of MIT and Harvard courses on edX, [fewer than one participant in 30](https://doi.org/10.1126/science.aav7958) finished in 2017–18, though nearly half of those who paid for a certificate did, so a deadline, some money at stake or a project you care about makes the difference.",
          "Learning AI basics needn't cost much: Human Lantern's guide to [free AI courses for work](/blog/skills/free-ai-courses-for-work) lists six free courses from Microsoft, Google, OpenAI, Anthropic, IBM and the University of Helsinki, from 42 minutes to about 48 hours long.",
        ],
      },
    ],
    faq: [
      {
        q: "What skills should I learn?",
        a: "Combine AI fluency (writing clear briefs, checking output, building workflows) with skills AI does poorly: analytical thinking, clear writing and speaking, working with people and deep knowledge of your field.",
      },
      {
        q: "What are the most in-demand skills?",
        a: "In the World Economic Forum's Future of Jobs Report 2027, AI literacy leads the fastest-growing skills, with 82% of employers expecting to use it more by 2032, while resilience, analytical thinking, creativity and collaboration are among the core skills employers rank highest.",
      },
      {
        q: "What skills can AI not replace?",
        a: "Skills built on trust, judgment and physical presence: persuading, teaching and caring for people, leading a team, making decisions you answer for and hands-on work in unpredictable places. AI can support these, but people still expect a person to own them.",
      },
      {
        q: "How long does it take to learn a new skill?",
        a: "Basic competence often takes weeks of regular practice; real proficiency takes months. Short daily sessions and a real project you finish matter more than the total hours you plan.",
      },
    ],
  },

  "working-with-ai": {
    question: "How should I use AI at work?",
    title: "AI in the Workplace 2026: How to Use AI at Work Safely | Human Lantern",
    description: "AI in the workplace in 2026: how people use AI at work, prompts for weekly tasks, what never to paste into a chatbot, and the risks of trusting it too much.",
    answer:
      "Use AI at work on tasks it handles well and you can check, inside your company's approved tools. About half of US employees have used AI at work, but only 30% use it a few times a week or more, in Gallup's May 2026 data. In the Human Lantern AI Exposure Index 2026, only 9.2% of O*NET work tasks appear in real Claude use so far.",
    takeaways: [
      "Many workers bring their own AI: 78% of AI users at work used tools they brought themselves in Microsoft and LinkedIn's 2024 Work Trend Index, outside any setup their employer controls.",
      "AI raises output on suitable tasks and lowers it on the wrong ones: consultants using GPT-4 finished 12.2% more tasks and worked 25.1% faster within its abilities, but were 19% less likely to be right on a task just beyond them (HBS and BCG).",
      "What you paste is the risk you control most directly, and Human Lantern's paste safety check runs 12 checks for ID numbers, keys, account details and personal data before text reaches a chatbot.",
    ],
    basis: "Based on Gallup's May 2026 AI indicator, the Fed's 2025 survey, HBS–BCG research and Human Lantern task data",
    method:
      "Human Lantern compiled the usage figures from Gallup's AI indicator (US employees, May 2026), the Federal Reserve's Survey of Household Economics and Decisionmaking for 2025 and the Microsoft and LinkedIn 2024 Work Trend Index; the accuracy evidence is Dell'Acqua and colleagues' Harvard Business School and BCG experiment with 758 consultants. Data-handling rules come from OpenAI's help pages on data controls and accuracy, read on November 2, 2026, and the Samsung example from CNBC's 2023 report. The task share comes from the Human Lantern AI Exposure Index 2026 (built December 8, 2026), which matches 16,644 O*NET tasks to real Claude use in Anthropic's 2026 labor market study.",
    updatedAt: "2026-12-12",
    prev: "job-search",
    next: "money",
    start: [
      {
        slug: "how-to-use-ai-at-work",
        why: "Copy-ready prompts for the email, meetings and documents you handle every week.",
      },
      {
        slug: "is-chatgpt-safe",
        why: "Scan text for sensitive details before you paste it into a chatbot.",
      },
      {
        slug: "ai-tools-worth-paying-for",
        why: "Paying for AI yourself? Which one subscription covers most work, and when free tiers are enough.",
      },
    ],
    sections: [
      {
        h2: "How is AI used in the workplace?",
        body: [
          "At work, people mostly use AI to draft and edit text, summarize documents and meetings and analyze data, and some industries use it far more than others. In Gallup's May 2026 data, [daily use reached 42%](https://www.gallup.com/699797/indicator-artificial-intelligence.aspx) of employees in technology and 27% in finance, against 9% to 15% in most other industries.",
          "People who use it mostly like it. In the Federal Reserve's survey of 2025, one in four workers had used generative AI for their job in the prior month, and among them [81% said it saves time](https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-employment-and-job-quality.htm), 52% said it improved quality and 55% said it let them do new tasks. Copy-ready [prompts for everyday work](/blog/working-with-ai/how-to-use-ai-at-work) cover the email, meetings and documents most people start with.",
        ],
      },
      {
        h2: "How common is AI at work in 2026?",
        body: [
          "AI at work is common but shallow in 2026: most US employees have tried it, a minority use it weekly, and real use covers a small share of work tasks. Human Lantern compiled the main measures from Gallup and its own Index, which matches O*NET tasks to real Claude use in [Anthropic's 2026 labor market study](https://www.anthropic.com/research/labor-market-impacts).",
        ],
        block: {
          kind: "table",
          caption: "AI at work in numbers, 2026 (compiled by Human Lantern)",
          head: ["Measure", "Figure", "Source"],
          rows: [
            ["US employees using AI at work at least a few times a year", "52%", "[Gallup, May 2026](https://www.gallup.com/699797/indicator-artificial-intelligence.aspx)"],
            ["Using it a few times a week or more", "30%", "Gallup, May 2026"],
            ["Using it daily", "15%", "Gallup, May 2026"],
            ["Employees whose organization has communicated a clear AI plan", "25%", "Gallup, May 2026"],
            ["Employees in organizations using AI who say it improved their productivity", "65%", "Gallup, May 2026"],
            ["O*NET work tasks seen in real Claude use", "9.2% (1,535 of 16,644)", "Human Lantern AI Exposure Index 2026"],
          ],
        },
      },
      {
        h2: "Is it safe to use ChatGPT at work?",
        body: [
          "Using ChatGPT at work is safe for non-confidential tasks your employer allows, but a personal account is the wrong place for company or customer data. On personal Free, Plus and Pro accounts, OpenAI says [data sharing is enabled by default](https://help.openai.com/en/articles/7730893-data-controls-faq), while it does not train on Business, Enterprise or Edu workspace content by default.",
          "Employers have reacted to slips before: in 2023 Samsung [temporarily restricted generative AI tools](https://www.cnbc.com/2023/05/02/samsung-bans-use-of-ai-like-chatgpt-for-staff-after-misuse-of-chatbot.html) on company computers after staff misuse. Four habits keep you on the safe side:",
        ],
        bullets: [
          "Use your company's approved tool for anything confidential.",
          "Strip names, figures and client details before pasting into a personal account.",
          "Check every fact, number and quote before it leaves your desk.",
          "Say where AI helped and how you checked it.",
        ],
      },
      {
        h2: "The risks of relying on AI at work",
        body: [
          "The biggest risk of relying on AI at work is a confident wrong answer on a hard task, because AI can sound just as sure when it is wrong, as [OpenAI itself warns](https://help.openai.com/en/articles/8313428-does-chatgpt-tell-the-truth). In the [Harvard Business School and BCG experiment](https://www.hbs.edu/faculty/Pages/item.aspx?num=64700), consultants given GPT-4 for a task chosen to sit just outside its abilities did worse than those working without it.",
          "Most people are also improvising, since only a quarter of US employees say their employer has a clear AI plan. Until yours does, treat AI's output as a first draft you are responsible for, and do the hardest parts of the work yourself now and then so the skill stays yours.",
        ],
      },
    ],
    faq: [
      {
        q: "How is AI used in the workplace?",
        a: "Most often for drafting and editing text, summarising documents and meetings, analysing data and writing code. As of May 2026, 15% of US employees used AI daily in their role and 30% a few times a week or more.",
      },
      {
        q: "Is it safe to use ChatGPT at work?",
        a: "For non-confidential work your employer allows, generally yes. Keep company, client and personal data out of personal accounts, use your employer's approved workspace for sensitive material, and check facts before you use the output.",
      },
      {
        q: "What are the risks of AI at work?",
        a: "Confident but wrong answers, especially on complex tasks; confidential or personal data pasted into unapproved tools; and over-reliance that erodes your own skills. Approved tools, careful checking and clear rules reduce all three.",
      },
      {
        q: "Will using AI at work make me worse at my job?",
        a: "It can if you hand over your thinking. Use it to go faster on work you understand, check what it produces, and keep doing the hard parts yourself often enough to stay sharp.",
      },
      {
        q: "What are good AI prompts for work tasks?",
        a: "Good work prompts give AI a role, the material, the audience and the format you want, then ask it to say what it is unsure of. Start with routine tasks you can check quickly, such as drafting emails, summarizing notes or turning bullet points into a first draft.",
      },
    ],
  },

  "side-income": {
    question: "How can I make extra money?",
    title: "How to Make Extra Money in 2026: Side Hustles Without Scams | Human Lantern",
    description: "How to make extra money with skills you already have: side hustle ideas that survive a bad year, freelance pricing, AI money reality checks and scam red flags.",
    answer:
      "The surest way to make extra money is to sell a skill you already have to people you can reach, and use AI to deliver it faster. About 9 million Americans held more than one job in September 2026. On the Human Lantern AI Exposure Index 2026, repair work scores 25 out of 100 while bookkeeping clerks score 86, so hands-on services face the least AI pressure.",
    takeaways: [
      "Bulk AI content is a crowded bet: after ChatGPT launched, writing freelancers on Upwork saw earnings fall 5.2% relative to less exposed fields, in a study published in Organization Science.",
      "Side income is taxed sooner than many people expect: self-employment tax of 15.3% applies once net earnings reach $400 a year, so set aside a quarter to a third of what you make.",
      "The first test of any side-income idea is who will pay for it, and Human Lantern's 10-question AI money reality check scores an idea as a real business, a test worth running or a scheme to walk away from.",
    ],
    basis: "Based on BLS multiple-jobholder data, an Upwork study, FTC and IRS rules and the Human Lantern AI Exposure Index 2026",
    method:
      "Multiple-jobholding figures are BLS Current Population Survey data for September 2026 via FRED, and income swings come from the Federal Reserve's Survey of Household Economics and Decisionmaking for 2025. Freelance earnings come from Hui, Reshef and Zhou (Organization Science, 2024), scheme losses from the FTC's Operation AI Comply announcement (September 2024), tax thresholds from the IRS and employer costs from BLS Employer Costs for Employee Compensation (June 2026). Exposure scores and growth come from the Human Lantern AI Exposure Index 2026 (built December 8, 2026, with BLS Employment Projections 2025–35); a score rates an occupation's tasks, not the trust a side client pays for.",
    updatedAt: "2026-12-12",
    prev: "money",
    next: "clear-head",
    start: [
      {
        slug: "second-income-ideas",
        why: "Ideas compared on startup cost, speed and how they hold up in a bad year.",
      },
      {
        slug: "how-to-make-money-with-ai",
        why: "A 10-question reality check on your AI money idea.",
      },
      {
        slug: "freelance-rate-calculator",
        why: "Set a rate that covers tax, costs and unpaid hours.",
      },
      {
        slug: "how-much-to-charge-for-logo-design",
        why: "The same pricing logic, applied to a logo project.",
      },
    ],
    sections: [
      {
        h2: "Side hustle ideas that hold up in 2026",
        body: [
          "The side hustles that hold up cost little to start and sell something people need even when money is tight: tutoring, bookkeeping, repairs, care and freelance work in your own field. You would be in large company, since [5.5% of employed Americans](https://fred.stlouisfed.org/series/LNS12026620) held more than one job in September 2026.",
          "Expect uneven months, especially at first. In the Federal Reserve's 2025 survey, [58% of self-employed people](https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-income-and-expenses.htm) said their income varied from month to month, against 28% of employees, so start while you still have a paycheck. The [second income ideas](/blog/side-income/second-income-ideas) compare options on startup cost, speed and how they hold up in a bad year.",
        ],
      },
      {
        h2: "Which side hustles can AI not replace?",
        body: [
          "Hands-on and care services are the side hustles AI is least likely to replace, while writing and bookkeeping face the most pressure. On the Human Lantern AI Exposure Index 2026, animal caretakers score 49 out of 100 and [BLS projects](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) their jobs to grow 12.1% by 2035, while tutors score 85 and writers and authors 96.",
          "The scores rate each occupation's tasks, and a side client also pays for trust, reliability and someone who turns up. A tutor a family already knows, or a writer with a real niche, can still win work on that trust.",
        ],
        block: {
          kind: "rows",
          socs: "49-9071,39-2021,39-9011,25-3021,25-3041,43-3031,27-3043",
          title: "Side-income work on the Human Lantern AI Exposure Index 2026",
        },
      },
      {
        h2: "How much should you charge for freelance work?",
        body: [
          "Charge enough to cover self-employment tax, your own costs and the unpaid hours spent finding clients, which puts a fair freelance rate well above an employee's hourly wage. Employers pay for more than wages: in June 2026, benefits made up [30% of private employers' costs](https://www.bls.gov/news.release/ecec.nr0.htm) per hour worked, $14.07 of $46.89, and a freelancer has to cover that alone.",
          "The [freelance rate calculator](/blog/side-income/freelance-rate-calculator) turns your take-home goal, business costs and billable hours into a minimum hourly rate, and the [logo pricing guide](/blog/side-income/how-much-to-charge-for-logo-design) applies the same logic to a single project.",
        ],
      },
      {
        h2: "How to make extra money without getting scammed",
        body: [
          "A real side hustle has customers before it has costs, so treat any offer that asks you to pay first as a warning sign. In its 2024 [Operation AI Comply](https://www.ftc.gov/news-events/news/press-releases/2024/09/ftc-announces-crackdown-deceptive-ai-claims-schemes), the FTC alleged that one AI store scheme, Ascend Ecom, cost consumers at least $25 million.",
          "Promised monthly income and “done-for-you” stores are the common thread. Human Lantern's review of FTC records found [seven AI-themed money-making offers](/blog/side-income/make-money-with-ai-course-scam) the agency has sued since 2023, and a fairly priced course that teaches a named skill is a different thing from one sold on an income promise.",
        ],
      },
    ],
    faq: [
      {
        q: "How can I make extra money?",
        a: "Sell a skill you already have, such as tutoring, bookkeeping, repairs, care or freelance work in your field, to people you can reach directly. Start with one paying customer and grow from referrals.",
      },
      {
        q: "What are the best side hustle ideas?",
        a: "Ones that cost little to start, pay within weeks and survive a downturn: freelance work in your field, tutoring, bookkeeping for small businesses, home repairs, and pet, child or elder care.",
      },
      {
        q: "Do I have to pay tax on side hustle income?",
        a: "Yes. In the US, self-employment tax applies once net earnings reach $400 a year, and you generally need to make quarterly estimated payments if you expect to owe $1,000 or more.",
      },
      {
        q: "Are make-money-with-AI courses a scam?",
        a: "Not all of them, but a course sold on an income promise is the riskiest kind to pay for. Walk away from upfront fees for done-for-you stores, guaranteed or passive income claims and pressure to buy coaching before you have a single customer.",
      },
    ],
  },

  money: {
    question: "How do I build an emergency fund?",
    title: "Emergency Fund 2026: How Much to Save and How to Build It | Human Lantern",
    description: "How to build an emergency fund: how much to save, how long savings last if your paycheck stops and turning raises into runway. General education, not advice.",
    answer:
      "Build an emergency fund by setting a target of three to six months of essential costs, saving a first $1,000 and automating a transfer on every payday into a separate, insured account. Only 55% of US adults had three months of expenses saved in 2025. Human Lantern's calculator adds a month for each risk, such as a single income or dependents, up to eight.",
    takeaways: [
      "A surprise bill is the first test: 63% of US adults could cover a $400 expense with cash or its equivalent in the Federal Reserve's 2025 survey, leaving more than a third who could not.",
      "Freelancers need a bigger cushion: 58% of self-employed people said their income varied month to month in the same survey, against 28% of employees.",
      "Your target depends on your own income risks, not a rule of thumb, and Human Lantern's emergency fund calculator turns your essential costs into a dollar target and what to save each month to reach it in a year.",
    ],
    basis: "Based on Human Lantern's calculators, the Fed's 2025 survey, BLS via FRED, CFPB and IRS. General education, not advice",
    method:
      "Targets come from Human Lantern's emergency fund calculator (three months of essential costs, plus one month for each income risk and two for freelance or commission-only pay, up to eight) and its savings runway calculator (savings divided by the monthly gap between spending and any income). Savings and income figures are from the Federal Reserve's Survey of Household Economics and Decisionmaking for 2025, unemployment duration is BLS data for November 2026 via FRED, and the saving and withdrawal rules are from the CFPB and the IRS. This page is general education, not financial advice.",
    updatedAt: "2026-12-12",
    prev: "working-with-ai",
    next: "side-income",
    start: [
      {
        slug: "how-much-should-i-have-in-savings",
        why: "Your target in months and dollars, based on your situation.",
      },
      {
        slug: "how-long-will-my-savings-last",
        why: "How many months your money covers if your paycheck stops.",
      },
      {
        slug: "raise-calculator",
        why: "Turn your next raise into savings before it becomes spending.",
      },
    ],
    sections: [
      {
        h2: "How to build an emergency fund, step by step",
        body: [
          "Build an emergency fund in stages, starting small and automating the saving so it happens without a decision each month. The Consumer Financial Protection Bureau calls automatic recurring transfers [one of the easiest ways to save](https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/) and says even a small amount provides some security. The order that works:",
        ],
        bullets: [
          "Add up your essential monthly costs: housing, food, utilities, insurance, transport, minimum debt payments.",
          "Save a first $1,000, then one month of costs, then your full target.",
          "Set an automatic transfer on payday into a separate savings account.",
          "Send windfalls and part of every raise straight to it.",
        ],
      },
      {
        h2: "How much emergency fund do you need, 3 or 6 months?",
        body: [
          "Three months of essential costs suits many people with a steady salary and a second income in the household; six or more makes sense when your pay is less secure. Long job searches are the reason: in November 2026 the [average spell of unemployment](https://fred.stlouisfed.org/series/UEMPMEAN) had lasted 27.4 weeks, more than six months and twice what a three-month fund covers.",
          "Freelance and commission-only pay adds the most time, two months, because the income itself can stop without notice.",
        ],
        block: {
          kind: "table",
          caption: "Human Lantern emergency fund rule: months of essential costs",
          head: ["Your situation", "Add"],
          rows: [
            ["Starting point", "3 months"],
            ["You're the only income", "+1"],
            ["Partly variable pay", "+1"],
            ["Freelance, gig or commission-only", "+2"],
            ["Someone depends on your income", "+1"],
            ["Job searches in your field are slow", "+1"],
            ["Maximum", "8 months"],
          ],
        },
      },
      {
        h2: "How long will your savings last?",
        body: [
          "Divide your savings by the monthly gap between essential costs and any income you still have: $15,000 against $3,000 a month lasts 5 months, and a $500 side income stretches it to 6. Plan for the long case, since [28.0% of unemployed Americans](https://fred.stlouisfed.org/series/LNS13025703) in November 2026 had been looking for six months or more. The [savings runway calculator](/blog/money/how-long-will-my-savings-last) runs your own numbers, severance included.",
        ],
      },
      {
        h2: "Where should you keep an emergency fund?",
        body: [
          "Keep an emergency fund somewhere safe, separate and quick to reach, such as an insured savings account at a bank or credit union. Retirement accounts are a poor substitute, because withdrawals before age 59½ generally carry an [additional 10% tax](https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-tax-on-early-distributions) on top of income tax, and a separate account makes the money harder to spend by accident.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I build an emergency fund?",
        a: "Work out your essential monthly costs, aim for a first $1,000, then three to six months of those costs, and automate a transfer into a separate insured savings account every payday.",
      },
      {
        q: "How much should be in an emergency fund?",
        a: "Three to six months of essential expenses for most people; closer to six to eight if you're the only earner, have variable or freelance pay, support others or work in a field where job searches are slow.",
      },
      {
        q: "How long does it take to build an emergency fund?",
        a: "Divide your target by what you can save each month. Saving $500 a month toward an $11,000 target takes about 22 months; windfalls and raises shorten it.",
      },
      {
        q: "Where should I keep my emergency fund?",
        a: "In an insured savings account at a bank or credit union, separate from your everyday checking account so you aren't tempted to spend it. Avoid relying on retirement accounts, where early withdrawals usually cost an extra 10% tax.",
      },
    ],
  },

  "clear-head": {
    question: "How do I cope with job insecurity?",
    title: "Job Insecurity 2026: How to Cope When Work Feels Unsafe | Human Lantern",
    description: "Job insecurity and AI anxiety: why the fear feels so strong, what the evidence says, how to cope this week, burnout and imposter checks, and when to get help.",
    answer:
      "Job insecurity is the fear of losing your job or the value of your work, and it is rising: in 2026, 32% of US workers worried about losing their job within months, up from 26% a year earlier. What helps is turning the vague threat into specific information and one action. In the Human Lantern AI Exposure Index 2026, only 9.2% of work tasks appear in real AI use.",
    takeaways: [
      "AI rarely covers most of a job: only 3 of the 756 occupations in the Human Lantern AI Exposure Index 2026 have half or more of their listed tasks showing up in real Claude use.",
      "Worry that is constant, or that disturbs your sleep, work or relationships, is a reason to talk to a doctor or mental health professional; in a US crisis, call or text 988.",
      "A specific answer is easier to live with than a vague threat, and Human Lantern's AI risk check shows how much of your own week AI can already carry.",
    ],
    basis: "Based on the APA's Work in America 2026 survey, WHO guidance and the Human Lantern AI Exposure Index 2026",
    method:
      "Worry figures come from the American Psychological Association's Work in America 2026 survey (Harris Poll, 2,009 employed US adults, May 21 to June 1, 2026), with 2025 comparisons from the same series. Task figures come from the Human Lantern AI Exposure Index 2026 (built December 8, 2026), which joins Anthropic's 2026 Claude usage data to O*NET task lists for 756 occupations, and labor-market context from the Yale Budget Lab and the Stanford Digital Economy Lab. Burnout and impostor descriptions follow Maslach and Leiter (World Psychiatry, 2016) and Bravata and colleagues' 2020 systematic review, and health guidance follows the World Health Organization and the 988 Lifeline. This page is general information, not a diagnosis or a substitute for professional care.",
    updatedAt: "2026-12-12",
    prev: "side-income",
    next: "ai-and-jobs",
    start: [
      {
        slug: "ai-anxiety",
        why: "What the evidence says about AI and jobs, and a 7-day plan that helps.",
      },
      {
        slug: "burnout-quiz",
        why: "Burned out or just tired? Twelve questions on the three signs researchers measure.",
      },
      {
        slug: "imposter-syndrome-test",
        why: "A private check on how you see your own success.",
      },
    ],
    sections: [
      {
        h2: "Why job insecurity feels so strong right now",
        body: [
          "Job insecurity feels strong right now because the threat is vague, constant and partly about AI, which makes it hard to plan around. In the American Psychological Association's [2026 Work in America survey](https://www.apa.org/pubs/reports/work-in-america/2026), nearly half of US workers worried AI could make some or all of their job duties obsolete, and about two in three felt technological change helps employers more than workers.",
        ],
        block: {
          kind: "table",
          caption: "What US workers worry about, APA Work in America 2026",
          head: ["Worry, US workers", "2026", "2025"],
          rows: [
            ["AI could make some or all of my job duties obsolete", "48%", "—"],
            ["Technological change benefits employers more than workers", "64%", "52%"],
            ["I'll fall behind colleagues if I don't use AI", "37%", "30%"],
            ["I could lose my job in the next few weeks or months", "32%", "26%"],
          ],
        },
      },
      {
        h2: "Is the fear of losing your job to AI realistic?",
        body: [
          "The fear of losing your job to AI is understandable, but so far AI is changing tasks inside jobs much faster than it is removing whole jobs. Across the economy, Yale's Budget Lab found [no clear evidence of labor-market disruption](https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/?tab=current-update) from AI through September 2026, and in the typical US job only about one listed task in 18 shows up in [Anthropic's 2026 Claude usage data](https://www.anthropic.com/research/labor-market-impacts), by Human Lantern's count.",
          "None of this means nothing will change. [Hiring of young workers](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/) into the most exposed office jobs has slowed, and some tasks in your week may move to software. The useful question is which tasks, and what you would do with the time; the [AI anxiety guide](/blog/clear-head/ai-anxiety) works through it with a 7-day plan, and if the headlines keep pulling you in, [three books on AI anxiety](/blog/clear-head/books-about-ai-anxiety) offer a slower way to think it through.",
        ],
      },
      {
        h2: "How to cope with job insecurity this week",
        body: [
          "Coping with job insecurity starts with swapping the unknown for numbers and the waiting for small actions you control. Five steps do that:",
        ],
        bullets: [
          "Check which of your tasks AI can really do with a [task-level risk check](/blog/ai-and-jobs/will-ai-take-my-job).",
          "Work out your [savings runway](/blog/money/how-long-will-my-savings-last), so the worst case has a number.",
          "Rebuild contact with five people in your field this month.",
          "Start one skill or side project you control.",
          "Limit job and AI news to a short, fixed window each day.",
        ],
      },
      {
        h2: "Is it burnout, impostor feelings or job insecurity?",
        body: [
          "Burnout is different from job insecurity: researchers describe it as exhaustion, cynicism about your job and a sense of ineffectiveness that build up from a long mismatch between you and your work. Maslach and Leiter list six areas where that [mismatch](https://pmc.ncbi.nlm.nih.gov/articles/PMC4911781/) usually lies: workload, control, reward, community, fairness and values.",
          "Impostor feelings are different again, and common: a review of 62 studies found [prevalence from 9% to 82%](https://pubmed.ncbi.nlm.nih.gov/31848865/), depending on how it was measured. Neither the [burnout quiz](/blog/clear-head/burnout-quiz) nor the [impostor syndrome test](/blog/clear-head/imposter-syndrome-test) can diagnose anything, but each helps you name what you are feeling, privately.",
        ],
      },
      {
        h2: "When worry needs more than a guide",
        body: [
          "If anxiety is constant or affects your sleep, work or relationships, talk to a doctor or a mental health professional. The World Health Organization calls anxiety disorders the [world's most common mental disorders](https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders), and effective treatments exist. In a crisis in the US, call or text [988](https://988lifeline.org/) to reach the 988 Suicide & Crisis Lifeline; if you are in immediate danger, call 911.",
        ],
      },
    ],
    faq: [
      {
        q: "What is job insecurity?",
        a: "Job insecurity is the worry that you could lose your job, or that it could change for the worse, such as lower pay, fewer hours or less meaningful work. It's a perceived threat, so it can be stressful even when nothing has happened yet.",
      },
      {
        q: "How do I deal with job insecurity?",
        a: "Turn the vague fear into specifics: check how exposed your tasks really are, calculate your savings runway, strengthen your network and start one skill or project you control. Limit news to a short daily window.",
      },
      {
        q: "Is it normal to worry about losing my job to AI?",
        a: "Yes. In 2026, 48% of US workers said they worried AI could make some or all of their job duties obsolete. The evidence so far shows tasks changing faster than whole jobs disappearing.",
      },
      {
        q: "What is AI anxiety?",
        a: "AI anxiety is an everyday name, not a medical diagnosis, for worry about how AI will affect your job, income or future. What helps is making the threat specific: which of your tasks could change, how long your savings would last and what you can start now.",
      },
      {
        q: "How do I know if I'm burned out?",
        a: "Researchers look for three signs: exhaustion, growing cynicism or detachment from your job, and feeling ineffective. A short self-check can help you notice them, but if the signs last or affect your health, talk to a doctor or mental health professional.",
      },
    ],
  },
};
