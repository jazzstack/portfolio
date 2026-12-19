import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoverArt } from "@/components/ui/CoverArt";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { Reveal } from "@/components/ui/Reveal";
import { getNextProject, getProject, projects } from "@/data/projects";

// Case-study pages read `params` on the server; opting out of instant-shell
// validation lets them render as fully static pages (generateStaticParams).
export const instant = false;

type WorkPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };

  const title = `${project.title} — Case study`;
  return {
    title,
    description: project.metaDescription,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      title,
      description: project.metaDescription,
      url: `/work/${project.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.metaDescription,
    },
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = getNextProject(project.slug);

  return (
    <main id="main">
      <article>
        <div data-scene="case">
          <header className="case-hero">
            <div className="container-x rail-safe">
              <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3">
                <Link href="/#work" className="arrow-link" style={{ fontSize: "0.6875rem" }}>
                  ← All work
                </Link>
                <span className="label label-muted">/ {project.category}</span>
                {project.sample ? <span className="tag tag-sample">Sample project</span> : null}
              </div>

              <h1 className="case-title">{project.title}</h1>
              <p className="case-subtitle">{project.subtitle}</p>
            </div>
          </header>

          <section className="container-x" aria-label={`${project.title} cover artwork`}>
            <div className="case-media">
              <CoverArt variant={project.cover} />
            </div>
          </section>
        </div>

        <section className="container-x pt-10 md:pt-14" data-scene="retreat" aria-label="Project details">
          <p className="lead" style={{ maxWidth: "52ch", color: "var(--text)" }}>
            {project.summary}
          </p>

          <dl className="meta-grid mt-10 md:mt-12">
            <div className="meta-item">
              <dt className="label">Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div className="meta-item">
              <dt className="label">Year</dt>
              <dd>{project.year}</dd>
            </div>
            <div className="meta-item">
              <dt className="label">Timeline</dt>
              <dd>{project.timeline}</dd>
            </div>
            <div className="meta-item">
              <dt className="label">Team</dt>
              <dd>{project.team}</dd>
            </div>
            <div className="meta-item">
              <dt className="label">Status</dt>
              <dd>{project.status}</dd>
            </div>
            <div className="meta-item" style={{ gridColumn: "span 3" }}>
              <dt className="label">Stack</dt>
              <dd className="flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.06em]"
                    style={{ borderColor: "var(--line-strong)", color: "var(--text-2)" }}
                  >
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </section>

        <div className="container-x">
          <section className="case-section">
            <div>
              <span className="label label-muted">(01) — Problem</span>
              <h2 className="case-section-title mt-4">The problem</h2>
            </div>
            <div className="case-prose">
              {project.problem.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="case-section">
            <div>
              <span className="label label-muted">(02) — Approach</span>
              <h2 className="case-section-title mt-4">What we made</h2>
            </div>
            <div className="case-prose">
              {project.approach.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="case-section">
            <div>
              <span className="label label-muted">(03) — Process</span>
              <h2 className="case-section-title mt-4">How it came together</h2>
            </div>
            <ol className="process-list">
              {project.process.map((step, index) => (
                <li className="process-step" key={step.title}>
                  <span className="process-num label" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="process-title">{step.title}</h3>
                    <p style={{ color: "var(--text-2)", lineHeight: 1.5 }}>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="case-section">
            <div>
              <span className="label label-muted">(04) — Results</span>
              <h2 className="case-section-title mt-4">What it adds up to</h2>
            </div>
            <div>
              <div className="results-grid">
                {project.results.map((result) => (
                  <div className="result" key={result.label}>
                    <div className="result-value">{result.value}</div>
                    <div className="result-label">{result.label}</div>
                    {result.note ? <div className="result-note">{result.note}</div> : null}
                  </div>
                ))}
              </div>
              {project.resultsNote ? (
                <p className="mt-5" style={{ color: "var(--text-3)", maxWidth: "62ch", fontSize: "0.9375rem", lineHeight: 1.5 }}>
                  {project.resultsNote}
                </p>
              ) : null}
            </div>
          </section>

          <section className="case-section">
            <div>
              <span className="label label-muted">(05) — Links</span>
              <h2 className="case-section-title mt-4">See it for yourself</h2>
            </div>
            <div className="link-list">
              {project.links.map((link) =>
                link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-row"
                    data-cursor="link"
                  >
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-lg font-medium tracking-tight">{link.label}</span>
                      {link.note ? <span className="label label-muted">{link.note}</span> : null}
                    </span>
                    <ArrowUpRight size={17} />
                  </a>
                ) : (
                  <Link key={link.href} href={link.href} className="link-row" data-cursor="link">
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-lg font-medium tracking-tight">{link.label}</span>
                      {link.note ? <span className="label label-muted">{link.note}</span> : null}
                    </span>
                    <ArrowUpRight size={17} />
                  </Link>
                ),
              )}
            </div>
          </section>
        </div>

        <div className="container-x">
          <Reveal as="p" className="lead" block>
            {project.sample
              ? "This is a clearly marked sample case study — swap in your own work, copy and outcomes in data/projects.ts."
              : "Want the longer walkthrough, including what I would do differently next time? Ask me — I am happy to talk shop."}
          </Reveal>
          <div className="mt-6">
            <Magnetic strength={7}>
              <Link href="/contact" className="btn btn-primary" data-cursor="link">
                Start a project like this
                <ArrowRight size={15} />
              </Link>
            </Magnetic>
          </div>
        </div>
      </article>

      <div className="container-x" data-scene="contact">
        <Link href={`/work/${next.slug}`} className="next-project" data-cursor="view">
          <span className="label label-muted">Next project · {next.category}</span>
          <div className="next-project-title flex flex-wrap items-center gap-4">
            {next.title}
            <ArrowUpRight size={44} style={{ width: "clamp(1.75rem, 4vw, 3.5rem)", height: "auto" }} />
          </div>
          <p className="mt-4 max-w-[46ch]" style={{ color: "var(--text-2)", fontSize: "0.9375rem", lineHeight: 1.5 }}>
            {next.subtitle}
          </p>
        </Link>
      </div>
    </main>
  );
}
