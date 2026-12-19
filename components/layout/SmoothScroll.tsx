"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Lenis smooth scrolling wired into the GSAP ticker and ScrollTrigger.
 * Disabled entirely for reduced-motion users, who get native scrolling.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) {
      window.__lenis = undefined;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      smoothWheel: true,
      autoRaf: false,
    });
    window.__lenis = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => ScrollTrigger.refresh();
    void document.fonts?.ready.then(refresh);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      lenis.off("scroll", onScroll);
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (window.__lenis === lenis) window.__lenis = undefined;
    };
  }, []);

  useEffect(() => {
    // New page: return to the top, or to the requested hash target.
    const lenis = window.__lenis;
    const hash = window.location.hash.slice(1);

    if (!hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    const timer = window.setTimeout(() => {
      const target = document.getElementById(decodeURIComponent(hash));
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, { offset: -72, immediate: prefersReducedMotion() });
      } else {
        target.scrollIntoView({ block: "start" });
      }
    }, 360);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return <>{children}</>;
}
