import type { Metadata } from "next";
import Link from "next/link";
import { ContactCta } from "@/components/home/ContactCta";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/data/site.config";

export const metadata: Metadata = {
  title: "About",
  description: `${siteConfig.aboutIntro} Based in ${siteConfig.location}.`,
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About — ${siteConfig.name}`,
    description: siteConfig.aboutIntro,
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <main id="main">
      <header className="page-hero" data-scene="about-page">
        <div className="container-x rail-safe">
          <p className="label label-muted mb-7">About — {siteConfig.role}</p>
          <h1 className="page-title">
            A designer&apos;s eye. <em>An engineer&apos;s hands.</em>
          </h1>
          <p className="page-lead">{siteConfig.aboutIntro}</p>
        </div>
      </header>

      <section className="section-tight" data-scene="retreat" aria-labelledby="story-title">
        <div className="container-x about-grid">
          <aside>
            <div className="md:sticky md:top-28">
              <span className="label label-muted">(01) — The short version</span>
              <h2 id="story-title" className="h3 mt-4" style={{ fontSize: "1.75rem", lineHeight: 1.05 }}>
                The story
              </h2>
              <dl className="mt-7 grid gap-5">
                <div>
                  <dt className="label label-muted mb-1.5">Based in</dt>
                  <dd className="m-0 text-[0.9375rem]">{siteConfig.location} · {siteConfig.timezone.replace("_", " ")}</dd>
                </div>
                <div>
                  <dt className="label label-muted mb-1.5">Currently</dt>
                  <dd className="m-0 text-[0.9375rem]">{siteConfig.availability}</dd>
                </div>
                <div>
                  <dt className="label label-muted mb-1.5">Education</dt>
                  <dd className="m-0 text-[0.9375rem]">
                    {siteConfig.education.degree} · {siteConfig.education.period}
                  </dd>
                </div>
                <div>
                  <dt className="label label-muted mb-1.5">Focus</dt>
                  <dd className="m-0 text-[0.9375rem]">Web apps, landing pages &amp; interface design</dd>
                </div>
                <div>
                  <dt className="label label-muted mb-1.5">Say hello</dt>
                  <dd className="m-0 text-[0.9375rem]">
                    <a href={`mailto:${siteConfig.email}`} style={{ color: "var(--text)" }}>
                      {siteConfig.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </aside>

          <div className="about-story">
            {siteConfig.aboutStory.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            <p style={{ color: "var(--text)" }}>{siteConfig.aboutClosing}</p>
            <p className="serif-em" style={{ fontSize: "1.75rem", lineHeight: 1.15, color: "var(--text)" }}>
              — {siteConfig.name}
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="principles-title">
        <div className="container-x">
          <div className="section-head">
            <span className="label">
              <span className="index">(02)</span> — Principles
            </span>
            <span className="label label-muted">How I make decisions</span>
          </div>
          <Reveal as="h2" id="principles-title" className="display-l mb-10 md:mb-16" stagger={0.045}>
            A few things I *believe.*
          </Reveal>
          <div className="principles-grid">
            {siteConfig.principles.map((principle, index) => (
              <article className="principle" key={principle.title}>
                <div className="principle-num label">0{index + 1}</div>
                <h3 className="principle-title">{principle.title}</h3>
                <p className="principle-body">{principle.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="toolkit-title">
        <div className="container-x">
          <div className="section-head">
            <span className="label">
              <span className="index">(03)</span> — Toolkit
            </span>
            <span className="label label-muted">Tools are instruments, not the music</span>
          </div>
          <Reveal as="h2" id="toolkit-title" className="display-l mb-10 md:mb-16" stagger={0.045}>
            What I work *with.*
          </Reveal>
          <div className="skill-groups">
            {siteConfig.skills.map((group) => (
              <div key={group.title}>
                <h3 className="h3">{group.title}</h3>
                <ul className="skill-list">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="experience-title">
        <div className="container-x">
          <div className="section-head">
            <span className="label">
              <span className="index">(04)</span> — Experience &amp; education
            </span>
            <span className="label label-muted">Internships, startup &amp; independent work</span>
          </div>
          <Reveal as="h2" id="experience-title" className="display-l mb-10 md:mb-16" stagger={0.045}>
            The road *so far.*
          </Reveal>

          <div className="timeline">
            {siteConfig.experience.map((item) => (
              <article className="timeline-item" key={`${item.role}-${item.company}`}>
                <div>
                  <span className="label label-muted">{item.period}</span>
                  <p className="label mt-2" style={{ color: item.current ? "var(--text)" : "var(--text-3)" }}>
                    {item.location}
                  </p>
                </div>
                <div>
                  <h3 className="timeline-role">{item.role}</h3>
                  <p className="timeline-company">{item.company}</p>
                  <p className="timeline-summary mt-4">{item.summary}</p>
                  <ul className="timeline-highlights">
                    {item.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}

            <article className="timeline-item">
              <div>
                <span className="label label-muted">{siteConfig.education.period}</span>
                <p className="label mt-2" style={{ color: "var(--text-3)" }}>
                  Education
                </p>
              </div>
              <div>
                <h3 className="timeline-role">{siteConfig.education.degree}</h3>
                <p className="timeline-company">{siteConfig.education.institution}</p>
                <p className="timeline-summary mt-4">{siteConfig.education.summary}</p>
              </div>
            </article>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={siteConfig.resumeUrl} className="arrow-link" target="_blank" rel="noopener noreferrer">
              Download résumé (PDF)
              <ArrowUpRight size={15} />
            </Link>
            <span className="label label-muted">Sample PDF — replace in /public</span>
          </div>
        </div>
      </section>

      <ContactCta />
    </main>
  );
}
