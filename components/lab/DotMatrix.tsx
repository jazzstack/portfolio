"use client";

import { useEffect, useRef, useState } from "react";
import { experiments } from "@/data/lab";

const experiment = experiments[2];

type Dot = {
  x0: number;
  y0: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

/**
 * Lab experiment 03 — a 2D canvas pointer field. Dots part around the cursor
 * with a soft spring and drift home; zero dependencies, DPR capped at 2.
 * Pauses its loop when off-screen and draws a still grid for reduced motion.
 */
export function DotMatrix() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let spacing = 26;
    let fg = "#0b0b0b";
    let accent = "#0b0b0b";
    let raf = 0;
    let inView = true;
    let reducedNow = media.matches;

    const pointer = { x: -9999, y: -9999, active: false };

    // The matrix sits on the white lab stage, so it draws with the on-surface
    // ink token (which flips with the theme) rather than the page text colour.
    const readColors = () => {
      const styles = window.getComputedStyle(document.documentElement);
      const ink = styles.getPropertyValue("--on-surface").trim();
      fg = ink || "#0b0b0b";
      accent = ink || "#0b0b0b";
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      spacing = width < 520 ? 20 : 26;
      const cols = Math.floor(width / spacing) + 1;
      const rows = Math.floor(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      dots = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          dots.push({ x0: x, y0: y, x, y, vx: 0, vy: 0 });
        }
      }
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const R = Math.min(150, Math.max(88, width * 0.16));
      const R2 = R * R;

      for (const dot of dots) {
        if (!reducedNow) {
          if (pointer.active) {
            const dx = dot.x - pointer.x;
            const dy = dot.y - pointer.y;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < R2) {
              const dist = Math.sqrt(dist2) || 1;
              const force = 1 - dist / R;
              dot.vx += (dx / dist) * force * 2.1;
              dot.vy += (dy / dist) * force * 2.1;
            }
          }
          dot.vx += (dot.x0 - dot.x) * 0.055;
          dot.vy += (dot.y0 - dot.y) * 0.055;
          dot.vx *= 0.9;
          dot.vy *= 0.9;
          dot.x += dot.vx;
          dot.y += dot.vy;
        }

        const displaced = Math.hypot(dot.x - dot.x0, dot.y - dot.y0);
        const radius = 1.5 + Math.min(2.5, displaced * 0.28);

        if (displaced > 0.25) {
          ctx.globalAlpha = Math.min(0.95, 0.32 + displaced * 0.085);
          ctx.fillStyle = accent;
        } else {
          ctx.globalAlpha = 0.36;
          ctx.fillStyle = fg;
        }
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      raf = 0;
      draw();
      if (!reducedNow && inView) raf = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (!raf && inView && !reducedNow) raf = window.requestAnimationFrame(loop);
      else if (reducedNow) draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      start();
    };
    const onPointerDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      for (const dot of dots) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 150) {
          const force = 1 - dist / 150;
          dot.vx += (dx / dist) * force * 5;
          dot.vy += (dy / dist) * force * 5;
        }
      }
      start();
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    const applyReduced = () => {
      reducedNow = media.matches;
      if (reducedNow) {
        for (const dot of dots) {
          dot.x = dot.x0;
          dot.y = dot.y0;
          dot.vx = 0;
          dot.vy = 0;
        }
        draw();
      } else {
        start();
      }
    };

    readColors();
    resize();

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(stage);

    const viewObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && !reducedNow) start();
      },
      { threshold: 0.05 },
    );
    viewObserver.observe(stage);

    const themeObserver = new MutationObserver(() => {
      readColors();
      if (reducedNow || !inView) draw();
      else start();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const onMedia = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
      applyReduced();
    };

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerup", onPointerLeave, { passive: true });
    media.addEventListener("change", onMedia);

    start();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerLeave);
      media.removeEventListener("change", onMedia);
    };
  }, []);

  return (
    <article className="lab-card lab-card-half" aria-labelledby="lab-matrix-title">
      <div ref={stageRef} className="lab-stage">
        <canvas ref={canvasRef} className="matrix-canvas" aria-hidden="true" />
        <div className="lab-stage-hint">
          <span className="label label-muted">
            <span aria-hidden="true">●</span> {reduced ? "Resting" : "Live · Canvas 2D"}
          </span>
        </div>
      </div>

      <div className="lab-card-body">
        <div>
          <span className="label label-muted">{experiment.index}</span>
          <h2 id="lab-matrix-title" className="lab-card-title mt-2">
            {experiment.title}
          </h2>
          <p className="lab-card-copy">{experiment.summary}</p>
        </div>
        <div className="lab-card-controls">
          <span className="lab-chip">Click to pulse</span>
          <span className="lab-chip">Spring return</span>
        </div>
      </div>
    </article>
  );
}
