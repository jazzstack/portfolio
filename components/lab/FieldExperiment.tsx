"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { experiments } from "@/data/lab";
import { sceneStore } from "@/lib/scene-store";

const FieldScene = dynamic(() => import("./FieldScene"), {
  ssr: false,
  loading: () => (
    <div className="lab-stage-overlay">
      <span className="label label-muted">Waking the field…</span>
    </div>
  ),
});

const experiment = experiments[0];

/**
 * Wraps the heavy Field experiment: mounts the WebGL canvas only when the
 * card approaches the viewport, pauses the persistent background canvas while
 * it is active, and leaves a calm static state for reduced-motion users.
 */
export function FieldExperiment() {
  const cardRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onMediaChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    media.addEventListener("change", onMediaChange);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        if (visible) setMounted(true);
        setInView(visible);
        // The background scene steps aside while the Field is on screen.
        sceneStore.setPaused(visible && !media.matches);
      },
      { threshold: 0.2, rootMargin: "80px 0px" },
    );
    observer.observe(card);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", onMediaChange);
      sceneStore.setPaused(false);
    };
  }, []);

  useEffect(() => {
    if (reduced) sceneStore.setPaused(false);
    else sceneStore.setPaused(inView);
  }, [inView, reduced]);

  return (
    <article ref={cardRef} className="lab-card lab-card-wide" aria-labelledby="lab-field-title">
      <div className="lab-stage">
        {mounted && !reduced ? (
          <FieldScene active={inView} />
        ) : (
          <div className="lab-stage-overlay">
            <div className="text-center">
              <div
                aria-hidden="true"
                className="mx-auto mb-5 h-20 w-20 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, var(--surface), var(--on-surface-3) 58%, var(--on-surface))",
                  boxShadow: "0 0 70px color-mix(in srgb, var(--on-surface) 22%, transparent)",
                }}
              />
              <p className="label label-muted" style={{ maxWidth: "30ch" }}>
                {reduced
                  ? "Reduced motion is on — the field is resting."
                  : "The field wakes when it scrolls into view."}
              </p>
            </div>
          </div>
        )}
        <div className="lab-stage-hint">
          <span className="label label-muted">
            <span aria-hidden="true">●</span> {reduced ? "Resting" : inView && mounted ? "Live · WebGL" : "Lazy-loaded"}
          </span>
        </div>
      </div>

      <div className="lab-card-body">
        <div>
          <span className="label label-muted">{experiment.index}</span>
          <h2 id="lab-field-title" className="lab-card-title mt-2">
            {experiment.title}
          </h2>
          <p className="lab-card-copy">{experiment.summary}</p>
        </div>
        <div className="lab-card-controls">
          <span className="lab-chip">
            <strong>1,904</strong> points
          </span>
          <span className="lab-chip">InstancedMesh</span>
          <span className="lab-chip">Pauses when off-screen</span>
          <span className="lab-chip">{experiment.hint}</span>
        </div>
      </div>
    </article>
  );
}
