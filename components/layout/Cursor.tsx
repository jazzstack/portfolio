"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Bespoke cursor for fine pointers: an inverted (text-coloured) dot, a trailing ring,
 * and a "View" state on project cards. Native cursor is restored over form fields,
 * touch devices and when reduced motion is requested.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const dotX = gsap.quickTo(dot, "x", { duration: 0.1, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.1, ease: "power3.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });

    let visible = false;
    let mode = "";
    let native = false;

    const setMode = (next: string) => {
      if (mode === next) return;
      mode = next;
      ring.dataset.mode = next;
      dot.dataset.mode = next;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;

      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);

      if (!visible) {
        visible = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.25, overwrite: "auto" });
      }

      const target = event.target as Element | null;
      const isNative = Boolean(target?.closest?.("input, textarea, select, [data-native-cursor]"));
      if (isNative !== native) {
        native = isNative;
        root.dataset.cursorNative = isNative ? "true" : "false";
      }

      const view = target?.closest?.('[data-cursor="view"]');
      const link = target?.closest?.('a, button, [role="button"], [data-cursor="link"]');
      if (view) {
        label.textContent = "View";
        setMode("view");
      } else if (link) {
        setMode("link");
      } else {
        setMode("default");
      }
    };

    const onLeave = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: "auto" });
    };

    const onEnter = () => {
      visible = true;
      gsap.to([dot, ring], { opacity: 1, duration: 0.2, overwrite: "auto" });
    };

    const onDown = () => {
      gsap.to(ring, { scale: 0.86, duration: 0.2, ease: "power2.out", overwrite: "auto" });
    };

    const onUp = () => {
      gsap.to(ring, { scale: 1, duration: 0.4, ease: "power3.out", overwrite: "auto" });
    };

    root.dataset.cursorNative = "false";
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      root.classList.remove("has-custom-cursor");
      delete root.dataset.cursorNative;
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" data-mode="default" aria-hidden="true">
        <span ref={labelRef}>View</span>
      </div>
    </>
  );
}
