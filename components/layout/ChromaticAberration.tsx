"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll-velocity RGB split for large display type and project preview cards.
 * Renders one hidden SVG filter whose red and blue channel offsets are scaled
 * by scroll velocity; the filter is only attached to elements while the page
 * is moving (`html[data-chroma="on"]`) so it costs nothing at rest.
 * Skipped entirely under prefers-reduced-motion.
 */
export function ChromaticAberration() {
  const redRef = useRef<SVGFEOffsetElement>(null);
  const blueRef = useRef<SVGFEOffsetElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const root = document.documentElement;
    let raf = 0;
    let value = 0; // 0..1, decays to zero after scrolling stops
    let active = false;
    let lastY = window.scrollY;
    let lastT = performance.now();

    const apply = () => {
      const dx = value * 4.5;
      redRef.current?.setAttribute("dx", dx.toFixed(2));
      blueRef.current?.setAttribute("dx", (-dx).toFixed(2));
      if (value > 0.02) {
        if (!active) {
          active = true;
          root.dataset.chroma = "on";
        }
      } else if (active) {
        active = false;
        delete root.dataset.chroma;
      }
    };

    const tick = () => {
      raf = 0;
      value *= 0.86;
      if (value < 0.015) value = 0;
      apply();
      if (value > 0) {
        raf = window.requestAnimationFrame(tick);
      } else {
        active = false;
        delete root.dataset.chroma;
      }
    };

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = now - lastT;
      const dy = Math.abs(y - lastY);
      lastY = y;
      lastT = now;
      // Ignore anchor jumps and the first event after an idle pause.
      if (dt > 150) return;
      // ~4.2 px/ms (a brisk wheel/trackpad scroll) reaches full offset.
      const velocity = Math.min(1, dy / Math.max(dt, 8) / 4.2);
      if (velocity > value) value = velocity;
      if (!raf && value > 0) raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      delete root.dataset.chroma;
    };
  }, []);

  return (
    <svg className="chroma-defs" aria-hidden="true" focusable="false" width="0" height="0">
      <defs>
        <filter
          id="chroma-aberration"
          x="-4%"
          y="-4%"
          width="108%"
          height="108%"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="red"
          />
          <feOffset ref={redRef} in="red" dx="0" dy="0" result="redShift" />
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="green"
          />
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blue"
          />
          <feOffset ref={blueRef} in="blue" dx="0" dy="0" result="blueShift" />
          <feBlend in="redShift" in2="green" mode="screen" result="redGreen" />
          <feBlend in="redGreen" in2="blueShift" mode="screen" result="rgb" />
        </filter>
      </defs>
    </svg>
  );
}
