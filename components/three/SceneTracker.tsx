"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { sceneStore, type SceneName } from "@/lib/scene-store";

/**
 * Watches every [data-scene] block and tells the persistent canvas which scene
 * to move to and how far through it the viewport is. Uses rAF-throttled passive
 * scroll listeners only — no scroll hijacking, no React state.
 */
export function SceneTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      if (!sections.length) return;

      const probe = window.innerHeight / 2;
      let active: HTMLElement | null = null;
      let nearest: HTMLElement = sections[0];
      let nearestDistance = Number.POSITIVE_INFINITY;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const distance = Math.abs((rect.top + rect.bottom) / 2 - probe);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = section;
        }
        if (rect.top <= probe && rect.bottom > probe) {
          active = section;
          break;
        }
      }

      const chosen = active ?? nearest;
      const rect = chosen.getBoundingClientRect();
      const raw = (probe - rect.top) / Math.max(1, rect.height);
      const progress = Math.min(1, Math.max(0, raw));
      const scene = (chosen.dataset.scene as SceneName) || "hero";

      sceneStore.setScene(scene, progress);
      sceneStore.setProgress(progress);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();

    // Late layout shifts (fonts, images) can change section offsets.
    const settle = window.setTimeout(update, 450);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);

    return () => {
      window.clearTimeout(settle);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
