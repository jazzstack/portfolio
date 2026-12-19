import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight } from "@/components/ui/Icons";
import { getFeaturedProjects, projects } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";

export function FeaturedWork() {
  const featured = getFeaturedProjects();
  const years = projects.map((project) => project.year).sort();

  return (
    <section id="work" className="section" data-scene="work" aria-labelledby="work-title">
      <div className="container-x">
        <div className="section-head">
          <span className="label">
            <span className="index">(02)</span> — Selected work
          </span>
        </div>

        <div className="work-intro rail-safe">
          <Reveal as="h2" id="work-title" className="display-l" stagger={0.04}>
            Work that earns *its place.*
          </Reveal>
          <div className="work-intro-side">
            <p className="lead" style={{ fontSize: "1.0625rem" }}>
              Open source at scale, plus two sample concepts that show how I think. Every cover below is drawn in
              code — no stock screenshots.
            </p>
            <p className="label label-muted mt-5">
              {years[0]} — {years[years.length - 1]} · {featured.length} projects
            </p>
          </div>
        </div>

        <div className="work-grid">
          {featured.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} />
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8 md:mt-24">
          <p className="label label-muted max-w-[42ch] normal-case tracking-normal" style={{ lineHeight: 1.6, letterSpacing: 0 }}>
            Sample projects are clearly labelled concepts — replace them with your own case studies in{" "}
            <code style={{ color: "var(--text)" }}>data/projects.ts</code>.
          </p>
          <Link href="/work/openmouse" className="arrow-link">
            Read the OpenMouse case study
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
