import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import { BLOG_POSTS } from "@/lib/constants";
import { BlogPostJsonLd } from "@/components/JsonLd";
import { PreferredSourceCallout } from "@/components/PreferredSourceBadge";
import Chevron from "@/components/Chevron";
import { PAD, INNER, GRID_BG, BTN_PRIMARY, Breadcrumbs, HeroBackdrop, H2, H3, BODY, SMALL, LABEL, PILL, PANEL } from "@/components/page/Layout";
import { Reveal } from "@/components/page/Reveal";
import ReadingProgress from "@/components/page/ReadingProgress";

/**
 * app/blog/[slug]/page.tsx
 *
 * Blog post template. The article uses the full content column,
 * beside a sticky aside (CTA, more posts) on the left on wide screens; on
 * phones the aside follows the article.
 */

/** Shared by the header and the body so the title lines up with the text. */
const COLUMNS =
  "grid gap-12 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 xl:gap-16";

// ─── Put this into practice ───────────────────────────────────────────────────
// The tools and guides that let a reader act on a post, by category. Blog
// posts otherwise linked only to other posts, so the tool pages got no
// contextual links from the blog at all.

const PRACTICE_LINKS: Record<string, { href: string; label: string }[]> = {
  Resume: [
    { href: "/free-ats-checker", label: "Free ATS resume checker" },
    { href: "/resume-tailoring", label: "Tailor your resume to a job" },
    { href: "/resume-tips", label: "Resume tips by role" },
  ],
  "Interview Prep": [
    { href: "/interview-question-predictor", label: "Predict your interview questions" },
    { href: "/ai-mock-interview", label: "AI mock interview" },
    { href: "/interview-questions", label: "Interview questions by role" },
  ],
  Behavioral: [
    { href: "/interview-question-predictor", label: "Practice answers out loud, free" },
    { href: "/ai-mock-interview", label: "AI mock interview" },
    { href: "/interview-debrief", label: "Interview debrief journal" },
  ],
  Technical: [
    { href: "/interview-question-predictor", label: "Predict your interview questions" },
    { href: "/interview-study-planner", label: "Interview study planner" },
    { href: "/interview-questions", label: "Interview questions by role" },
  ],
  "Company Guides": [
    { href: "/interview-prep", label: "Company interview guides" },
    { href: "/interview-question-predictor", label: "Predict questions from the job posting" },
    { href: "/ai-mock-interview", label: "AI mock interview" },
  ],
  "Career Strategy": [
    { href: "/job-application-tracker", label: "Job application tracker" },
    { href: "/cold-email-generator", label: "Cold email writer" },
    { href: "/salary-guide", label: "Salary guides by role" },
  ],
  "Visa & Immigration": [
    { href: "/opt/employer-lookup", label: "Check an employer's E-Verify and H-1B record" },
    { href: "/opt", label: "OPT guides and calculators" },
    { href: "/new-h1b-rules", label: "H-1B rule tracker" },
    { href: "/for/international-students", label: "Preciprocal for international students" },
  ],
};

/**
 * Per-post links to the specific company and role guides the post is about.
 * Search Console showed Google crawling but not indexing many of these guides
 * (Google, Amazon, Microsoft, software engineer, product manager...); links
 * from indexed posts on the same topic are what tell Google they matter.
 * Every target must exist (each slug is in ALL_COMPANIES or ALL_ROLES).
 */
const TOPIC_GUIDES: Record<string, { href: string; label: string }[]> = {
  "google-interview-process-explained": [{ href: "/interview-prep/google", label: "Google interview prep" }, { href: "/interview-questions/software-engineer", label: "Software engineer interview questions" }, { href: "/interview-questions/product-manager", label: "Product manager interview questions" }],
  "amazon-leadership-principles-interview": [{ href: "/interview-prep/amazon", label: "Amazon interview prep" }, { href: "/interview-prep/microsoft", label: "Microsoft interview prep" }, { href: "/interview-questions/software-engineer", label: "Software engineer interview questions" }],
  "software-engineer-interview-prep-guide": [{ href: "/interview-questions/software-engineer", label: "Software engineer interview questions" }, { href: "/interview-questions/backend-developer", label: "Backend developer interview questions" }, { href: "/interview-prep/apple", label: "Apple interview prep" }],
  "system-design-interview-tips": [{ href: "/interview-questions/backend-developer", label: "Backend developer interview questions" }, { href: "/interview-questions/devops-engineer", label: "DevOps engineer interview questions" }, { href: "/interview-prep/netflix", label: "Netflix interview prep" }],
  "leetcode-study-plan-4-weeks": [{ href: "/interview-questions/frontend-developer", label: "Frontend developer interview questions" }, { href: "/interview-prep/uber", label: "Uber interview prep" }, { href: "/interview-prep/airbnb", label: "Airbnb interview prep" }],
  "star-method-behavioral-interviews": [{ href: "/interview-questions/project-manager", label: "Project manager interview questions" }, { href: "/interview-questions/operations-manager", label: "Operations manager interview questions" }, { href: "/interview-prep/spotify", label: "Spotify interview prep" }],
  "how-to-answer-tell-me-about-yourself": [{ href: "/interview-questions/business-analyst", label: "Business analyst interview questions" }, { href: "/interview-questions/ux-designer", label: "UX designer interview questions" }, { href: "/interview-questions/hr-manager", label: "HR manager interview questions" }],
  "how-to-answer-why-are-you-looking-for-new-job": [{ href: "/interview-questions/accounting-manager", label: "Accounting manager interview questions" }, { href: "/interview-questions/compliance-analyst", label: "Compliance analyst interview questions" }, { href: "/interview-questions/digital-marketing-specialist", label: "Digital marketing interview questions" }],
  "how-to-pass-ats-resume-screening": [{ href: "/cover-letter-examples/data-scientist", label: "Data scientist cover letter example" }, { href: "/cover-letter-examples/business-analyst", label: "Business analyst cover letter example" }, { href: "/resume-tips/software-engineer", label: "Software engineer resume tips" }],
  "resume-keywords-that-get-past-ats": [{ href: "/cover-letter-examples/backend-developer", label: "Backend developer cover letter example" }, { href: "/cover-letter-examples/machine-learning-engineer", label: "Machine learning engineer cover letter example" }, { href: "/interview-questions/data-engineer", label: "Data engineer interview questions" }],
  "ats-resume-tips-new-grads": [{ href: "/cover-letter-examples/full-stack-developer", label: "Full-stack developer cover letter example" }, { href: "/cover-letter-examples/project-manager", label: "Project manager cover letter example" }, { href: "/interview-questions/data-scientist", label: "Data scientist interview questions" }],
  "how-to-get-first-tech-job-no-experience": [{ href: "/cover-letter-examples/android-developer", label: "Android developer cover letter example" }, { href: "/cover-letter-examples/site-reliability-engineer", label: "SRE cover letter example" }, { href: "/interview-questions/cybersecurity-analyst", label: "Cybersecurity analyst interview questions" }],
  "linkedin-profile-that-gets-recruiter-messages": [{ href: "/cover-letter-examples/marketing-manager", label: "Marketing manager cover letter example" }, { href: "/cover-letter-examples/brand-manager", label: "Brand manager cover letter example" }, { href: "/cover-letter-examples/ux-designer", label: "UX designer cover letter example" }],
  "how-to-negotiate-salary-offer": [{ href: "/cover-letter-examples/operations-manager", label: "Operations manager cover letter example" }, { href: "/cover-letter-examples/it-manager", label: "IT manager cover letter example" }, { href: "/interview-prep/salesforce", label: "Salesforce interview prep" }],
  "how-to-get-job-with-visa-sponsorship-2026": [{ href: "/interview-prep/stripe", label: "Stripe interview prep" }, { href: "/interview-prep/databricks", label: "Databricks interview prep" }, { href: "/cover-letter-examples/cybersecurity-analyst", label: "Cybersecurity analyst cover letter example" }],
  "what-to-do-first-30-days-new-job": [{ href: "/cover-letter-examples/healthcare-administrator", label: "Healthcare administrator cover letter example" }, { href: "/cover-letter-examples/clinical-data-analyst", label: "Clinical data analyst cover letter example" }, { href: "/interview-questions/ux-designer", label: "UX designer interview questions" }],
};

function TopicGuides({ slug }: { slug: string }) {
  const links = TOPIC_GUIDES[slug];
  if (!links) return null;
  return (
    <nav aria-label="Guides for this topic" className="mt-10">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Guides for this topic</p>
      <ul className="grid gap-x-8 sm:grid-cols-3">
        {links.map((l) => (
          <li key={l.href} className="border-b border-white/[0.05]">
            <Link href={l.href} className="group flex items-center justify-between gap-3 py-3 text-[15px] text-slate-400 transition-colors hover:text-white">
              {l.label}
              <Chevron className="text-slate-600 group-hover:text-slate-300" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PracticeLinks({ category }: { category: string }) {
  const links = PRACTICE_LINKS[category];
  if (!links) return null;
  return (
    <div className={`mt-12 overflow-hidden ${PANEL}`}>
      <p className={`border-b border-white/[0.06] px-6 py-4 ${H3}`}>Put this into practice</p>
      <div className="grid gap-px bg-white/[0.06] sm:grid-cols-3 fill-sm-3">
        {links.map((l, i) => (
          <Link
            key={l.href}
            href={l.href}
            className="group flex items-end justify-between gap-3 bg-[#070b16] px-6 py-5 text-[15px] text-slate-300 transition-colors hover:bg-[#0a1020] hover:text-white focus-visible:bg-[#0a1020] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-accent/60"
          >
            <span>
              <span className="mb-2 block font-mono text-[11px] text-accent-soft/60">{String(i + 1).padStart(2, "0")}</span>
              {l.label}
            </span>
            <Chevron className="mb-0.5 text-slate-600 group-hover:text-accent-soft" />
          </Link>
        ))}
      </div>
    </div>
  );
}

// ─── Related posts ────────────────────────────────────────────────────────────

/** Rotates an array so it starts `by` places in, wrapping around. */
function rotate<T>(arr: T[], by: number): T[] {
  if (arr.length === 0) return arr;
  const n = ((by % arr.length) + arr.length) % arr.length;
  return [...arr.slice(n), ...arr.slice(0, n)];
}

function RelatedPosts({ currentSlug }: { currentSlug: string }) {
  /**
   * This used to be `BLOG_POSTS.filter(...).slice(0, 4)`, which handed every
   * post the SAME first four links. The result was four posts collecting all
   * the internal equity while 21 others had exactly one inbound link, from the
   * /blog index, which is what an audit flagged as thin internal linking.
   *
   * Rotating by the post's own index gives every post a different set, so
   * inbound links spread evenly across the corpus. Same-category posts are
   * preferred for the first two so the block still reads as "related" rather
   * than arbitrary, and the rotation is deterministic, which matters because
   * this renders during SSR.
   */
  const index = BLOG_POSTS.findIndex((p) => p.slug === currentSlug);
  const current = BLOG_POSTS[index];
  const others = BLOG_POSTS.filter((p) => p.slug !== currentSlug);

  const sameCategory = rotate(
    others.filter((p) => p.category === current?.category),
    index
  ).slice(0, 2);

  const related: typeof BLOG_POSTS = [...sameCategory];
  for (const post of rotate(others, index + 1)) {
    if (related.length >= 4) break;
    if (!related.some((p) => p.slug === post.slug)) related.push(post);
  }
  return (
    <div>
      <p className={`${LABEL} text-slate-500 mb-3`}>
        More Posts
      </p>
      <ul className="divide-y divide-white/[0.05] border-y border-white/[0.05]">
        {related.map((post) => (
          <li key={post.slug} className="py-4">
            <p className={`${LABEL} text-accent-soft/90 mb-1.5`}>
              {post.category.toUpperCase()}
            </p>
            <Link
              href={`/blog/${post.slug}`}
              className="text-[15px] font-medium text-slate-300 hover:text-white leading-snug transition-colors block"
            >
              {post.title}
            </Link>
            <p className="font-mono text-[11px] text-slate-600 mt-1.5">{post.readTime}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Markdown renderer ────────────────────────────────────────────────────────
// Parses the plain markdown string from constants and converts it to JSX.

function renderMarkdown(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  const parseInline = (text: string): React.ReactNode => {
    // Handle bold+italic, bold, italic, inline code
    const parts = text.split(/(\*\*\*.*?\*\*\*|\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("***") && part.endsWith("***")) {
        return <strong key={idx}><em>{part.slice(3, -3)}</em></strong>;
      }
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={idx}>{part.slice(1, -1)}</em>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={idx}>{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  while (i < lines.length) {
    const line = lines[i];

    // H2
    if (line.startsWith("## ")) {
      elements.push(<h2 key={key++}>{parseInline(line.slice(3))}</h2>);
      i++;
      continue;
    }

    // H3
    if (line.startsWith("### ")) {
      elements.push(<h3 key={key++}>{parseInline(line.slice(4))}</h3>);
      i++;
      continue;
    }

    // H1 (fallback)
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={key++} className={`${H2} mb-4`}>
          {parseInline(line.slice(2))}
        </h1>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      elements.push(
        <blockquote key={key++}>{parseInline(line.slice(2))}</blockquote>
      );
      i++;
      continue;
    }

    // Unordered list
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("* "))) {
        items.push(<li key={i}>{parseInline(lines[i].slice(2))}</li>);
        i++;
      }
      elements.push(<ul key={key++}>{items}</ul>);
      continue;
    }

    // Ordered list
    if (/^\d+\. /.test(line)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(<li key={i}>{parseInline(lines[i].replace(/^\d+\. /, ""))}</li>);
        i++;
      }
      elements.push(<ol key={key++}>{items}</ol>);
      continue;
    }

    // Table, header row, separator row (|---|---|), then body rows
    if (line.startsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(cells(lines[i]));
        i++;
      }
      elements.push(
        <div key={key++} className="overflow-x-auto my-6">
          <table className="w-full text-[15px] border-collapse">
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="text-left font-semibold text-slate-200 px-3 py-2 border-b border-white/15">{parseInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((c, cIdx) => (
                    <td key={cIdx} className="align-top px-3 py-2 border-b border-white/[0.06] text-slate-400">{parseInline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (line.trim() === "---") {
      elements.push(<hr key={key++} className="border-white/10 my-6" />);
      i++;
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Regular paragraph
    elements.push(<p key={key++}>{parseInline(line)}</p>);
    i++;
  }

  return elements;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

/**
 * A server component: the post is rendered to HTML at build time, so the
 * browser downloads only the article, not the text of every post.
 */
export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) notFound();

  const updatedDate = post.updatedAt
    ? new Date(post.updatedAt).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
    : new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <>
      <style>{`
        .prose-article {
          color: #94a3b8;
          font-size: 1.0625rem;
          line-height: 1.8;
          font-weight: 400;
          text-wrap: pretty;
        }
        /* Text runs at a comfortable line length; headings, tables and rules use the full column. */
        .prose-article > :is(p, ul, ol, blockquote) { max-width: 80ch; }
        .prose-article p { margin: 0 0 1.5rem; }
        .prose-article h2 {
          position: relative;
          font-size: 1.875rem;
          font-weight: 600;
          color: #ffffff;
          margin: 3.75rem 0 1.25rem;
          padding-top: 2.25rem;
          border-top: 1px solid rgba(255,255,255,0.06);
          letter-spacing: -0.03em;
          line-height: 1.3;
          text-wrap: balance;
          scroll-margin-top: 7rem;
        }
        .prose-article h2::before {
          content: "";
          position: absolute;
          top: -1px;
          left: 0;
          width: 2.5rem;
          height: 1px;
          background: linear-gradient(90deg, rgb(var(--accent)), rgb(var(--accent-2) / 0));
        }
        .prose-article > h2:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
        .prose-article > h2:first-child::before { display: none; }
        .prose-article h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #f1f5f9;
          margin: 2.5rem 0 0.75rem;
          letter-spacing: -0.01em;
          line-height: 1.4;
          text-wrap: balance;
          scroll-margin-top: 7rem;
        }
        .prose-article h2 + h3 { margin-top: 1.25rem; }
        .prose-article ul,
        .prose-article ol {
          padding-left: 1.5rem;
          margin: 0 0 1.4rem;
        }
        .prose-article ul { list-style: disc; }
        .prose-article ol { list-style: decimal; }
        .prose-article li { margin-bottom: 0.7rem; padding-left: 0.35rem; }
        .prose-article li::marker { color: rgb(var(--accent)); }
        .prose-article ol > li::marker { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.875em; }
        .prose-article li strong { color: #f1f5f9; }
        .prose-article strong { color: #f8fafc; font-weight: 600; }
        .prose-article a { color: rgb(var(--accent-soft)); text-decoration: underline; text-decoration-color: rgb(var(--accent-soft) / 0.35); text-underline-offset: 4px; }
        .prose-article a:hover { color: #ffffff; }
        .prose-article em { font-style: italic; }
        .prose-article code {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 0.85em;
          color: rgb(var(--accent-soft));
          background: rgb(var(--accent-deep) / 0.1);
          border: 1px solid rgb(var(--accent) / 0.18);
          border-radius: 0.375rem;
          padding: 0.1em 0.4em;
          overflow-wrap: anywhere;
        }
        .prose-article blockquote {
          position: relative;
          border-left: 2px solid rgb(var(--accent));
          background: linear-gradient(90deg, rgb(var(--accent-deep) / 0.1), rgb(var(--accent-deep) / 0.02));
          padding: 1.1rem 1.4rem;
          margin: 2rem 0;
          border-radius: 0 0.75rem 0.75rem 0;
          font-style: italic;
          color: #cbd5e1;
          font-size: 1.0625rem;
          line-height: 1.75;
        }
        .prose-article blockquote strong { color: rgb(var(--accent-soft)); }
        .prose-article hr { max-width: none; }
        .prose-article table { font-variant-numeric: tabular-nums; }
        .prose-article thead th { color: rgb(var(--accent-soft)); border-bottom-color: rgb(var(--accent) / 0.3); }
      `}</style>

      <BlogPostJsonLd
        title={post.title}
        description={post.description}
        slug={post.slug}
        datePublished={post.publishedAt}
        dateModified={post.updatedAt}
      />
      <Navbar />

      <div data-accent="violet" className="min-h-screen bg-[#050810]">
        <ReadingProgress />
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]} />

        {/* Header: meta, H1 and author, aligned to the article column */}
        <header className={`relative overflow-hidden pb-12 pt-12 sm:pt-14 ${PAD}`}>
          <HeroBackdrop />
          <div className={`relative ${INNER}  ${COLUMNS}`}>
            <div className="animate-fade-up opacity-0 lg:col-start-2">
              {/* Meta row */}
              <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className={`${PILL} border-accent/25 bg-accent-deep/[0.08] text-accent-soft`}>
                  {post.category}
                </span>
                <span className={SMALL}>{post.readTime}</span>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <span className={SMALL}>Updated {updatedDate}</span>
              </div>

              {/* Title */}
              <h1 className={H2}>
                {post.title}
              </h1>

              {/* Author row */}
              <div className="mt-8 flex items-center gap-3">
<Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-[10px]" />
                <div>
                  <p className="text-[15px] font-medium text-slate-300">Preciprocal Team</p>
                  <p className="text-[13px] text-slate-600">preciprocal.com</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className={`border-t border-white/[0.05] pb-24 pt-12 sm:pt-14 ${PAD}`}>
          <div className={`${INNER}  ${COLUMNS}`}>

            {/* Main column, kept at reading width */}
            <article className="min-w-0 lg:col-start-2 lg:row-start-1">

              {/* Article body rendered from markdown */}
              <div className="prose-article">
                {renderMarkdown(post.content)}
              </div>

              <Reveal>
                <TopicGuides slug={post.slug} />
                <PracticeLinks category={post.category} />
              </Reveal>

              {/* Google preferred source: readers who liked the post see more of ours in Top Stories */}
              <PreferredSourceCallout className="mt-10" title="Found this useful?" text="Follow Preciprocal on Google to see more guides like it." />

              {/* Footer CTA */}
              <Reveal>
                <div className={`relative mt-12 overflow-hidden ${PANEL} p-8 text-center sm:p-10`}>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_90%_at_50%_100%,black,transparent)]"
                    style={GRID_BG}
                  />
                  <div className="relative">
                    <p className="text-xl font-semibold leading-snug tracking-[-0.02em] text-white sm:text-2xl mb-2">
                      Ready to land the role?
                    </p>
                    <p className={`${BODY} mb-6 max-w-sm mx-auto`}>
                      Resume analysis, mock interviews and job tracking in one place. Free to start.
                    </p>
                    <a
                      href="https://app.preciprocal.com/sign-up"
                      className={`${BTN_PRIMARY} w-full sm:w-auto`}
                    >
                      Start free <Chevron />
                    </a>
                    {post.category === "Visa & Immigration" && (
                      <p className={`${SMALL} mt-5`}>
                        On F-1 or OPT?{" "}
                        <Link href="/for/international-students" className="text-accent-soft hover:text-white underline underline-offset-2">
                          See how Preciprocal works for international students
                        </Link>
                        <br />
                        <Link href="/opt" className="text-accent-soft hover:text-white underline underline-offset-2">
                          OPT guides and calculators
                        </Link>
                        {" · "}Latest rule status:{" "}
                        <Link href="/new-opt-rules" className="text-accent-soft hover:text-white underline underline-offset-2">
                          OPT
                        </Link>
                        {" · "}
                        <Link href="/new-h1b-rules" className="text-accent-soft hover:text-white underline underline-offset-2">
                          H-1B
                        </Link>
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            </article>

            {/* Sidebar: sticky to the left of the article on wide screens, below it on phones */}
            <aside className="flex w-full flex-col gap-10 lg:sticky lg:top-28 lg:col-start-1 lg:row-start-1 lg:self-start">
              <Reveal>
                <RelatedPosts currentSlug={post.slug} />
              </Reveal>
            </aside>

          </div>
        </div>
      </div>
    </>
  );
}
