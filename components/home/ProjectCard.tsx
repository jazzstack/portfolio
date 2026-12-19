"use client";

import { useRef, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/Icons";
import { CoverArt } from "@/components/ui/CoverArt";
import type { Project } from "@/data/projects";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

type ProjectCardProps = {
  project: Project;
  index: number;
};

/**
 * Editorial work card: pointer tilt (capped at ±4°), cover-art parallax and an
 * inverted "View case" chip reveal. Tilt is skipped for touch and reduced motion.
 */
export function ProjectCard({ project, index }: ProjectCardProps) {
  const mediaRef = useRef<HTMLDivElement>(null);

  const handleMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const media = mediaRef.current;
    if (!media || event.pointerType !== "mouse" || prefersReducedMotion()) return;

    const rect = media.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const clampX = Math.max(-1, Math.min(1, relX));
    const clampY = Math.max(-1, Math.min(1, relY));

    gsap.to(media, {
      "--tilt-x": `${(-clampY * 4).toFixed(2)}deg`,
      "--tilt-y": `${(clampX * 4).toFixed(2)}deg`,
      "--par-x": `${(-clampX * 16).toFixed(1)}px`,
      "--par-y": `${(-clampY * 12).toFixed(1)}px`,
      duration: 0.6,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const handleLeave = () => {
    const media = mediaRef.current;
    if (!media || prefersReducedMotion()) return;
    gsap.to(media, {
      "--tilt-x": "0deg",
      "--tilt-y": "0deg",
      "--par-x": "0px",
      "--par-y": "0px",
      duration: 0.9,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const category = project.category.split("·")[0]?.trim() ?? project.category;

  return (
    <article className="work-item">
      <Link
        href={`/work/${project.slug}`}
        className="work-card"
        aria-label={`${project.title} — ${project.subtitle}`}
        data-cursor="view"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div className="work-card-media" ref={mediaRef}>
          <div className="work-card-art">
            <CoverArt variant={project.cover} />
          </div>
          <span className="work-card-overlay" aria-hidden="true" />
          <span className="tag" style={{ position: "absolute", top: "1rem", left: "1rem" }}>
            {category}
          </span>
          {project.sample ? (
            <span className="tag tag-sample" style={{ position: "absolute", top: "1rem", right: "1rem" }}>
              Sample project
            </span>
          ) : (
            <span className="tag" style={{ position: "absolute", top: "1rem", right: "1rem" }}>
              {project.year}
            </span>
          )}
          <span className="work-card-view" aria-hidden="true">
            View case
            <ArrowUpRight size={14} />
          </span>
        </div>

        <div className="work-card-meta">
          <div>
            <h3 className="work-card-title">{project.title}</h3>
            <p className="work-card-sub">{project.subtitle}</p>
          </div>
          <span className="work-card-index label">
            0{index + 1} — {project.year}
          </span>
        </div>
      </Link>
    </article>
  );
}
