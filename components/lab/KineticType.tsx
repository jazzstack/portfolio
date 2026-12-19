"use client";

import { useEffect, useRef } from "react";
import { experiments } from "@/data/lab";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

const experiment = experiments[1];

/**
 * Lab experiment 02 — scroll velocity bends a block of editorial type.
 * Velocity comes from ScrollTrigger; a decay ticker lets the letters settle
 * back with a soft elastic release when scrolling stops.
 */
export function KineticType() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || prefersReducedMotion()) return;

    const lines = Array.from(wrap.querySelectorAll<HTMLElement>("[data-kinetic-line]"));
    const state = { velocity: 0, settled: true };

    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const next = Math.max(-2.2, Math.min(2.2, self.getVelocity() / 1700));
        state.velocity = next;
        state.settled = Math.abs(next) < 0.01;
      },
    });

    const tick = () => {
      state.velocity *= 0.9;
      const v = state.velocity;

      if (Math.abs(v) < 0.0009) {
        if (state.settled) return;
        state.settled = true;
        state.velocity = 0;
        lines.forEach((line, index) => {
          gsap.to(line, {
            skewX: 0,
            scaleX: 1,
            scaleY: 1,
            x: 0,
            duration: 0.9,
            delay: index * 0.03,
            ease: "elastic.out(1, 0.55)",
            overwrite: "auto",
          });
        });
        return;
      }

      state.settled = false;
      lines.forEach((line, index) => {
        const dir = index % 2 === 0 ? 1 : -1;
        gsap.set(line, {
          skewX: -v * 10 * dir,
          scaleX: 1 + Math.abs(v) * 0.06,
          scaleY: 1 - Math.abs(v) * 0.035,
          x: v * 22 * dir,
        });
      });
    };

    gsap.ticker.add(tick);

    return () => {
      trigger.kill();
      gsap.ticker.remove(tick);
      gsap.killTweensOf(lines);
    };
  }, []);

  return (
    <article className="lab-card lab-card-half" aria-labelledby="lab-kinetic-title">
      <div className="lab-stage">
        <div ref={wrapRef} className="kinetic-wrap">
          <div className="mb-5 flex items-center justify-between gap-4">
            <span className="label label-muted">
              <span aria-hidden="true">●</span> Live · Scroll velocity
            </span>
            <span className="label label-muted">GSAP</span>
          </div>
          <div className="kinetic-line" data-kinetic-line>
            Type that
          </div>
          <div className="kinetic-line" data-kinetic-line style={{ textAlign: "right", transformOrigin: "right center" }}>
            moves at the
          </div>
          <div className="kinetic-line" data-kinetic-line>
            speed of <em>thought.</em>
          </div>
          <p className="kinetic-hint label label-muted">Scroll the page while this card is on screen</p>
        </div>
      </div>

      <div className="lab-card-body">
        <div>
          <span className="label label-muted">{experiment.index}</span>
          <h2 id="lab-kinetic-title" className="lab-card-title mt-2">
            {experiment.title}
          </h2>
          <p className="lab-card-copy">{experiment.summary}</p>
        </div>
        <div className="lab-card-controls">
          <span className="lab-chip">Skew</span>
          <span className="lab-chip">Scale</span>
          <span className="lab-chip">Elastic settle</span>
        </div>
      </div>
    </article>
  );
}
